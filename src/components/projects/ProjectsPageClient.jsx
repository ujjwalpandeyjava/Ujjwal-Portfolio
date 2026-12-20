'use client';

import VantaHero from '@/components/3d/VantaHero';
import Journey from '@/components/home/Journey';
import { skillsData } from '@/components/home/skills';
import SkillsMarquee from '@/components/home/SkillsMarquee';
import ProjectShowcase from '@/components/projects/ProjectShowcase';
import { Space } from '@mantine/core';
import style from '@/styles/SkillsPage.module.scss';

export default function ProjectsPageClient() {
	return (
		<main className={style.pageContainer}>
			<VantaHero
				title="My Projects"
				subtitle="Explore my work across industries, technologies and my professional journey."
			/>
			<Space h={40} />
			<SkillsMarquee direction={true} skills={skillsData} />
			<SkillsMarquee direction={false} skills={skillsData} />
			<Space h={60} />
			<ProjectShowcase />
			<Journey />
		</main>
	);
}
