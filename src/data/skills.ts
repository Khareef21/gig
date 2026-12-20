import { RubricCriterion, SkillCategory } from '../types';

export interface SkillGroup {
  category: SkillCategory;
  description: string;
  skills: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Technical Skills',
    description: 'Analytical, coding, spreadsheet, and web fundamentals.',
    skills: [
      'Python',
      'Java',
      'SQL',
      'Excel',
      'Web Development',
      'Data Analysis',
      'Database Management',
    ],
  },
  {
    category: 'Creative Skills',
    description: 'Visual storytelling, content, editing, and design craft.',
    skills: [
      'Video Editing',
      'Graphic Design',
      'Photography',
      'Content Creation',
      'UI/UX Design',
      'Social Media Management',
    ],
  },
  {
    category: 'Business and Customer Skills',
    description: 'Research, outreach, persuasion, and customer support.',
    skills: [
      'Customer Service',
      'Customer Relationship Management',
      'Negotiation',
      'Persuasion',
      'Market Research',
      'Product Knowledge',
      'Sales',
    ],
  },
  {
    category: 'Operational Skills',
    description: 'On-ground execution, coordination, and logistics.',
    skills: [
      'Time Management',
      'Familiarity with Local Routes',
      'Inventory Management',
      'Cash Handling',
      'Basic Safety and Hygiene',
      'Organization',
      'Attention to Detail',
    ],
  },
  {
    category: 'Professional Skills',
    description: 'Communication, collaboration, and problem solving.',
    skills: [
      'Communication and Presentation',
      'Teamwork',
      'Target-Oriented Approach',
      'Problem Solving',
      'Leadership',
    ],
  },
];

export const ALL_SKILLS: string[] = SKILL_GROUPS.flatMap((g) => g.skills);

export const SKILL_TO_CATEGORY: Record<string, SkillCategory> = SKILL_GROUPS.reduce(
  (acc, group) => {
    group.skills.forEach((skill) => {
      acc[skill] = group.category;
    });
    return acc;
  },
  {} as Record<string, SkillCategory>
);

export const RUBRIC_TEMPLATES: Record<string, RubricCriterion[]> = {
  'Video Editing': [
    { id: 'story', label: 'Storytelling', weight: 30 },
    { id: 'edit', label: 'Editing quality', weight: 25 },
    { id: 'audio', label: 'Audio synchronization', weight: 20 },
    { id: 'creativity', label: 'Creativity', weight: 15 },
    { id: 'brief', label: 'Brief compliance', weight: 10 },
  ],
  'Design & Content': [
    { id: 'clarity', label: 'Visual clarity & hierarchy', weight: 30 },
    { id: 'brand', label: 'Brief & audience fit', weight: 25 },
    { id: 'craft', label: 'Typography & polish', weight: 25 },
    { id: 'originality', label: 'Originality', weight: 20 },
  ],
  'Data & Technical': [
    { id: 'accuracy', label: 'Output accuracy', weight: 40 },
    { id: 'structure', label: 'Clean structure & readability', weight: 25 },
    { id: 'edge', label: 'Edge case handling', weight: 20 },
    { id: 'docs', label: 'Documentation & summary', weight: 15 },
  ],
  'Research & Business': [
    { id: 'depth', label: 'Insight depth', weight: 35 },
    { id: 'method', label: 'Methodology & validity', weight: 25 },
    { id: 'clarity', label: 'Actionable presentation', weight: 25 },
    { id: 'deadline', label: 'Brief compliance', weight: 15 },
  ],
};

export const PRACTICE_ARENA_CATEGORIES = [
  'Video Editing',
  'Graphic Designing',
  'Web Development',
  'UI/UX Designing',
  'Content Writing',
  'Data Analysis',
  'Digital Marketing',
  'Online Tutoring',
  'Other',
] as const;

export type PracticeCategoryName = (typeof PRACTICE_ARENA_CATEGORIES)[number];

export interface PracticeChallenge {
  id: string;
  title: string;
  arenaCategory: PracticeCategoryName;
  category: SkillCategory;
  skills: string[];
  estimatedMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prompt: string;
  deliverableHint: string;
  expectedDeliverables: string[];
  submissionInstructions: string;
  evaluationCriteria: string[];
  achievementTitle: string;
}

