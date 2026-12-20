import videoEditingImg from '../assets/skills/video-editing.webp';
import projectBuildingImg from '../assets/skills/project-building.webp';
import onlineTutoringImg from '../assets/skills/online-tutoring.webp';
import graphicDesigningImg from '../assets/skills/graphic-designing.webp';
import webDevelopmentImg from '../assets/skills/web-development.webp';
import uiUxDesigningImg from '../assets/skills/ui-ux-designing.webp';
import photographyImg from '../assets/skills/photography.webp';
import digitalMarketingImg from '../assets/skills/digital-marketing.webp';
import contentWritingImg from '../assets/skills/content-writing.webp';
import dataAnalysisImg from '../assets/skills/data-analysis.webp';
import socialMediaManagementImg from '../assets/skills/social-media-management.webp';
import marketResearchImg from '../assets/skills/market-research.webp';

export type SkillSlug =
  | 'video-editing'
  | 'project-building'
  | 'online-tutoring'
  | 'graphic-designing'
  | 'web-development'
  | 'ui-ux-designing'
  | 'photography'
  | 'digital-marketing'
  | 'content-writing'
  | 'data-analysis'
  | 'social-media-management'
  | 'market-research';

export interface CinematicSkill {
  id: SkillSlug;
  indexLabel: string;
  name: string;
  subtitle: string;
  headlineLines: [string, string];
  shortDescription: string;
  visualSummary: string;
  capabilityTools: string;
  practicalOutput: string;
  toolsLine: string;
  deliverableExample: string;
  imageUrl: string;
  accent: string; // #FF3038 or #D71920 or #FFFFFF
  edgeHex: string; // red metallic rim tint
  bgDark: string;
  bgGlow: string;
  surfaceTint: string;
  pattern: 'grid' | 'dots' | 'diag' | 'bars';
  tags: string[];
}

