import { OFFICIAL_SUPPORT_EMAIL } from '@/utils/Constants';
import { sendEmail } from '@/lib/mail';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { NextResponse } from 'next/server';

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const isPrivateIpv4 = (hostname) => {
	if (hostname === '127.0.0.1' || hostname === '0.0.0.0') return true;
	const parts = hostname.split('.').map(Number);
	if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
		return false;
	}
	const [a, b] = parts;
	return a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
};

const isAllowedDevOrigin = (origin) => {
	if (!origin || origin === 'null') return true;
	try {
		const url = new URL(origin);
		if (['capacitor:', 'ionic:', 'exp:', 'exps:', 'file:'].includes(url.protocol)) {
			return true;
		}
		const hostname = url.hostname.toLowerCase();
		return (
			hostname === 'localhost' ||
			hostname.endsWith('.localhost') ||
			hostname.endsWith('.local') ||
			isPrivateIpv4(hostname)
		);
	} catch {
		return false;
	}
};

const getDevCorsHeaders = (request) => {
	if (process.env.NODE_ENV !== 'development') return {};
	const origin = request.headers.get('origin');
	if (!origin || !isAllowedDevOrigin(origin)) return {};
	return {
		'Access-Control-Allow-Origin': origin === 'null' ? '*' : origin,
		'Access-Control-Allow-Methods': 'POST, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type, Authorization',
		'Vary': 'Origin',
	};
};

const MAX_BODY_BYTES = 16 * 1024; // 16KB hard cap to prevent JSON memory DoS
const MIN_FORM_FILL_MS = 1200; // Minimum human fill time
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;
const MESSAGE_CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const stripHeaderControls = (val) => val.replace(CONTROL_CHARS_REGEX, ' ').replace(/\s+/g, ' ').trim();
const stripBodyControls = (val) => val.replace(MESSAGE_CONTROL_CHARS_REGEX, '').trim();

const escapeHtml = (unsafe) => {
	if (typeof unsafe !== 'string') return '';
	return unsafe
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");
};

export async function OPTIONS(request) {
	const corsHeaders = getDevCorsHeaders(request);
	return new NextResponse(null, { status: 204, headers: corsHeaders });
}

/**
 * Handle POST requests for the contact form with defensive validation,
 * rate limiting, bot trapping, and information-leak prevention.
 * @param {Request} request
 */
