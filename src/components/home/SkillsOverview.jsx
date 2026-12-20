'use client';

import { skillsData } from '@/components/home/skills';
import styles from '@/styles/SkillsOverview.module.scss';

export default function SkillsOverview({ skills = skillsData }) {
	return (
		<section className={styles.section} aria-label="Skills overview">
			<div className={styles.inner}>
				<h2 className={styles.heading}>Skills</h2>
				<ul className={styles.skills}>
					{skills.map(skill => (
						<li key={skill.title} className={styles.skill}>
							<span className={styles.icon} aria-hidden="true">{skill.icon}</span>
							<span>{skill.title}</span>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