export const CINEMATIC_SKILLS: CinematicSkill[] = [
  {
    id: 'video-editing',
    indexLabel: '01',
    name: 'Video Editing',
    subtitle: 'TIMELINE / POST-PRODUCTION',
    headlineLines: ['VIDEO', 'EDITING.'],
    shortDescription: 'Cut crisp reels, story edits, captions, and transitions built on structured timelines.',
    visualSummary: 'Multi-track timeline, preview monitor & playhead',
    capabilityTools: 'Premiere Pro | DaVinci Resolve | After Effects | CapCut',
    practicalOutput: 'Event highlight reels · Short-form cuts · Synced audio & captions.',
    toolsLine: 'Timeline · Color · Audio Sync',
    deliverableExample: '60s Event Highlight Reel',
    imageUrl: videoEditingImg,
    accent: '#FF3038',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#2A090C',
    surfaceTint: '#171717',
    pattern: 'bars',
    tags: ['Cuts & Pacing', 'Captions', 'Transitions'],
  },
  {
    id: 'project-building',
    indexLabel: '02',
    name: 'Project Building',
    subtitle: 'PLANNING / WORKFLOW EXECUTION',
    headlineLines: ['PROJECT', 'BUILDING.'],
    shortDescription: 'Connect tasks, sprint boards, workflows, and prototypes into complete working builds.',
    visualSummary: 'Kanban task board, sprint roadmap & progress',
    capabilityTools: 'Notion | Trello | GitHub Projects | Linear',
    practicalOutput: 'Working prototypes · Sprint boards · Documented delivery.',
    toolsLine: 'Architecture · Testing · Docs',
    deliverableExample: 'Campus Utility Prototype',
    imageUrl: projectBuildingImg,
    accent: '#FFFFFF',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#1F1112',
    surfaceTint: '#151515',
    pattern: 'grid',
    tags: ['Components', 'Integration', 'Delivery'],
  },
  {
    id: 'online-tutoring',
    indexLabel: '03',
    name: 'Online Tutoring',
    subtitle: 'VIRTUAL TEACHING / MENTORING',
    headlineLines: ['ONLINE', 'TUTORING.'],
    shortDescription: 'Guide peers with structured lesson boards, concept walkthroughs, and live problem solving.',
    visualSummary: 'Virtual classroom, digital whiteboard & Q&A',
    capabilityTools: 'Google Meet | Zoom | Miro Board | Notion Docs',
    practicalOutput: 'Live sessions · Structured lesson notes · Guided practice sets.',
    toolsLine: 'Slides · Q&A · Practice Sets',
    deliverableExample: 'Structured Concept Workshop',
    imageUrl: onlineTutoringImg,
    accent: '#FF3038',
    edgeHex: '#A30F18',
    bgDark: '#0A0A0A',
    bgGlow: '#240B0E',
    surfaceTint: '#171717',
    pattern: 'dots',
    tags: ['Lessons', 'Mentoring', 'Explanations'],
  },
  {
    id: 'graphic-designing',
    indexLabel: '04',
    name: 'Graphic Designing',
    subtitle: 'VISUAL SYSTEMS / BRAND DESIGN',
    headlineLines: ['GRAPHIC', 'DESIGNING.'],
    shortDescription: 'Craft bold posters, typographic layouts, brand kits, and campaign visual systems.',
    visualSummary: 'Design canvas, vector layers & typography controls',
    capabilityTools: 'Photoshop | Illustrator | InDesign | Canva',
    practicalOutput: 'Brand identity packs · Event posters · Vector visual assets.',
    toolsLine: 'Layout · Type · Brand Assets',
    deliverableExample: 'Event Visual Identity Pack',
    imageUrl: graphicDesigningImg,
    accent: '#FF3038',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#2E0A0D',
    surfaceTint: '#141414',
    pattern: 'diag',
    tags: ['Typography', 'Posters', 'Brand Kits'],
  },
  {
    id: 'web-development',
    indexLabel: '05',
    name: 'Web Development',
    subtitle: 'FRONTEND / BACKEND DEVELOPMENT',
    headlineLines: ['WEB', 'DEVELOPMENT.'],
    shortDescription: 'Ship responsive landing pages, clean interfaces, and interactive frontend components.',
    visualSummary: 'Code IDE, terminal & live browser preview',
    capabilityTools: 'HTML/CSS | JavaScript | React | Node.js',
    practicalOutput: 'Responsive websites · Web applications · API integration.',
    toolsLine: 'HTML/CSS · TypeScript · React',
    deliverableExample: 'Responsive Product Landing Page',
    imageUrl: webDevelopmentImg,
    accent: '#FFFFFF',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#1C0D0F',
    surfaceTint: '#171717',
    pattern: 'grid',
    tags: ['Frontend', 'Responsive', 'UI Fixes'],
  },
  {
    id: 'ui-ux-designing',
    indexLabel: '06',
    name: 'UI/UX Designing',
    subtitle: 'INTERFACE / EXPERIENCE DESIGN',
    headlineLines: ['UI/UX', 'DESIGNING.'],
    shortDescription: 'Map user journeys, wireframes, component libraries, and clickable product prototypes.',
    visualSummary: 'Wireframe canvas, components & prototype flows',
    capabilityTools: 'Figma | FigJam | Prototyping | Design Systems',
    practicalOutput: 'User flows · Hi-fi UI kits · Clickable mobile prototypes.',
    toolsLine: 'Wireframes · Systems · Flows',
    deliverableExample: 'Mobile Onboarding Prototype',
    imageUrl: uiUxDesigningImg,
    accent: '#FF3038',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#260A0C',
    surfaceTint: '#161616',
    pattern: 'dots',
    tags: ['Wireframes', 'Prototyping', 'UX Flows'],
  },
  {
    id: 'photography',
    indexLabel: '07',
    name: 'Photography',
    subtitle: 'CAPTURE / COLOR GRADING',
    headlineLines: ['PHOTO-', 'GRAPHY.'],
    shortDescription: 'Compose sharp event coverage, product frames, lighting setups, and color-graded sets.',
    visualSummary: 'Raw photo workspace, histogram & tone controls',
    capabilityTools: 'Lightroom | Capture One | Photoshop | RAW Suite',
    practicalOutput: 'Event coverage sets · Product photography · Retouched galleries.',
    toolsLine: 'Framing · Lighting · Grading',
    deliverableExample: 'Product & Event Photo Set',
    imageUrl: photographyImg,
    accent: '#FF3038',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#290C0F',
    surfaceTint: '#141414',
    pattern: 'grid',
    tags: ['Composition', 'Event Shoot', 'Retouching'],
  },
  {
    id: 'digital-marketing',
    indexLabel: '08',
    name: 'Digital Marketing',
    subtitle: 'CAMPAIGNS / GROWTH ANALYTICS',
    headlineLines: ['DIGITAL', 'MARKETING.'],
    shortDescription: 'Launch focused campaigns, optimize outreach funnels, and measure audience conversion.',
    visualSummary: 'Campaign KPIs, traffic trends & attribution',
    capabilityTools: 'Google Analytics | Meta Ads | SEO | HubSpot',
    practicalOutput: 'Campaign plans · Conversion tracking · Channel reports.',
    toolsLine: 'Campaigns · Funnels · CTR',
    deliverableExample: 'Campus Launch Campaign Plan',
    imageUrl: digitalMarketingImg,
    accent: '#FF3038',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#2C090C',
    surfaceTint: '#171717',
    pattern: 'diag',
    tags: ['Campaigns', 'Analytics', 'Growth'],
  },
  {
    id: 'content-writing',
    indexLabel: '09',
    name: 'Content Writing',
    subtitle: 'EDITORIAL / COPYWRITING',
    headlineLines: ['CONTENT', 'WRITING.'],
    shortDescription: 'Turn complex ideas into sharp editorial copy, scripts, case studies, and documentation.',
    visualSummary: 'Document editor, outline & formatting toolbar',
    capabilityTools: 'Notion | Google Docs | Grammarly | Hemingway',
    practicalOutput: 'Editorial articles · Video scripts · Product & brand copy.',
    toolsLine: 'Scripts · Articles · Copy',
    deliverableExample: 'Campaign Copy & Script Deck',
    imageUrl: contentWritingImg,
    accent: '#FFFFFF',
    edgeHex: '#A30F18',
    bgDark: '#0A0A0A',
    bgGlow: '#1B1112',
    surfaceTint: '#171717',
    pattern: 'bars',
    tags: ['Copywriting', 'Scripts', 'Editing'],
  },
  {
    id: 'data-analysis',
    indexLabel: '10',
    name: 'Data Analysis',
    subtitle: 'SQL / VISUAL INSIGHTS',
    headlineLines: ['DATA', 'ANALYSIS.'],
    shortDescription: 'Clean raw spreadsheets, query datasets, and build clear executive visual dashboards.',
    visualSummary: 'SQL workbench, datasets & analytics charts',
    capabilityTools: 'SQL | Excel / Sheets | Power BI | Python',
    practicalOutput: 'Cleaned datasets · Trend dashboards · Decision briefs.',
    toolsLine: 'Sheets · Charts · Insights',
    deliverableExample: 'Cleaned Survey Trend Report',
    imageUrl: dataAnalysisImg,
    accent: '#FFFFFF',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#1E0D0F',
    surfaceTint: '#151515',
    pattern: 'grid',
    tags: ['Spreadsheets', 'Charts', 'Cleaning'],
  },
  {
    id: 'social-media-management',
    indexLabel: '11',
    name: 'Social Media Management',
    subtitle: 'CONTENT OPS / COMMUNITY',
    headlineLines: ['SOCIAL MEDIA', 'MANAGEMENT.'],
    shortDescription: 'Plan consistent content calendars, community replies, and performance sprints.',
    visualSummary: 'Content calendar, post previews & engagement',
    capabilityTools: 'Buffer | Meta Suite | Later | Analytics',
    practicalOutput: 'Monthly calendars · Scheduled drops · Engagement recaps.',
    toolsLine: 'Calendars · Reels · Metrics',
    deliverableExample: 'Monthly Content Schedule',
    imageUrl: socialMediaManagementImg,
    accent: '#FF3038',
    edgeHex: '#A30F18',
    bgDark: '#0A0A0A',
    bgGlow: '#250B0E',
    surfaceTint: '#171717',
    pattern: 'dots',
    tags: ['Scheduling', 'Community', 'Reporting'],
  },
  {
    id: 'market-research',
    indexLabel: '12',
    name: 'Market Research',
    subtitle: 'SURVEYS / COMPETITIVE INSIGHT',
    headlineLines: ['MARKET', 'RESEARCH.'],
    shortDescription: 'Design student surveys, synthesize interviews, and deliver structured insight reports.',
    visualSummary: 'Survey breakdown, audience split & matrices',
    capabilityTools: 'SurveyMonkey | Typeform | Sheets | Power BI',
    practicalOutput: 'Survey reports · Competitor matrices · Audience briefs.',
    toolsLine: 'Surveys · Interviews · Reports',
    deliverableExample: 'Audience Insight Brief',
    imageUrl: marketResearchImg,
    accent: '#FFFFFF',
    edgeHex: '#D71920',
    bgDark: '#0A0A0A',
    bgGlow: '#200D0F',
    surfaceTint: '#171717',
    pattern: 'bars',
    tags: ['Surveys', 'Insights', 'Synthesis'],
  },
];

