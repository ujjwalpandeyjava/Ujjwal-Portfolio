"use client"

import Particles, { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useMemo } from 'react';
import { useMantineColorScheme } from '@mantine/core';

const initParticles = async (engine) => {
	await loadSlim(engine);
};

const ParticleBg = () => {
	const { colorScheme } = useMantineColorScheme();
	const isDark = colorScheme === 'dark';

	const options = useMemo(() => ({
		background: {
			color: {
				value: isDark ? "#0a0f1e" : "#e0f2fe"
			}
		},
		fpsLimit: 60,
		interactivity: {
			events: {
				onClick: { enable: true, mode: "push" },
				onHover: { enable: true, mode: "repulse" }
			},
			modes: {
				push: { quantity: 4 },
				repulse: { distance: 200, duration: 0.4 }
			},
		},
		particles: {
			color: {
				value: isDark ? "#60a5fa" : "#2563eb"
			},
			links: {
				color: isDark ? "#3b82f6" : "#60a5fa",
				distance: 150,
				enable: true,
				opacity: isDark ? 0.4 : 0.5,
				width: 1,
			},
			move: {
				direction: "none",
				enable: true,
				outModes: { default: "bounce" },
				random: false,
				speed: 2.5,
				straight: false,
			},
			number: {
				density: { enable: true },
				value: 70,
			},
			opacity: {
				value: isDark ? 0.6 : 0.5
			},
			shape: { type: "circle" },
			size: { value: { min: 1, max: 4 } },
		},
		detectRetina: false,
		fullScreen: false
	}), [isDark]);

	return (
		<ParticlesProvider init={initParticles}>
			<Particles id="tsParticles" options={options} className="particles-bg" />
		</ParticlesProvider>
	);
};

export default ParticleBg;