export const PRACTICE_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'pc-video-1',
    title: 'Trim a 60-Second Campus Reel',
    arenaCategory: 'Video Editing',
    category: 'Creative Skills',
    skills: ['Video Editing', 'Content Creation'],
    estimatedMinutes: 45,
    difficulty: 'Beginner',
    prompt: 'Create a tight 45–60 second vertical edit highlighting any college club event or daily study routine with readable captions and beat-synced background audio.',
    deliverableHint: 'Upload an MP4 preview or link a Google Drive / YouTube unlisted video.',
    expectedDeliverables: [
      'One 9:16 vertical MP4 edit (1080×1920, 45–60 seconds)',
      'Burned-in or SRT captions inside mobile safe zones',
      'Short note naming the editing software and pacing choice',
    ],
    submissionInstructions: 'Upload a preview file below or share an accessible view-only video link along with a 2-sentence editing note.',
    evaluationCriteria: [
      'Opening hook retains viewer attention within 3 seconds',
      'Clean audio balance with clear dialogue/music transitions',
      'Consistent caption typography and mobile-safe framing',
    ],
    achievementTitle: 'Reel Rhythm Starter',
  },
  {
    id: 'pc-video-2',
    title: '60-Second Product Walkthrough Cut',
    arenaCategory: 'Video Editing',
    category: 'Creative Skills',
    skills: ['Video Editing', 'Attention to Detail'],
    estimatedMinutes: 75,
    difficulty: 'Intermediate',
    prompt: 'Edit a crisp screen-recording + voiceover product explainer demonstrating three features of any open-source or student-built app.',
    deliverableHint: 'Link a demo video with zoom callouts and clean lower-thirds.',
    expectedDeliverables: [
      '60-second 16:9 HD video walkthrough',
      'Smooth zoom/pan callouts highlighting key interactions',
      'Brief storyboard or timestamp breakdown',
    ],
    submissionInstructions: 'Include a video URL or uploaded clip plus a short timestamp summary in the supporting notes.',
    evaluationCriteria: [
      'Clarity of narrative progression across features',
      'Precision of zooms, callouts, and audio cleanup',
      'Professional visual polish and color consistency',
    ],
    achievementTitle: 'Explainer Cut Builder',
  },
  {
    id: 'pc-gfx-1',
    title: 'Event Announcement Poster Redesign',
    arenaCategory: 'Graphic Designing',
    category: 'Creative Skills',
    skills: ['Graphic Design', 'UI/UX Design'],
    estimatedMinutes: 35,
    difficulty: 'Beginner',
    prompt: 'Design a clean A4 or 1080×1080 poster for a college workshop showing title, date, venue, and call to action without visual clutter.',
    deliverableHint: 'Upload PNG/JPG or PDF export from Canva or Figma.',
    expectedDeliverables: [
      'High-resolution PNG/JPG or PDF poster export',
      'Clear hierarchy between title, date/venue, and registration CTA',
      'Brief note explaining color and font choices',
    ],
    submissionInstructions: 'Upload your exported image/PDF or attach a shareable Figma/Canva view link.',
    evaluationCriteria: [
      'Visual hierarchy and instant scannability',
      'Balanced whitespace, margins, and alignment',
      'Strong contrast and readable typography',
    ],
    achievementTitle: 'Hierarchy Essentials',
  },
  {
    id: 'pc-web-1',
    title: 'Responsive Student Portfolio Hero',
    arenaCategory: 'Web Development',
    category: 'Technical Skills',
    skills: ['Web Development', 'UI/UX Design'],
    estimatedMinutes: 60,
    difficulty: 'Intermediate',
    prompt: 'Build a responsive single-section hero and featured projects strip using HTML/CSS/React that works seamlessly from 375px mobile to 1440px desktop.',
    deliverableHint: 'Share a GitHub repository link and optional live preview URL.',
    expectedDeliverables: [
      'GitHub repository with clean component or HTML/CSS structure',
      'Live preview URL or desktop/mobile screenshots',
      'Short README explaining responsive breakpoints used',
    ],
    submissionInstructions: 'Paste your GitHub URL and live portfolio link below, or upload screenshots of desktop and mobile views.',
    evaluationCriteria: [
      'Zero horizontal overflow across mobile and desktop viewports',
      'Semantic HTML structure and accessible button contrast',
      'Clean, readable code organization',
    ],
    achievementTitle: 'Responsive Layout Craft',
  },
  {
    id: 'pc-ux-1',
    title: 'Redesign a Campus Canteen Order Flow',
    arenaCategory: 'UI/UX Designing',
    category: 'Creative Skills',
    skills: ['UI/UX Design', 'Problem Solving'],
    estimatedMinutes: 90,
    difficulty: 'Advanced',
    prompt: 'Audit the friction in waiting at a busy college canteen and design a 4-screen mobile wireframe/prototype for pre-ordering and pickup slot selection.',
    deliverableHint: 'Share a Figma link or PDF case study showing key flows and rationale.',
    expectedDeliverables: [
      '4 key mobile screens (menu, cart, pickup slot, order token)',
      'Problem statement and 3 friction points identified',
      'Annotated user flow connecting all states',
    ],
    submissionInstructions: 'Link your Figma prototype (view enabled) or upload a concise PDF case study.',
    evaluationCriteria: [
      'Depth of user problem framing and flow simplicity',
      'Error/empty-state handling and tap target ergonomics',
      'Visual consistency and clear component states',
    ],
    achievementTitle: 'UX Flow Architect',
  },
  {
    id: 'pc-write-1',
    title: '5-Slide Carousel & Caption Pack',
    arenaCategory: 'Content Writing',
    category: 'Creative Skills',
    skills: ['Content Creation', 'Communication and Presentation'],
    estimatedMinutes: 35,
    difficulty: 'Beginner',
    prompt: 'Write copy for a 5-slide LinkedIn educational carousel teaching freshmen one practical study or productivity habit, plus a punchy accompanying caption.',
    deliverableHint: 'Share a Google Doc link or upload a 1-page PDF copy sheet.',
    expectedDeliverables: [
      'Slide-by-slide headlines and concise body copy (max 25 words/slide)',
      '1 LinkedIn post caption with a natural discussion CTA',
      '3 alternative hook lines for Slide 1',
    ],
    submissionInstructions: 'Paste a view-only document link or upload a clean PDF copy draft.',
    evaluationCriteria: [
      'Clarity, tone, and zero fluff or cliché phrasing',
      'Strong hook-to-takeaway progression across slides',
      'Grammar, rhythm, and scannability',
    ],
    achievementTitle: 'Hook & Copy Crafter',
  },
  {
    id: 'pc-data-1',
    title: 'Clean a Messy 50-Row Expense Sheet',
    arenaCategory: 'Data Analysis',
    category: 'Technical Skills',
    skills: ['Excel', 'Attention to Detail', 'Data Analysis'],
    estimatedMinutes: 40,
    difficulty: 'Beginner',
    prompt: 'Take a sample student club expense sheet, remove duplicates, standardize date formats, and summarize category totals using formulas.',
    deliverableHint: 'Upload a PDF snapshot or share a Google Sheets view link.',
    expectedDeliverables: [
      'Cleaned sheet with standardized YYYY-MM-DD dates and consistent labels',
      'Summary table using SUMIF / pivot breakdown by category',
      'Brief note listing anomalies removed or flagged',
    ],
    submissionInstructions: 'Share your Google Sheets view link or upload a PDF/CSV export with formula notes.',
    evaluationCriteria: [
      'Accuracy of deduplication and category totals',
      'Reproducible formulas instead of hardcoded numbers',
      'Clean formatting ready for a club treasurer review',
    ],
    achievementTitle: 'Sheet Hygiene Badge',
  },
  {
    id: 'pc-mkt-1',
    title: 'Campus Launch Mini-Campaign Plan',
    arenaCategory: 'Digital Marketing',
    category: 'Business and Customer Skills',
    skills: ['Social Media Management', 'Market Research'],
    estimatedMinutes: 60,
    difficulty: 'Intermediate',
    prompt: 'Draft a 7-day organic launch plan for a fictional student study app targeting 500 signups using campus clubs, short reels, and peer referrals.',
    deliverableHint: 'Share a PDF deck or strategy doc link outlining daily channels and KPIs.',
    expectedDeliverables: [
      '7-day channel calendar (Instagram, WhatsApp club groups, campus posters)',
      '2 sample message/post concepts tailored to students',
      'Simple tracking metric sheet (impressions, CTR, signups)',
    ],
    submissionInstructions: 'Upload a concise strategy PDF or link your presentation document.',
    evaluationCriteria: [
      'Realism and specificity of student distribution channels',
      'Measurable conversion funnel and realistic targets',
      'Clear execution checklist ready for day one',
    ],
    achievementTitle: 'Campaign Strategist',
  },
  {
    id: 'pc-tutor-1',
    title: '10-Minute Concept Explainer Sheet',
    arenaCategory: 'Online Tutoring',
    category: 'Professional Skills',
    skills: ['Communication and Presentation', 'Problem Solving'],
    estimatedMinutes: 40,
    difficulty: 'Beginner',
    prompt: 'Pick one tricky first-year topic (recursion, supply & demand, or quadratic roots) and create a 1-page visual cheat sheet plus 3 practice questions with solutions.',
    deliverableHint: 'Upload a clean PDF notes sheet or link a walkthrough video.',
    expectedDeliverables: [
      '1-page visual explanation written in plain student-friendly language',
      '1 worked step-by-step example',
      '3 short self-check problems with brief answer keys',
    ],
    submissionInstructions: 'Upload your PDF explainer sheet or attach a link to a quick screen-recorded mini lesson.',
    evaluationCriteria: [
      'Simplicity and intuition without jargon overload',
      'Accuracy of worked example and practice answers',
      'Easy visual flow for quick exam revision',
    ],
    achievementTitle: 'Clarity Mentor',
  },
  {
    id: 'pc-other-1',
    title: '5-Student Campus Canteen Micro-Survey',
    arenaCategory: 'Other',
    category: 'Business and Customer Skills',
    skills: ['Market Research', 'Communication and Presentation'],
    estimatedMinutes: 45,
    difficulty: 'Beginner',
    prompt: 'Ask five classmates three structured questions about snack pricing and speed, then write a 1-page summary with two actionable recommendations.',
    deliverableHint: 'Upload a 1-page PDF or link a document summary.',
    expectedDeliverables: [
      '3 unbiased survey questions and anonymized notes from 5 peers',
      'Short tally summary showing recurring themes',
      '2 concrete recommendations backed by your notes',
    ],
    submissionInstructions: 'Upload a 1-page summary PDF or provide a shareable document link.',
    evaluationCriteria: [
      'Neutral question phrasing without leading bias',
      'Honest synthesis directly traceable to peer responses',
      'Actionable and concise recommendations',
    ],
    achievementTitle: 'Field Insight Starter',
  },
];