export interface SkillsStep {
  number: string;
  key: 'skills' | 'proof' | 'match' | 'collab';
  eyebrow: string;
  headline: [string, string];
  description: string;
  accent: string;
  flipDeg: number;
}

export const SKILLS_STEPS: SkillsStep[] = [
  {
    number: '01',
    key: 'skills',
    eyebrow: 'Skill Portfolio',
    headline: ['EVERY SKILL', 'HAS POTENTIAL.'],
    description:
      'Video Editing, Web Development, UI/UX Designing, Data Analysis, Market Research—every practical capability you build can power a real opportunity.',
    accent: '#FF3038',
    flipDeg: 0,
  },
  {
    number: '02',
    key: 'proof',
    eyebrow: 'SkillProof',
    headline: ['SHOW YOUR WORK.', 'PROVE YOUR SKILLS.'],
    description:
      'Move beyond plain resumes with live project demonstrations, editing reels, design specimens, wireframes, and structured research samples.',
    accent: '#FFFFFF',
    flipDeg: 180,
  },
  {
    number: '03',
    key: 'match',
    eyebrow: 'SmartMatch',
    headline: ['THE RIGHT SKILLS.', 'THE RIGHT MATCH.'],
    description:
      'The back of your Gig Pass carries your capability signals, letting employers review real readiness across skills, evidence, and availability.',
    accent: '#FF3038',
    flipDeg: 180,
  },
  {
    number: '04',
    key: 'collab',
    eyebrow: 'Opportunity Fit',
    headline: ['CAPABILITIES,', 'CONNECTED.'],
    description:
      'Combine complementary strengths on multi-skill briefs or take focused solo assignments scoped directly around your schedule.',
    accent: '#FFFFFF',
    flipDeg: 360,
  },
];

