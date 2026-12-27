import aiImg from '../assets/images/cdg_ai_systems_1798289779352.jpg';
import analyticsImg from '../assets/images/cdg_analytics_lab_1798289778007.jpg';
import biImg from '../assets/images/cdg_campus_talk_1798289781785.jpg';
import systemsImg from '../assets/images/cdg_workshop_collab_1798289777705.jpg';
import platformImg from '../assets/images/cdg_hackathon_team_1798289780365.jpg';
import stacksImg from '../assets/images/cdg_hero_campus_1798289778102.jpg';
import type { SessionDomainKey } from './planner';

export const DOMAIN_IMAGES: Record<SessionDomainKey, string> = {
  ai: aiImg,
  analytics: analyticsImg,
  bi: biImg,
  systems: systemsImg,
  platform: platformImg,
  stacks: stacksImg,
};
