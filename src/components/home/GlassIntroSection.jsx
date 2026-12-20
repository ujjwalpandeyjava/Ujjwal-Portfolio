"server-only";

import style from "@/styles/GlassIntroSection.module.scss";
import Image from "next/image";

const pillars = [
	"Web Development",
	"AI & RAG Integration",
	"Cloud & Microservices",
];

/**
 * GlassIntroSection Component
 * Compact landscape glassmorphism top showcase with a blurred portrait backdrop,
 * a centered cutout portrait layered above the glass pane, and flanking capability/identity blocks.
 */
export default function GlassIntroSection() {
	return (
		<section className={style.sectionWrapper} aria-label="Portfolio Highlight">
			<div className={style.stage}>
				{/* Blurred portrait background */}
				<div className={style.bgLayer} aria-hidden="true">
					<Image
						src="/about-me.jpg"
						alt=""
						fill
						priority
						sizes="(max-width: 768px) 100vw, 1240px"
						className={style.bgBlurImage}
					/>
				</div>

				{/* Glass frame + Foreground cutout standing above the glass */}
				<div className={style.glassFrameWrap}>
					<div className={style.glassCard}>
						{/* Left Section: Personal details */}
						<div className={style.leftSection}>
							<span className={style.greeting}>Hi there, I&apos;m</span>
							<h1 className={style.name}>Ujjwal Pandey</h1>
							<span className={style.role}>Senior Software Engineer</span>
							<p className={style.subDetail}>
								5+ years architecting enterprise web apps, microservices, and intelligent AI systems.
								<span className={style.techLine}>Java · Spring Boot · Next.js · Full-Stack Systems · Applied AI</span>
							</p>
						</div>

						{/* Center Spacer reserving space for the elevated cutout */}
						<div className={style.centerSpacer} aria-hidden="true" />

						{/* Right Section: What I do */}
						<div className={style.rightSection}>
							<span className={style.eyebrow}>What I Do</span>
							<ul className={style.pillarList}>
								{pillars.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
						</div>
					</div>

					{/* Center Foreground Cutout: layered above the glass screen */}
					<div className={style.centerPortrait}>
						<Image
							src="/portrait-cutout.png"
							alt="Ujjwal Pandey"
							fill
							priority
							sizes="(max-width: 768px) 175px, 355px"
							className={style.portraitCutout}
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
