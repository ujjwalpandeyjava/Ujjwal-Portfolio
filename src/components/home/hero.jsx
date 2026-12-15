"use client";

import style from '@/styles/HeroCarousel.module.scss';
import aiBrain from '@/statics/images/aiBrain.svg';
import buildServer from '@/statics/images/buildServer.png';
import frontEnd from '@/statics/images/FrontEnd.png';
import microService from '@/statics/images/microServiceSmall.png';
import mobileApp from '@/statics/images/mobileApp.png';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
	BsChevronLeft,
	BsChevronRight,
	BsPauseFill,
	BsPlayFill,
	BsSkipBackwardFill,
	BsSkipForwardFill,
} from 'react-icons/bs';
import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';

const MEDITATION_TRACKS = [
	{
		trackTitle: '01 • Zen Temple Chimes',
		// 10-note D-pentatonic meditative phrase (freq in Hz, decay in s, waitMs until next dong)
		steps: [
			{ freq: 293.66, decay: 2.8, waitMs: 2400 },
			{ freq: 440.0, decay: 2.6, waitMs: 2200 },
			{ freq: 369.99, decay: 3.0, waitMs: 3200 },
			{ freq: 329.63, decay: 2.5, waitMs: 2000 },
			{ freq: 293.66, decay: 3.2, waitMs: 3600 },
			{ freq: 493.88, decay: 2.6, waitMs: 2200 },
			{ freq: 587.33, decay: 3.0, waitMs: 2800 },
			{ freq: 440.0, decay: 2.6, waitMs: 2200 },
			{ freq: 369.99, decay: 2.8, waitMs: 2600 },
			{ freq: 293.66, decay: 3.6, waitMs: 4200 },
		],
	},
	{
		trackTitle: '02 • Bamboo Courtyard',
		// 10-note C-pentatonic meditative phrase
		steps: [
			{ freq: 261.63, decay: 3.0, waitMs: 2600 },
			{ freq: 392.0, decay: 2.8, waitMs: 2400 },
			{ freq: 329.63, decay: 3.2, waitMs: 3400 },
			{ freq: 293.66, decay: 2.6, waitMs: 2200 },
			{ freq: 261.63, decay: 3.4, waitMs: 3800 },
			{ freq: 440.0, decay: 2.8, waitMs: 2400 },
			{ freq: 523.25, decay: 3.2, waitMs: 3000 },
			{ freq: 392.0, decay: 2.8, waitMs: 2400 },
			{ freq: 329.63, decay: 3.0, waitMs: 2800 },
			{ freq: 261.63, decay: 3.8, waitMs: 4400 },
		],
	},
];

const SLIDES = [
	{
		id: 'ai',
		kicker: '01 / 05 • AI & Intelligent Systems',
		title: 'AI & RAG.',
		desc: 'Engineering enterprise RAG pipelines, Spring AI orchestration, LLM integrations, and semantic vector search systems.',
		tags: ['Spring AI', 'RAG', 'LLMs', 'Vector Search'],
		image: aiBrain,
		accent: '#8b5cf6',
	},
	{
		id: 'backend',
		kicker: '02 / 05 • Backend Architecture',
		title: 'BACKEND.',
		desc: 'Architecting high-throughput Java & Spring Boot microservices, event-driven Kafka pipelines, and resilient APIs.',
		tags: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL'],
		image: microService,
		accent: '#2563eb',
	},
	{
		id: 'frontend',
		kicker: '03 / 05 • Frontend Engineering',
		title: 'FRONTEND.',
		desc: 'Building responsive, high-speed interfaces with React, Next.js, TypeScript, and fluid motion design.',
		tags: ['React', 'Next.js', 'TypeScript', 'GSAP'],
		image: frontEnd,
		accent: '#06b6d4',
	},
	{
		id: 'mobile',
		kicker: '04 / 05 • Mobile Development',
		title: 'MOBILE.',
		desc: 'Crafting smooth cross-platform Android & iOS applications with React Native, Expo, and native-grade UX.',
		tags: ['React Native', 'Expo', 'Android', 'iOS'],
		image: mobileApp,
		accent: '#ec4899',
	},
	{
		id: 'server',
		kicker: '05 / 05 • Cloud & Server Infra',
		title: 'Cloud.',
		desc: 'Deploying containerized workloads on Google Cloud Platform, Docker, Redis caching, and automated CI/CD.',
		tags: ['Docker', 'GCP', 'Redis', 'CI/CD'],
		image: buildServer,
		accent: '#10b981',
	},
];

