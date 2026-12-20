'use client';

import SiteLogo from '@/components/navbar/SiteLogo';
import classes from '@/styles/FooterLinks.module.scss';
import { navLinks } from '@/utils/Constants';
import { ActionIcon, Container, Group, Text } from '@mantine/core';
import Link from 'next/link';
import { FaInstagram, FaWhatsapp } from "react-icons/fa";

export default function FooterLinks() {
	return (
		<div id={classes.footer}>
			<Container className={classes.inner}>
				<div className={classes.brandBlock}>
					<SiteLogo />
					<Text className={classes.brandCopy} size="sm" mt="md" maw={320}>
						Build accessible, business-ready products with a clean interface and a strong product focus.
					</Text>
					<Group gap="sm" className={classes.socialRow}>
						<ActionIcon
							component="a"
							size="lg"
							className={classes.socialIcon}
							aria-label="Chat on WhatsApp"
							variant="subtle"
							href="https://wa.me/918375990500"
							target="_blank"
							rel="noreferrer"
						>
							<FaWhatsapp size={18} stroke={1.5} />
						</ActionIcon>
						<ActionIcon
							component="a"
							size="lg"
							className={classes.socialIcon}
							aria-label="Open Instagram"
							variant="subtle"
							href="https://www.instagram.com/ujjwal__pandeyy/"
							target="_blank"
							rel="noreferrer"
						>
							<FaInstagram size={18} stroke={1.5} />
						</ActionIcon>
					</Group>
				</div>

				<div className={classes.linksBlock}>
					<Text className={classes.title} fw={500}>Quick Links</Text>
					<div className={classes.linkList}>{navLinks.map(link =>
						<Link key={link.link} href={link.link} prefetch={true} className={classes.link}>{link.label}</Link>
					)}</div>
				</div>

				<div className={classes.metaBlock}>
					<Text className={classes.title} fw={500}>Location</Text>
					<Text className={classes.metaText} size="sm">New Delhi, India</Text>
				</div>
			</Container>


			<Container className={classes.afterFooter}>
				<Text className={classes.copyright} size="sm">&copy; 2026 Ujjwal Pandey. All rights reserved.</Text>
				<Text className={classes.footerNote} size="sm">Let&apos;s build something thoughtful, fast, and memorable.</Text>
			</Container>
		</div >
	);
}
