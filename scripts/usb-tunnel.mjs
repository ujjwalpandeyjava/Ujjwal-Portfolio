import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * Resolves the adb executable from PATH or default Android SDK locations.
 * @returns {string}
 */
function findAdbBinary() {
	const candidates = [
		'adb',
		process.env.ANDROID_HOME && path.join(process.env.ANDROID_HOME, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb'),
		process.env.ANDROID_SDK_ROOT && path.join(process.env.ANDROID_SDK_ROOT, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb'),
		process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe'),
		path.join(os.homedir(), 'Android', 'Sdk', 'platform-tools', 'adb'),
		path.join(os.homedir(), 'Library', 'Android', 'sdk', 'platform-tools', 'adb'),
	].filter(Boolean);

	for (const candidate of candidates) {
		if (candidate !== 'adb' && !fs.existsSync(candidate)) continue;
		try {
			execFileSync(candidate, ['version'], { stdio: 'ignore' });
			return candidate;
		} catch {
			// Try next candidate
		}
	}

	throw new Error('Could not find adb. Install Android SDK Platform-Tools or add adb to PATH.');
}

function getLocalIpv4Urls(port) {
	const nets = os.networkInterfaces();
	const urls = [];
	for (const [iface, entries] of Object.entries(nets)) {
		for (const entry of entries || []) {
			if (entry.family === 'IPv4' && !entry.internal && !entry.address.startsWith('169.254.')) {
				urls.push({ iface, url: `http://${entry.address}:${port}` });
			}
		}
	}
	return urls;
}

function main() {
	const ports = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ['3000'];
	const adb = findAdbBinary();

	execFileSync(adb, ['start-server'], { stdio: 'inherit' });
	const rawDevices = execFileSync(adb, ['devices'], { encoding: 'utf8' });

	const lines = rawDevices
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line && !line.startsWith('List of devices'));

	const readyDevices = [];
	for (const line of lines) {
		const [serial, state] = line.split(/\s+/);
		if (state === 'device') {
			readyDevices.push(serial);
		} else if (serial) {
			console.warn(`Skipping ${serial} (state: ${state || 'unknown'}). Ensure USB debugging is authorized.`);
		}
	}

	if (readyDevices.length === 0) {
		console.error('No online USB/ADB devices found.');
		process.exitCode = 1;
		return;
	}

	for (const serial of readyDevices) {
		for (const port of ports) {
			execFileSync(adb, ['-s', serial, 'reverse', `tcp:${port}`, `tcp:${port}`], { stdio: 'inherit' });
		}
		console.log(`USB reverse forwarding active on ${serial}: ${ports.map((p) => `localhost:${p}`).join(', ')}`);
	}

	console.log('\nMobile / WebView dev URLs:');
	for (const port of ports) {
		console.log(`  - USB (ADB reverse): http://localhost:${port}  |  http://127.0.0.1:${port}`);
	}
	for (const { iface, url } of getLocalIpv4Urls(ports[0])) {
		console.log(`  - Network (${iface}): ${url}`);
	}
}

main();
