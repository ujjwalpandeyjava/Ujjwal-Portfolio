"server-only";

import "@/styles/navbar.scss";
import { SITE_ICON } from "@/utils/siteAssets";
import { Flex, Text } from "@mantine/core";
import Image from "next/image";
import Link from "next/link";

export default function SiteLogo({ showText = true }) {
	return (
		<Link href="/" aria-label="Go to homepage" className="siteLogoLink" prefetch={true}>
			<Flex align="center" gap="sm" id="logoSection" className={!showText ? "logoIconOnly" : undefined}>
				<span className="logoAvatar">
					<Image src={SITE_ICON} alt="Ujjwal Pandey logo" fill sizes="(max-width: 968px) 40px, 52px" className="logoImage" priority />
				</span>
				{showText && (
					<span className="logoCopy">
						<Text size="xl" fw={800} className="logoText">Ujjwal Pandey</Text>
						<Text size="xs" className="logoCaption">Full-stack Engineer</Text>
					</span>
				)}
			</Flex>
		</Link>
	);
}