export async function POST(request) {
	const corsHeaders = getDevCorsHeaders(request);
	const json = (payload, status, extraHeaders = {}) =>
		NextResponse.json(payload, {
			status,
			headers: { ...corsHeaders, ...extraHeaders },
		});

	try {
		// 1. Origin / Referer Validation (Prevent cross-site invocation and missing-origin direct script abuse)
		const origin = request.headers.get('origin');
		const referer = request.headers.get('referer');
		const host = request.headers.get('host');
		const isDev = process.env.NODE_ENV === 'development';

		if (!isDev) {
			const sourceHeader = origin || referer;
			if (!sourceHeader || !host) {
				return json({ success: false, message: 'Forbidden request origin' }, 403);
			}
			try {
				const sourceHost = new URL(sourceHeader).host;
				if (sourceHost !== host) {
					return json({ success: false, message: 'Forbidden request origin' }, 403);
				}
			} catch (_) {
				return json({ success: false, message: 'Invalid origin header' }, 403);
			}
		} else if (origin && host && !isAllowedDevOrigin(origin)) {
			try {
				if (new URL(origin).host !== host) {
					return json({ success: false, message: 'Forbidden request origin' }, 403);
				}
			} catch (_) {
				return json({ success: false, message: 'Invalid origin header' }, 403);
			}
		}

		// 2. Content-Type & Body Size Guard (Prevent large-payload memory DoS)
		const contentType = request.headers.get('content-type') || '';
		if (!contentType.toLowerCase().includes('application/json')) {
			return json({ success: false, message: 'Unsupported content type' }, 415);
		}

		const contentLength = Number(request.headers.get('content-length') || 0);
		if (contentLength > MAX_BODY_BYTES) {
			return json({ success: false, message: 'Payload too large' }, 413);
		}

		// 3. IP-based Rate Limiting (Prevent mail server quota exhaustion)
		const clientIp = getClientIp(request);
		const rateLimit = checkRateLimit(`ip:${clientIp}`, {
			limit: 5,
			windowMs: 10 * 60 * 1000 // 5 submissions per 10 minutes per IP
		});

		if (!rateLimit.allowed) {
			return json(
				{
					success: false,
					message: `Too many submissions. Please wait ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minute(s) before trying again.`
				},
				429,
				{ 'Retry-After': String(rateLimit.retryAfterSeconds) }
			);
		}

		// 4. Bounded Payload Extraction
		const rawBody = await request.text().catch(() => '');
		if (!rawBody || Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
			return json({ success: false, message: 'Payload too large or empty' }, rawBody ? 413 : 400);
		}

		let body = null;
		try {
			body = JSON.parse(rawBody);
		} catch {
			body = null;
		}
		if (!body || typeof body !== 'object' || Array.isArray(body)) {
			return json({ success: false, message: 'Invalid JSON payload' }, 400);
		}

		const { name, email, message, _gotcha, _formTs } = body;

		// 5. Honeypot & Minimum-Fill-Time Bot Check
		const isBotHoneypot = _gotcha && String(_gotcha).trim().length > 0;
		const parsedTs = typeof _formTs === 'number' ? _formTs : Number(_formTs);
		const elapsedMs = Number.isFinite(parsedTs) ? Date.now() - parsedTs : -1;
		const isBotTiming = _formTs !== undefined && (elapsedMs < MIN_FORM_FILL_MS || elapsedMs > 24 * 60 * 60 * 1000);

		if (isBotHoneypot || isBotTiming) {
			console.warn(`[Security] Bot trap triggered by IP: ${clientIp}`);
			return json({ success: true, message: 'Message sent successfully!' }, 200);
		}

		// 6. Input Field Presence & Type Validation
		if (
			typeof name !== 'string' ||
			typeof email !== 'string' ||
			typeof message !== 'string'
		) {
			return json({ success: false, message: 'Missing or invalid required fields' }, 400);
		}

		const trimmedName = stripHeaderControls(name);
		const trimmedEmail = stripHeaderControls(email);
		const trimmedMessage = stripBodyControls(message);

		if (!trimmedName || !trimmedEmail || !trimmedMessage) {
			return json({ success: false, message: 'Please fill in all required fields' }, 400);
		}

		// 7. Length & Format Bounds Validation
		if (trimmedName.length > 100 || trimmedName.length < 2) {
			return json({ success: false, message: 'Name must be between 2 and 100 characters' }, 400);
		}

		if (
			trimmedEmail.length > 150 ||
			trimmedEmail.includes('..') ||
			!EMAIL_REGEX.test(trimmedEmail)
		) {
			return json({ success: false, message: 'Please provide a valid email address' }, 400);
		}

		if (trimmedMessage.length > 3000 || trimmedMessage.length < 5) {
			return json({ success: false, message: 'Message must be between 5 and 3000 characters' }, 400);
		}

		// 8. Secondary Per-Email Rate Limit (Defends against rotating-IP inbox flooding)
		const emailRateLimit = checkRateLimit(`email:${trimmedEmail.toLowerCase()}`, {
			limit: 3,
			windowMs: 10 * 60 * 1000
		});
		if (!emailRateLimit.allowed) {
			return json(
				{
					success: false,
					message: `Too many submissions for this email. Please wait ${Math.ceil(emailRateLimit.retryAfterSeconds / 60)} minute(s) before trying again.`
				},
				429,
				{ 'Retry-After': String(emailRateLimit.retryAfterSeconds) }
			);
		}

		// 9. HTML Encoding for Email Body (Plain sanitized text for Subject to avoid HTML entities)
		const safeName = escapeHtml(trimmedName);
		const safeEmail = escapeHtml(trimmedEmail);
		const safeMessage = escapeHtml(trimmedMessage);

		// 10. SMTP Dispatch
		const resp = await sendEmail({
			to: [OFFICIAL_SUPPORT_EMAIL],
			replyTo: [trimmedEmail],
			subject: `Message from ${trimmedName}`,
			html: generateSupportEmailHtml(safeName, safeEmail, safeMessage)
		});

		if (!resp.success) {
			// Log real error internally; NEVER leak SMTP provider exceptions to the client
			console.error(`[Contact API Error] SMTP failure for ${trimmedEmail}:`, resp.messageId);
			return json(
				{
					success: false,
					message: 'Failed to send message. Please try again later or contact me directly.'
				},
				500
			);
		}

		return json({ success: true, message: 'Message sent successfully!' }, 200);

	} catch (error) {
		console.error('[Contact API Fatal Error]:', error);
		return json(
			{
				success: false,
				message: 'An unexpected server error occurred. Please try again later.'
			},
			500
		);
	}
}

/**
 * Generates an HTML template for support emails.
 * @param {string} name - Sanitized sender name.
 * @param {string} email - Sanitized sender email.
 * @param {string} message - Sanitized message body.
 * @returns {string} Styled HTML string.
 */
const generateSupportEmailHtml = (name, email, message) => {
	const year = new Date().getFullYear();

	return `
	<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden;">
		<div style="background-color: #228be6; padding: 20px; text-align: center;">
			<h1 style="color: white; margin: 0; font-size: 24px;">New Support Inquiry</h1>
		</div>
		<div style="padding: 30px; line-height: 1.6; color: #333;">
			<p style="font-size: 16px;">Hello <strong>Ujjwal Pandey</strong>,</p>
			<p>You have received a new message through your portfolio contact form. Here are the details:</p>

			<table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
				<tr>
					<td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; width: 30%;">Sender:</td>
					<td style="padding: 10px; border-bottom: 1px solid #eee;">${name}</td>
				</tr>
				<tr>
					<td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Email:</td>
					<td style="padding: 10px; border-bottom: 1px solid #eee;"><a href="mailto:${email}" style="color: #228be6;">${email}</a></td>
				</tr>
			</table>

			<div style="background-color: #f8f9fa; padding: 20px; border-left: 4px solid #228be6; border-radius: 4px;">
				<p style="margin-top: 0; font-weight: bold; color: #495057;">Message Content:</p>
				<p style="white-space: pre-wrap; margin-bottom: 0;">${message}</p>
			</div>
		</div>
		<div style="background-color: #f1f3f5; padding: 15px; text-align: center; font-size: 12px; color: #868e96;">
			<p style="margin: 0;">&copy; ${year} Ujjwal Portfolio. All rights reserved.</p>
			<p style="margin: 5px 0 0;">Generated automatically by portfolio support system.</p>
		</div>
	</div>
  `;
};