const strikeChime = (ctx, destination, freq, decaySec, nodesRef) => {
	if (!ctx || ctx.state !== 'running') return;
	const now = ctx.currentTime;

	const osc = ctx.createOscillator();
	const overtone = ctx.createOscillator();
	const gain = ctx.createGain();
	const overtoneGain = ctx.createGain();

	osc.type = 'sine';
	osc.frequency.setValueAtTime(freq, now);

	overtone.type = 'sine';
	overtone.frequency.setValueAtTime(freq * 2, now);

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

	overtoneGain.gain.setValueAtTime(0.0001, now);
	overtoneGain.gain.linearRampToValueAtTime(0.02, now + 0.01);
	overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec * 0.55);

	osc.connect(gain);
	overtone.connect(overtoneGain);
	gain.connect(destination);
	overtoneGain.connect(destination);

	osc.start(now);
	overtone.start(now);
	osc.stop(now + decaySec + 0.05);
	overtone.stop(now + decaySec * 0.55 + 0.05);

	const entry1 = { osc, gain };
	const entry2 = { osc: overtone, gain: overtoneGain };
	nodesRef.current.push(entry1, entry2);

	osc.onended = () => {
		nodesRef.current = nodesRef.current.filter((n) => n !== entry1 && n !== entry2);
	};
};

