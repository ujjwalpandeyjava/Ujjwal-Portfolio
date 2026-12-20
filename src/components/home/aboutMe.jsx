"server-only";

import css from '@/styles/about.module.scss';
import { MY_EMAIL_ID } from '@/utils/Constants';
import { HeadingUnderLine } from "@/utils/Headings";
import Image from "next/image";
import { FaArrowRight, FaBrain, FaCode, FaEnvelope, FaHeadphones } from "react-icons/fa";
import { IoGameController } from "react-icons/io5";

const interests = [
	{ title: "Software engineering", desc: "Java, Spring Boot, React, Next.js, and dependable microservices.", icon: <FaCode /> },
	{ title: "Applied AI", desc: "RAG, LLM integrations, embeddings, and Spring AI.", icon: <FaBrain /> },
	{ title: "Music", desc: "Listening, acoustics, and discovering new rhythms.", icon: <FaHeadphones /> },
	{ title: "Gaming", desc: "Strategy, RPGs, and problem-solving.", icon: <IoGameController /> },
];

export default function AboutMe() {
	return (
		<section className={css.aboutMeCSS} aria-labelledby="about-title">
			<HeadingUnderLine txt="About me" />
			<div className={css.profileBlock}>
				<div className={css.copy}>
					<p className={css.eyebrow}>SR SOFTWARE ENGINEER · APPLIED AI</p>
					<h2 id="about-title">I build useful systems and make complex technology work in practice.</h2>
					<p className={css.bio}>I&apos;m Ujjwal Pandey, a Senior Software Engineer at <a href="https://www.coforge.com" target="_blank" rel="noreferrer">Coforge</a>. Over five years, I&apos;ve worked across full-stack products, high-throughput microservices, and payment systems. I&apos;m now applying that engineering foundation to AI features, including RAG systems and LLM integrations.</p>
					<div className={css.facts} aria-label="Professional profile">
						<div><span>Experience</span><strong>5+ years</strong></div>
						<div><span>Current role</span><strong>Senior Software Engineer</strong></div>
						<div><span>Focus</span><strong>Full-stack · Payments · Applied AI</strong></div>
						<div><span>Based in</span><strong>New Delhi, India</strong></div>
					</div>
					<a className={css.emailLink} href={`mailto:${MY_EMAIL_ID}`}>
						<FaEnvelope className={css.emailIcon} aria-hidden="true" />
						<span className={css.emailLabel}>Email me</span>
						<span className={css.touchLabel}>Get in touch</span>
						<FaArrowRight className={css.arrowIcon} aria-hidden="true" />
					</a>
				</div>
				<div className={css.portraitFrame}>
					<Image src="/about-me.jpg" alt="Ujjwal Pandey" fill sizes="(max-width: 768px) 80vw, 360px" className={css.portrait} />
					<div className={css.portraitCaption}><span>Ujjwal Pandey</span><span>Engineer · New Delhi</span></div>
				</div>
			</div>
			<div className={css.interests}>
				<div className={css.interestsHeader}><p className={css.eyebrow}>BEYOND THE DAY JOB</p><h3>What I’m curious about</h3></div>
				<div className={css.interestGrid}>
					{interests.map((item, index) => <article key={item.title} className={css.interestItem}>
						<span className={css.interestIndex}>0{index + 1}</span><span className={css.interestIcon}>{item.icon}</span>
						<div><h4>{item.title}</h4><p>{item.desc}</p></div>
					</article>)}
				</div>
			</div>
		</section>
	);
}