export const FLOATING_SKILL_CHIPS = [
  'Video Editing',
  'Project Building',
  'Online Tutoring',
  'Graphic Designing',
  'Web Development',
  'UI/UX Designing',
  'Photography',
  'Digital Marketing',
  'Content Writing',
  'Data Analysis',
  'Social Media',
  'Market Research',
];

export interface JourneyStage {
  num: string;
  label: string;
  title: string;
  summary: string;
  passStatus: string;
  skillFocus: string;
  cardYaw: number;
}

export const JOURNEY_STAGES: JourneyStage[] = [
  {
    num: '01',
    label: 'DISCOVER',
    title: 'Find skill-matched projects',
    summary: 'Explore opportunities mapped directly to your skills, preferred work mode, and weekly availability.',
    passStatus: '12 Skill Tracks Active',
    skillFocus: 'Web Development · UI/UX',
    cardYaw: -0.35,
  },
  {
    num: '02',
    label: 'PROVE',
    title: 'Attach live SkillProof',
    summary: 'Share clips, repositories, design decks, wireframes, or sample datasets so employers judge real craft.',
    passStatus: 'SkillProof Attached',
    skillFocus: 'Video Editing · Design',
    cardYaw: -0.15,
  },
  {
    num: '03',
    label: 'GET SELECTED',
    title: 'Move through clear stages',
    summary: 'Follow every application milestone from shortlist and review to selection and agreed project terms.',
    passStatus: 'Shortlisted · 86% Fit',
    skillFocus: 'Data Analysis · Research',
    cardYaw: 0,
  },
  {
    num: '04',
    label: 'COLLABORATE',
    title: 'Deliver solo or in a team',
    summary: 'Pair Video Editing, Market Research, and Digital Marketing inside one shared workspace with clear roles.',
    passStatus: '3-Skill Team Active',
    skillFocus: 'Project Building',
    cardYaw: 0.18,
  },
  {
    num: '05',
    label: 'GET PAID',
    title: 'Track milestones & earnings',
    summary: 'Confirm approved deliverables and monitor simulated milestone earnings directly on your Gig Pass.',
    passStatus: 'Milestone Logged',
    skillFocus: 'All Completed Gigs',
    cardYaw: 0.34,
  },
];

export interface SimulatorSampleGig {
  id: string;
  title: string;
  skillGroup: 'Video Editing' | 'Graphic Designing' | 'Web Development' | 'Market Research' | 'Data Analysis' | 'Digital Marketing';
  pay: number;
  hours: number;
  type: 'Micro' | 'Project';
  mode: 'Remote' | 'On-site';
}

export const SIMULATOR_SAMPLE_GIGS: SimulatorSampleGig[] = [
  {
    id: 'sim-research',
    title: 'Market Research Survey Brief',
    skillGroup: 'Market Research',
    pay: 500,
    hours: 3,
    type: 'Micro',
    mode: 'Remote',
  },
  {
    id: 'sim-video',
    title: 'Short-Form Video Editing',
    skillGroup: 'Video Editing',
    pay: 850,
    hours: 4,
    type: 'Project',
    mode: 'Remote',
  },
  {
    id: 'sim-design',
    title: 'Graphic Design Poster Set',
    skillGroup: 'Graphic Designing',
    pay: 450,
    hours: 2,
    type: 'Micro',
    mode: 'Remote',
  },
  {
    id: 'sim-data',
    title: 'Data Analysis & Sheet Cleanup',
    skillGroup: 'Data Analysis',
    pay: 400,
    hours: 2,
    type: 'Micro',
    mode: 'Remote',
  },
  {
    id: 'sim-marketing',
    title: 'Digital Marketing Campaign Sprint',
    skillGroup: 'Digital Marketing',
    pay: 700,
    hours: 4,
    type: 'Project',
    mode: 'On-site',
  },
  {
    id: 'sim-web',
    title: 'Web Development Layout Update',
    skillGroup: 'Web Development',
    pay: 900,
    hours: 4,
    type: 'Project',
    mode: 'Remote',
  },
];