const Hero = () => {
	const [activeIndex, setActiveIndex] = useState(0);
	const [isPlaying, setIsPlaying] = useState(false);
	const [trackIndex, setTrackIndex] = useState(0);

	const audioCtxRef = useRef(null);
	const oscNodesRef = useRef([]);
	const schedulerTimerRef = useRef(null);
	const masterGainRef = useRef(null);
	const userPausedRef = useRef(false);

	const activeSlide = SLIDES[activeIndex];
	const activeTrack = MEDITATION_TRACKS[trackIndex];

	const stopAudio = useCallback(() => {
		if (schedulerTimerRef.current) {
			clearTimeout(schedulerTimerRef.current);
			schedulerTimerRef.current = null;
		}
		oscNodesRef.current.forEach(({ osc, gain }) => {
			try {
				gain.gain.setTargetAtTime(0.0001, audioCtxRef.current?.currentTime || 0, 0.06);
				osc.stop((audioCtxRef.current?.currentTime || 0) + 0.2);
			} catch (_) {
				// Ignore already-stopped nodes
			}
		});
		oscNodesRef.current = [];
	}, []);

	const startAudio = useCallback(
		(idx) => {
			stopAudio();
			if (typeof window === 'undefined') return;
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return;

			if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
				audioCtxRef.current = new AudioCtx();
				masterGainRef.current = null;
			}
			const ctx = audioCtxRef.current;
			if (ctx.state === 'closed') return;
			if (ctx.state === 'suspended') {
				ctx.resume().catch(() => { });
			}

			if (!masterGainRef.current) {
				const masterGain = ctx.createGain();
				masterGain.gain.value = 0.5;
				masterGain.connect(ctx.destination);
				masterGainRef.current = masterGain;
			}

			const track = MEDITATION_TRACKS[idx] || MEDITATION_TRACKS[0];
			let stepIdx = 0;

			const scheduleNext = () => {
				if (userPausedRef.current || !audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
				const step = track.steps[stepIdx % track.steps.length];
				stepIdx += 1;

				if (audioCtxRef.current.state === 'running' && masterGainRef.current) {
					strikeChime(audioCtxRef.current, masterGainRef.current, step.freq, step.decay, oscNodesRef);
				}

				schedulerTimerRef.current = setTimeout(scheduleNext, step.waitMs);
			};

			scheduleNext();
			setIsPlaying(ctx.state === 'running');
		},
		[stopAudio]
	);

	// Attempt audio autoplay on mount; if blocked by browser policy, start on first user gesture
	useEffect(() => {
		startAudio(0);

		const unlockAudio = () => {
			if (userPausedRef.current) return;
			const ctx = audioCtxRef.current;
			if (!ctx || ctx.state === 'closed') {
				startAudio(0);
				return;
			}
			if (ctx.state === 'suspended') {
				ctx.resume().then(() => {
					if (!userPausedRef.current) {
						startAudio(0);
					}
				}).catch(() => { });
			} else if (ctx.state === 'running') {
				setIsPlaying(true);
			}
		};

		window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
		window.addEventListener('keydown', unlockAudio, { once: true, passive: true });

		return () => {
			window.removeEventListener('pointerdown', unlockAudio);
			window.removeEventListener('keydown', unlockAudio);
			stopAudio();
			if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
				audioCtxRef.current.close().catch(() => { });
			}
			audioCtxRef.current = null;
			masterGainRef.current = null;
		};
	}, [startAudio, stopAudio]);

	// Auto-advance slides every 5s and loop infinitely
	useEffect(() => {
		const timer = setInterval(() => {
			setActiveIndex((prev) => (prev + 1) % SLIDES.length);
		}, 5000);

		return () => clearInterval(timer);
	}, [activeIndex]);

	const handleTogglePlay = () => {
		if (isPlaying) {
			userPausedRef.current = true;
			stopAudio();
			setIsPlaying(false);
		} else {
			userPausedRef.current = false;
			startAudio(trackIndex);
			setIsPlaying(true);
		}
	};

	const handlePrevTrack = () => {
		const nextIdx = (trackIndex - 1 + MEDITATION_TRACKS.length) % MEDITATION_TRACKS.length;
		setTrackIndex(nextIdx);
		if (isPlaying) startAudio(nextIdx);
	};

	const handleNextTrack = () => {
		const nextIdx = (trackIndex + 1) % MEDITATION_TRACKS.length;
		setTrackIndex(nextIdx);
		if (isPlaying) startAudio(nextIdx);
	};

	const goPrevSlide = () => {
		setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
	};

	const goNextSlide = () => {
		setActiveIndex((prev) => (prev + 1) % SLIDES.length);
	};

	const handleKeyDown = (e) => {
		if (e.key === 'ArrowLeft') goPrevSlide();
		if (e.key === 'ArrowRight') goNextSlide();
	};

	return (
		<section
			className={style.heroSection}
			aria-label="Hero showcase"
			tabIndex={0}
			onKeyDown={handleKeyDown}
		>
			{/* Mirror blurred backdrop */}
			<div className={style.mirrorBackdrop} aria-hidden="true">
				<Image
					src={activeSlide.image}
					alt=""
					className={style.mirrorImage}
					priority
				/>
			</div>

			{/* Frosted glass card */}
			<div className={style.glassCard}>
				<div className={style.topBar}>
					<div className={style.identityPill}>
						<span
							className={style.identityDot}
							style={{ backgroundColor: activeSlide.accent, color: activeSlide.accent }}
						/>
						<div className={style.identityText}>
							<strong>Ujjwal Pandey</strong>
							<span>Senior Full Stack &amp; AI Engineer</span>
						</div>
					</div>

					<span className={style.slideCounter}>
						0{activeIndex + 1} / 0{SLIDES.length}
					</span>
				</div>

				<div className={style.mainGrid}>
					<div className={style.leftCol}>
						<span className={style.kicker}>{activeSlide.kicker}</span>
						<h1 className={style.slideTitle}>{activeSlide.title}</h1>
						<p className={style.slideDesc}>{activeSlide.desc}</p>

						<div className={style.stackPills}>
							{activeSlide.tags.map((tag) => (
								<span key={tag}>{tag}</span>
							))}
						</div>

						<div className={style.ctaRow}>
							<Link
								className={style.primaryCta}
								target="_blank"
								href="https://drive.google.com/file/d/1Fd1J4wcibypnPVL8RmYCfhVo0LVIMbJr/view"
							>
								Resume
							</Link>
							<Link className={style.secondaryCta} href="/contact" prefetch={true}>
								Contact me
							</Link>
						</div>
					</div>

					<div className={style.centerVisual}>
						<div
							className={style.visualGlow}
							style={{ backgroundColor: activeSlide.accent }}
						/>
						<Image
							key={activeSlide.id}
							src={activeSlide.image}
							alt={activeSlide.title}
							className={style.visualImage}
							priority
						/>
					</div>

					<div className={style.navColumn}>
						<button
							type="button"
							className={style.arrowBtn}
							onClick={goPrevSlide}
							aria-label="Previous skill slide"
						>
							<BsChevronLeft size={16} />
						</button>

						<div className={style.dotsList} role="tablist" aria-label="Skill slides">
							{SLIDES.map((slide, idx) => (
								<button
									key={slide.id}
									type="button"
									role="tab"
									aria-selected={idx === activeIndex}
									aria-label={`Show ${slide.title} slide`}
									className={`${style.dotBtn} ${idx === activeIndex ? style.dotActive : ''}`}
									onClick={() => setActiveIndex(idx)}
								/>
							))}
						</div>

						<button
							type="button"
							className={style.arrowBtn}
							onClick={goNextSlide}
							aria-label="Next skill slide"
						>
							<BsChevronRight size={16} />
						</button>
					</div>
				</div>

				<div className={style.bottomBar}>
					<div className={style.socialLinks}>
						<a
							href="https://github.com/ujjwalpandeyjava"
							target="_blank"
							rel="noreferrer"
							aria-label="GitHub"
						>
							<FaGithub />
						</a>
						<a
							href="https://www.linkedin.com/in/ujjwal-pandey-8bb562138/"
							target="_blank"
							rel="noreferrer"
							aria-label="LinkedIn"
						>
							<FaLinkedinIn />
						</a>
						<a
							href="https://instagram.com/ujjwal__pandeyy"
							target="_blank"
							rel="noreferrer"
							aria-label="Instagram"
						>
							<FaInstagram />
						</a>
					</div>

					<div className={style.musicWidget}>
						<div className={style.musicMeta}>
							<span className={style.musicLabel}>
								{isPlaying ? 'Playing Now' : 'Ambient Audio'}
							</span>
							<span className={style.musicTrack}>{activeTrack.trackTitle}</span>
						</div>
						<div className={style.musicControls}>
							<button
								type="button"
								onClick={handlePrevTrack}
								aria-label="Previous track"
								title="Previous track"
							>
								<BsSkipBackwardFill size={13} />
							</button>
							<button
								type="button"
								className={style.playBtn}
								onClick={handleTogglePlay}
								aria-label={isPlaying ? 'Pause ambient audio' : 'Play ambient audio'}
								title={isPlaying ? 'Pause' : 'Play'}
							>
								{isPlaying ? <BsPauseFill size={16} /> : <BsPlayFill size={16} />}
							</button>
							<button
								type="button"
								onClick={handleNextTrack}
								aria-label="Next track"
								title="Next track"
							>
								<BsSkipForwardFill size={13} />
							</button>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};

export default Hero;
