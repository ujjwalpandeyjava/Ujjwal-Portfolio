'use client';

import Image from 'next/image';
import { useId, useState } from 'react';
import { FiArrowDown, FiArrowUpRight, FiChevronDown, FiGrid, FiList, FiSearch } from 'react-icons/fi';
import catalog from '@/data/projects.json';
import styles from '@/styles/ProjectShowcase.module.scss';

const skillsFor = project => [...(project.technologies ?? []), ...(project.skills ?? [])];
const optionsFor = values => [...new Set(values.filter(Boolean))].sort();

function Filter({ label, options, value, onChange }) {
	return (
		<label className={styles.filter}>
			<select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
				<option value="">{label}</option>
				{options.map(option => <option key={option}>{option}</option>)}
			</select>
			<FiChevronDown aria-hidden="true" />
		</label>
	);
}

function Project({ project }) {
	const { title, link, industry, description, image } = project;
	const skills = skillsFor(project);

	return (
		<li className={styles.project}>
			<div className={styles.art} aria-hidden="true">
				{image ? (
					<Image src={image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 390px" />
				) : (
					<span>{title.slice(0, 2).toUpperCase()}</span>
				)}
			</div>
			<div className={styles.identity}>
				{industry && <span className={styles.industry}>{industry}</span>}
				<h3>
					{link ? (
						<a href={link} target="_blank" rel="noopener noreferrer">
							{title}<FiArrowUpRight aria-hidden="true" />
						</a>
					) : title}
				</h3>
			</div>
			{description && <p className={styles.description}>{description}</p>}
			{skills.length > 0 && (
				<ul className={styles.skills} aria-label="Technologies and skills">
					{skills.map(skill => <li key={skill}>{skill}</li>)}
				</ul>
			)}
		</li>
	);
}

export default function ProjectShowcase({ projects = catalog, title = 'Selected work', heading: Heading = 'h2', initialCount = 6 }) {
	const headingId = useId();
	const [query, setQuery] = useState('');
	const [industry, setIndustry] = useState('');
	const [skill, setSkill] = useState('');
	const [listView, setListView] = useState(false);
	const [expanded, setExpanded] = useState(false);

	const enabledProjects = projects.filter(project => project.enabled === true);
	const industryOptions = optionsFor(enabledProjects.map(project => project.industry));
	const skillOptions = optionsFor(enabledProjects.flatMap(skillsFor));
	const selectedIndustry = industryOptions.includes(industry) ? industry : '';
	const selectedSkill = skillOptions.includes(skill) ? skill : '';
	const terms = query.trim().toLowerCase().split(/\s+/);
	const filtering = Boolean(query.trim() || selectedIndustry || selectedSkill);
	const matches = enabledProjects.filter(project => {
		const skills = skillsFor(project);
		if (selectedIndustry && project.industry !== selectedIndustry) return false;
		if (selectedSkill && !skills.includes(selectedSkill)) return false;
		const text = [project.title, project.industry, project.description, project.link, ...skills].join(' ').toLowerCase();
		return terms.every(term => text.includes(term));
	});
	const visible = listView || expanded || filtering ? matches : matches.slice(0, initialCount);

	function clearFilters() {
		setQuery('');
		setIndustry('');
		setSkill('');
	}

	return (
		<section className={styles.showcase} aria-labelledby={headingId}>
			<header className={styles.header}>
				<Heading id={headingId} className={styles.title}>{title}<span>.</span></Heading>
				<div role="group" aria-label="Project layout" className={styles.views}>
					<button type="button" aria-label="Gallery view" aria-pressed={!listView} onClick={() => setListView(false)}>
						<FiGrid aria-hidden="true" />
					</button>
					<button type="button" aria-label="List view" aria-pressed={listView} onClick={() => setListView(true)}>
						<FiList aria-hidden="true" />
					</button>
				</div>
			</header>

			<div className={styles.tools}>
				<label className={styles.search}>
					<FiSearch aria-hidden="true" />
					<input type="search" aria-label="Search projects" placeholder="Search projects or technologies" value={query}
						onChange={event => setQuery(event.target.value)} />
				</label>
				<Filter label="All industries" options={industryOptions} value={selectedIndustry} onChange={setIndustry} />
				<Filter label="All skills" options={skillOptions} value={selectedSkill} onChange={setSkill} />
				<div className={styles.results}>
					<span role="status">{matches.length} {matches.length === 1 ? 'project' : 'projects'}</span>
					{filtering && <button type="button" onClick={clearFilters}>Clear filters</button>}
				</div>
			</div>

			{visible.length ? (
				<ul className={listView ? styles.list : styles.gallery}>
					{visible.map(project => <Project key={project.id ?? project.title} project={project} />)}
				</ul>
			) : (
				<p className={styles.empty}>{enabledProjects.length ? 'No matching projects. Try another skill or clear the filters.' : 'No projects yet.'}</p>
			)}
			{visible.length < matches.length && (
				<button type="button" className={styles.more} onClick={() => setExpanded(true)}>
					Show all {matches.length} projects <FiArrowDown aria-hidden="true" />
				</button>
			)}
		</section>
	);
}