export interface SmartMatchFactor {
  id: string;
  label: string;
  weight: number;
  color: string;
  note: string;
}

export const SMARTMATCH_FACTORS: SmartMatchFactor[] = [
  {
    id: 'required',
    label: 'Required skill match',
    weight: 30,
    color: '#D71920',
    note: 'Core project skill requirements present on student profile.',
  },
  {
    id: 'proficiency',
    label: 'Skill proficiency',
    weight: 20,
    color: '#FF3038',
    note: 'Self-declared & demonstrated capability depth.',
  },
  {
    id: 'evidence',
    label: 'Practical evidence',
    weight: 20,
    color: '#FFFFFF',
    note: 'SkillProof demos, code builds, reels, or reviewed briefs.',
  },
  {
    id: 'availability',
    label: 'Availability',
    weight: 15,
    color: '#D4D4D4',
    note: 'Weekly hours fit comfortably within the project timeline.',
  },
  {
    id: 'location',
    label: 'Location & work mode',
    weight: 10,
    color: '#A3A3A3',
    note: 'Remote, hybrid, or campus proximity alignment.',
  },
  {
    id: 'payment',
    label: 'Payment compatibility',
    weight: 5,
    color: '#737373',
    note: 'Budget matches the student rate expectation.',
  },
];

export interface MatchExampleProfile {
  id: string;
  roleTitle: string;
  candidateLabel: string;
  overall: number;
  scores: Record<string, number>;
  verdict: string;
}

export const MATCH_EXAMPLE_PROFILES: MatchExampleProfile[] = [
  {
    id: 'video-editing',
    roleTitle: 'Video Editing',
    candidateLabel: 'Example: Reel timeline & color proof attached',
    overall: 86,
    scores: {
      required: 90,
      proficiency: 80,
      evidence: 70,
      availability: 100,
      location: 100,
      payment: 80,
    },
    verdict: 'Strong compatibility across editing fundamentals, timeline pacing, and remote delivery.',
  },
  {
    id: 'ui-ux',
    roleTitle: 'UI/UX Designing',
    candidateLabel: 'Example: Wireframe & component system sample',
    overall: 89,
    scores: {
      required: 92,
      proficiency: 84,
      evidence: 86,
      availability: 90,
      location: 100,
      payment: 85,
    },
    verdict: 'Well aligned on prototyping workflows, layout hierarchy, and schedule fit.',
  },
  {
    id: 'data-analysis',
    roleTitle: 'Data Analysis',
    candidateLabel: 'Example: Cleaned dataset & visual summary report',
    overall: 82,
    scores: {
      required: 86,
      proficiency: 78,
      evidence: 72,
      availability: 95,
      location: 100,
      payment: 80,
    },
    verdict: 'Solid quantitative capability match with clear reporting evidence.',
  },
];

export interface CrewMember {
  id: string;
  code: string;
  name: string;
  role: string;
  responsibility: string;
  sharePercent: number;
  payoutExample: number;
  progress: number;
  shade: string;
}

export const TEAM_COLLAB_MEMBERS: CrewMember[] = [
  {
    id: 'a',
    code: 'A',
    name: 'Student A',
    role: 'Video Editing',
    responsibility: 'Assemble 60s launch edit, timeline transitions, and captions',
    sharePercent: 45,
    payoutExample: 900,
    progress: 85,
    shade: '#D71920',
  },
  {
    id: 'b',
    code: 'B',
    name: 'Student B',
    role: 'Market Research',
    responsibility: 'Synthesize 25 survey insights and structure creative hooks',
    sharePercent: 30,
    payoutExample: 600,
    progress: 100,
    shade: '#FFFFFF',
  },
  {
    id: 'c',
    code: 'C',
    name: 'Student C',
    role: 'Digital Marketing',
    responsibility: 'Run campus campaign schedule and track engagement metrics',
    sharePercent: 25,
    payoutExample: 500,
    progress: 68,
    shade: '#888888',
  },
];
