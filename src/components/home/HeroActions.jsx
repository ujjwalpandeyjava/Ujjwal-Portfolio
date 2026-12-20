import Link from 'next/link';
import styles from '@/styles/HeroActions.module.scss';

export default function HeroActions() {
	return (
		<section className={styles.actions} aria-label="Professional introduction">
			<div className={styles.copy}>
				<span className={styles.eyebrow}>SENIOR SOFTWARE ENGINEERING • APPLIED AI</span>
				<h2>Building dependable software, bringing AI into the product.</h2>
				<p>Five years in full-stack systems and microservices. Master’s in AI/ML, now focused on practical AI engineering.</p>
			</div>
			<nav className={styles.links} aria-label="Featured links">
			<Link className={styles.workLink} href="/projects">Explore My Work</Link>
			<Link
				className={styles.resumeLink}
				target="_blank"
				rel="noreferrer"
				href="https://drive.google.com/file/d/1Fd1J4wcibypnPVL8RmYCfhVo0LVIMbJr/view"
			>
				View Résumé <span aria-hidden="true">↗</span>
			</Link>
			</nav>
		</section>
	);
}
