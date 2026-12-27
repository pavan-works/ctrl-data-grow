import aiImg from '../assets/images/cdg_ai_systems_1798289779352.jpg';
import analyticsImg from '../assets/images/cdg_analytics_lab_1798289778007.jpg';
import campusImg from '../assets/images/cdg_campus_talk_1798289781785.jpg';
import hackathonImg from '../assets/images/cdg_hackathon_team_1798289780365.jpg';
import heroImg from '../assets/images/cdg_hero_campus_1798289778102.jpg';
import workshopImg from '../assets/images/cdg_workshop_collab_1798289777705.jpg';
import type { HubImageKey } from './hubs';

export const HUB_IMAGES: Record<HubImageKey, string> = {
  ai: aiImg,
  analytics: analyticsImg,
  campus: campusImg,
  hackathon: hackathonImg,
  hero: heroImg,
  workshop: workshopImg,
};
