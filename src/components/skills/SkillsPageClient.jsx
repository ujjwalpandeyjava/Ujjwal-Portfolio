'use client';

import ParticleBg from '@/components/ParticleBg';
import SkillShowcase from '@/components/home/SkillShowcase';
import { categories, skillsData } from '@/components/home/skills';
import SkillsMarquee from '@/components/home/SkillsMarquee';
import SkillsFilterBar from '@/components/skills/SkillsFilterBar';
import style from '@/styles/SkillsPage.module.scss';
import { Container, Space } from '@mantine/core';
import { useState } from 'react';

/**
 * SkillsPageClient Component
 * Interactive client shell for the dedicated Skills Showcase route.
 */
export default function SkillsPageClient() {
	const [activeCategory, setActiveCategory] = useState('All');

	return (
		<div className={style.pageContainer}>
			<div className={style.skillsHero}>
				<ParticleBg />
				<div className={style.skillsHeroContent}>
					<h1 className={style.heroTitle}>Technical Skills Showcase</h1>
					<p className={style.heroSubtitle}>
						A comprehensive, deep-dive directory of modern web technologies, scalable backend architectures, database engines, and devops tooling I architect with.
					</p>
				</div>
			</div>

			<Space h={30} />
			<SkillsMarquee direction={true} skills={skillsData} />
			<SkillsMarquee direction={false} skills={skillsData} />
			<Space h={40} />

			<Container size="xl" className={style.contentWrapper}>
				<SkillsFilterBar
					activeCategory={activeCategory}
					onSelectCategory={setActiveCategory}
					categories={categories}
					skillsData={skillsData}
				/>

				<SkillShowcase
					activeTab={activeCategory}
					categories={categories}
					skillsData={skillsData}
				/>
			</Container>
		</div>
	);
}
