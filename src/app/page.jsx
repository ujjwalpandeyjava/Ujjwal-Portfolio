"server-only"

import ContactMe from '@/components/contact/ContactMe';
import AboutMe from '@/components/home/aboutMe';
import GlassIntroSection from '@/components/home/GlassIntroSection';
import Hero from '@/components/home/hero';
import Skills, { skillsData } from '@/components/home/skills';
// import WhatICanDo from '@/components/home/whatICanDo';
import Journey from '@/components/home/Journey';
import ContactServices from '@/components/home/ContactServices';
import SkillsMarquee from '@/components/home/SkillsMarquee';
import SkillsOverview from '@/components/home/SkillsOverview';
import { Space } from '@mantine/core';
import PerformanceModal from '@/components/3d/PerformanceModal';
import HeroActions from '@/components/home/HeroActions';


export default function Home() {
  return (
    <div id='main'>
      <GlassIntroSection />
      <HeroActions />
      <Hero />
      <SkillsMarquee direction={true} skills={skillsData} />
      <AboutMe />
      <SkillsOverview />
      <Space h={60} />
      {/* <WhatICanDo /> */}
      <Journey />
      <Space h={30} />
      <ContactServices />
      <Space h={30} />
      <Skills />
      <Space h={30} />
      <ContactMe />
      <PerformanceModal />
    </div>
  );
}
