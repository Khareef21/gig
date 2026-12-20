import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  GraduationCap,
  Laptop,
  Link2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  ProficiencyLevel,
  SkillCategory,
  SkillPortfolioLinks,
  SkillProject,
  SkillProofSubmission,
  StudentGender,
  StudentSkill,
  WorkMode,
} from '../../types';

const DRAFT_KEY = 'st_gigs_registration_draft_v1';

const COUNTRY_CODES = [
  { code: '+91', label: 'IN (+91)' },
  { code: '+1', label: 'US/CA (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+65', label: 'SG (+65)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+49', label: 'DE (+49)' },
  { code: '+33', label: 'FR (+33)' },
  { code: '+81', label: 'JP (+81)' },
  { code: '+977', label: 'NP (+977)' },
  { code: '+880', label: 'BD (+880)' },
  { code: '+94', label: 'LK (+94)' },
];

const GENDER_OPTIONS: StudentGender[] = [
  'Male',
  'Female',
  'Non-binary',
  'Prefer not to say',
];

const DEGREE_OPTIONS = ['B.Tech', 'B.Sc', 'B.Com', 'BBA', 'BA', 'BCA', 'Other'] as const;

const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
  'Other',
] as const;

const COLLEGE_SUGGESTIONS = [
  'RV College of Engineering',
  'Christ University',
  'BMS College of Engineering',
  'PES University',
  'IIT Bombay',
  'IIT Delhi',
  'IIT Madras',
  'NIT Surathkal',
  'VIT Vellore',
  'SRM Institute of Science and Technology',
  'Manipal Institute of Technology',
  'Delhi University',
];

interface SkillSuggestion {
  name: string;
  category: SkillCategory;
}

const SKILL_SUGGESTIONS: SkillSuggestion[] = [
  { name: 'Video Editing', category: 'Creative Skills' },
  { name: 'Graphic Designing', category: 'Creative Skills' },
  { name: 'Web Development', category: 'Technical Skills' },
  { name: 'UI/UX Designing', category: 'Creative Skills' },
  { name: 'Online Tutoring', category: 'Professional Skills' },
  { name: 'Content Writing', category: 'Creative Skills' },
  { name: 'Photography', category: 'Creative Skills' },
  { name: 'Digital Marketing', category: 'Business and Customer Skills' },
  { name: 'Data Analysis', category: 'Technical Skills' },
  { name: 'Social Media Management', category: 'Business and Customer Skills' },
  { name: 'Project Building', category: 'Technical Skills' },
  { name: 'Market Research', category: 'Business and Customer Skills' },
  { name: 'Other', category: 'Operational Skills' },
];

const EXPERIENCE_LEVELS: Array<{
  level: ProficiencyLevel;
  description: string;
}> = [
  {
    level: 'Beginner',
    description: 'Just getting started.',
  },
  {
    level: 'Intermediate',
    description: 'Have practised and completed projects.',
  },
  {
    level: 'Advanced',
    description: 'Confident in delivering professional work.',
  },
];

const WORK_MODE_OPTIONS: Array<{
  mode: WorkMode;
  title: string;
  subtitle: string;
  detail: string;
}> = [
  {
    mode: 'Remote',
    title: 'Remote',
    subtitle: 'Work from anywhere.',
    detail: 'Suitable for online projects and digital collaboration.',
  },
  {
    mode: 'On-site',
    title: 'On-site',
    subtitle: "Work at the client's or organisation's location.",
    detail: 'Suitable for in-person assignments.',
  },
  {
    mode: 'Hybrid',
    title: 'Hybrid',
    subtitle: 'Combination of remote and on-site work.',
    detail: 'Switch smoothly between digital sprints and in-person briefs.',
  },
];

interface DraftProject {
  id: string;
  name: string;
  description: string;
  role: string;
  link: string;
}

interface DraftSkill {
  id: string;
  selectedOption: string;
  customName: string;
  level: ProficiencyLevel;
  description: string;
  hasProjects: 'yes' | 'no' | '';
  projects: DraftProject[];
  portfolioLinks: {
    portfolioUrl: string;
    githubUrl: string;
    behanceUrl: string;
    dribbbleUrl: string;
    driveUrl: string;
    otherUrl: string;
  };
  showLinks: boolean;
}

interface RegistrationDraft {
  step: 1 | 2;
  firstName: string;
  lastName: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: StudentGender | '';
  college: string;
  degree: string;
  customDegree: string;
  yearOfStudy: string;
  department: string;
  skills: DraftSkill[];
  preferredWorkMode: WorkMode;
}

function makeUid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function makeEmptyProject(): DraftProject {
  return {
    id: makeUid('proj'),
    name: '',
    description: '',
    role: '',
    link: '',
  };
}

function makeEmptySkill(): DraftSkill {
  return {
    id: makeUid('sk'),
    selectedOption: '',
    customName: '',
    level: 'Beginner',
    description: '',
    hasProjects: '',
    projects: [],
    portfolioLinks: {
      portfolioUrl: '',
      githubUrl: '',
      behanceUrl: '',
      dribbbleUrl: '',
      driveUrl: '',
      otherUrl: '',
    },
    showLinks: false,
  };
}

function getInitialDraft(): RegistrationDraft {
  const fallback: RegistrationDraft = {
    step: 1,
    firstName: '',
    lastName: '',
    email: '',
    phoneCountryCode: '+91',
    phoneNumber: '',
    dateOfBirth: '',
    gender: '',
    college: '',
    degree: 'B.Tech',
    customDegree: '',
    yearOfStudy: '2nd Year',
    department: '',
    skills: [makeEmptySkill()],
    preferredWorkMode: 'Remote',
  };

  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<RegistrationDraft>;
    return {
      ...fallback,
      ...parsed,
      step: parsed.step === 2 ? 2 : 1,
      skills:
        Array.isArray(parsed.skills) && parsed.skills.length > 0
          ? parsed.skills
          : [makeEmptySkill()],
      preferredWorkMode:
        parsed.preferredWorkMode === 'On-site' || parsed.preferredWorkMode === 'Hybrid'
          ? parsed.preferredWorkMode
          : 'Remote',
    };
  } catch {
    return fallback;
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function isValidUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    return Boolean(url.hostname && url.hostname.includes('.'));
  } catch {
    return false;
  }
}

function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function inferSkillCategory(skillName: string): SkillCategory {
  const matched = SKILL_SUGGESTIONS.find(
    (s) => s.name.toLowerCase() === skillName.trim().toLowerCase()
  );
  if (matched) return matched.category;

  const lower = skillName.toLowerCase();
  if (/dev|code|program|data|sql|python|react|web|ai|ml|build|cloud/.test(lower)) {
    return 'Technical Skills';
  }
  if (/design|video|photo|write|content|edit|ui|ux|art|brand|graphic/.test(lower)) {
    return 'Creative Skills';
  }
  if (/market|social|sales|research|seo|ads|growth|strategy/.test(lower)) {
    return 'Business and Customer Skills';
  }
  if (/tutor|teach|mentor|comm|speak|lead|present/.test(lower)) {
    return 'Professional Skills';
  }
  return 'Operational Skills';
}

interface SearchableSkillDropdownProps {
  value: string;
  onSelect: (option: string) => void;
  error?: string;
}

const SearchableSkillDropdown: React.FC<SearchableSkillDropdownProps> = ({
  value,
  onSelect,
  error,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SKILL_SUGGESTIONS;
    return SKILL_SUGGESTIONS.filter((s) => s.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`w-full px-4 py-3 rounded-xl bg-[#0B0B0B] border text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          error
            ? 'border-[#FF3038] ring-1 ring-[#FF3038]/40'
            : open
              ? 'border-[#D71920] ring-2 ring-[#D71920]/25'
              : 'border-white/15 hover:border-white/30'
        }`}
      >
        <span className={value ? 'text-white font-medium' : 'text-[#737373]'}>
          {value || 'Select or search a skill...'}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#888888] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-2 z-30 rounded-2xl bg-[#121212] border border-white/15 shadow-2xl overflow-hidden">
          <div className="p-2.5 border-b border-white/10 flex items-center gap-2 bg-[#0D0D0D]">
            <Search className="w-4 h-4 text-[#888888] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills..."
              className="w-full bg-transparent text-sm text-white placeholder:text-[#666666] focus:outline-none"
            />
          </div>
          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.map((item) => {
              const selected = item.name === value;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    onSelect(item.name);
                    setQuery('');
                    setOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#D71920]/20 text-white font-semibold'
                      : 'text-[#D4D4D4] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span>{item.name}</span>
                  {selected && <Check className="w-4 h-4 text-[#FF3038]" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  onSelect('Other');
                  setQuery('');
                  setOpen(false);
                }}
                className="w-full px-4 py-3 text-left text-sm text-[#FF3038] hover:bg-white/[0.05] cursor-pointer"
              >
                Use &ldquo;Other&rdquo; to enter a custom skill
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface StudentRegistrationFlowProps {
  onSuccessRedirect: () => void;
}

export const StudentRegistrationFlow: React.FC<StudentRegistrationFlowProps> = ({
  onSuccessRedirect,
}) => {
  const { registerStudent } = useApp();
  const [draft, setDraft] = useState<RegistrationDraft>(getInitialDraft);
  const [step1Errors, setStep1Errors] = useState<Record<string, string>>({});
  const [step2Errors, setStep2Errors] = useState<Record<string, string>>({});
  const [confirmation, setConfirmation] = useState<{
    fullName: string;
    college: string;
    skillNames: string[];
    workMode: WorkMode;
    isUpdate: boolean;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Persist draft across page refresh until completed
  useEffect(() => {
    if (confirmation) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  }, [draft, confirmation]);

  // Smoothly auto-redirect after showing confirmation state
  useEffect(() => {
    if (!confirmation) return;
    const timer = window.setTimeout(() => {
      onSuccessRedirect();
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [confirmation, onSuccessRedirect]);

  const updateDraft = <K extends keyof RegistrationDraft>(
    field: K,
    value: RegistrationDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (step1Errors[field as string]) {
      setStep1Errors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const scrollCardTop = () => {
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};

    if (!draft.firstName.trim()) errs.firstName = 'First name is required.';
    if (!draft.lastName.trim()) errs.lastName = 'Last name is required.';

    if (!draft.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!isValidEmail(draft.email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!draft.phoneNumber.trim()) {
      errs.phoneNumber = 'Phone number is required.';
    } else if (!isValidPhone(draft.phoneNumber)) {
      errs.phoneNumber = 'Enter a valid phone number (7–15 digits).';
    }

    if (!draft.dateOfBirth) {
      errs.dateOfBirth = 'Date of birth is required.';
    } else {
      const dob = new Date(draft.dateOfBirth);
      const now = new Date();
      if (Number.isNaN(dob.getTime()) || dob >= now) {
        errs.dateOfBirth = 'Please select a valid date of birth in the past.';
      }
    }

    if (!draft.college.trim()) {
      errs.college = 'College / University name is required.';
    }

    if (draft.degree === 'Other' && !draft.customDegree.trim()) {
      errs.customDegree = 'Please specify your course or degree.';
    }

    setStep1Errors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (!validateStep1()) return;
    setDraft((prev) => ({ ...prev, step: 2 }));
    scrollCardTop();
  };

  const handleBack = () => {
    setDraft((prev) => ({ ...prev, step: 1 }));
    scrollCardTop();
  };

  const updateSkill = (skillId: string, updater: (skill: DraftSkill) => DraftSkill) => {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === skillId ? updater(s) : s)),
    }));
  };

  const addSkillCard = () => {
    setDraft((prev) => ({
      ...prev,
      skills: [...prev.skills, makeEmptySkill()],
    }));
  };

  const removeSkillCard = (skillId: string) => {
    setDraft((prev) => ({
      ...prev,
      skills:
        prev.skills.length > 1
          ? prev.skills.filter((s) => s.id !== skillId)
          : prev.skills,
    }));
  };

  const addProjectToSkill = (skillId: string) => {
    updateSkill(skillId, (sk) => ({
      ...sk,
      projects: [...sk.projects, makeEmptyProject()],
    }));
  };

  const removeProjectFromSkill = (skillId: string, projectId: string) => {
    updateSkill(skillId, (sk) => ({
      ...sk,
      projects: sk.projects.filter((p) => p.id !== projectId),
    }));
  };

  const validateStep2 = (): boolean => {
    const errs: Record<string, string> = {};

    if (draft.skills.length === 0) {
      errs.general = 'Add at least one skill to continue.';
    }

    draft.skills.forEach((sk, idx) => {
      const resolvedName =
        sk.selectedOption === 'Other' ? sk.customName.trim() : sk.selectedOption.trim();

      if (!sk.selectedOption) {
        errs[`skill-${sk.id}-name`] = `Select a skill name for Skill ${idx + 1}.`;
      } else if (sk.selectedOption === 'Other' && !resolvedName) {
        errs[`skill-${sk.id}-custom`] = 'Enter your custom skill name.';
      }

      if (sk.hasProjects === 'yes') {
        sk.projects.forEach((proj, pIdx) => {
          if (!proj.name.trim()) {
            errs[`proj-${proj.id}-name`] = `Project ${pIdx + 1} name is required.`;
          }
          if (proj.link.trim() && !isValidUrl(proj.link)) {
            errs[`proj-${proj.id}-link`] = 'Enter a valid project URL.';
          }
        });
      }

      const linkKeys: Array<keyof DraftSkill['portfolioLinks']> = [
        'portfolioUrl',
        'githubUrl',
        'behanceUrl',
        'dribbbleUrl',
        'driveUrl',
        'otherUrl',
      ];
      linkKeys.forEach((lk) => {
        const val = sk.portfolioLinks[lk];
        if (val.trim() && !isValidUrl(val)) {
          errs[`skill-${sk.id}-${lk}`] = 'Please enter a valid URL.';
        }
      });
    });

    setStep2Errors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCompleteRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) {
      setDraft((prev) => ({ ...prev, step: 1 }));
      scrollCardTop();
      return;
    }
    if (!validateStep2()) return;

    const firstName = draft.firstName.trim();
    const lastName = draft.lastName.trim();
    const fullName = `${firstName} ${lastName}`.trim();
    const finalDegree =
      draft.degree === 'Other'
        ? draft.customDegree.trim()
        : draft.degree || 'Undergraduate';

    const mappedSkills: StudentSkill[] = draft.skills.map((sk) => {
      const skillName =
        sk.selectedOption === 'Other' ? sk.customName.trim() : sk.selectedOption.trim();
      const category = inferSkillCategory(skillName);

      const cleanedProjects: SkillProject[] =
        sk.hasProjects === 'yes'
          ? sk.projects
              .filter((p) => p.name.trim())
              .map((p) => ({
                id: p.id,
                name: p.name.trim(),
                description: p.description.trim(),
                role: p.role.trim(),
                link: p.link.trim() ? normalizeUrl(p.link) : undefined,
              }))
          : [];

      const portfolioLinks: SkillPortfolioLinks = {};
      if (sk.portfolioLinks.portfolioUrl.trim())
        portfolioLinks.portfolioUrl = normalizeUrl(sk.portfolioLinks.portfolioUrl);
      if (sk.portfolioLinks.githubUrl.trim())
        portfolioLinks.githubUrl = normalizeUrl(sk.portfolioLinks.githubUrl);
      if (sk.portfolioLinks.behanceUrl.trim())
        portfolioLinks.behanceUrl = normalizeUrl(sk.portfolioLinks.behanceUrl);
      if (sk.portfolioLinks.dribbbleUrl.trim())
        portfolioLinks.dribbbleUrl = normalizeUrl(sk.portfolioLinks.dribbbleUrl);
      if (sk.portfolioLinks.driveUrl.trim())
        portfolioLinks.driveUrl = normalizeUrl(sk.portfolioLinks.driveUrl);
      if (sk.portfolioLinks.otherUrl.trim())
        portfolioLinks.otherUrl = normalizeUrl(sk.portfolioLinks.otherUrl);

      const primaryUrl =
        portfolioLinks.portfolioUrl ||
        portfolioLinks.githubUrl ||
        portfolioLinks.behanceUrl ||
        portfolioLinks.dribbbleUrl ||
        portfolioLinks.driveUrl ||
        portfolioLinks.otherUrl ||
        cleanedProjects[0]?.link;

      return {
        name: skillName,
        category,
        proficiency: sk.level,
        experienceDuration:
          sk.level === 'Advanced'
            ? 'Project-ready'
            : sk.level === 'Intermediate'
              ? 'Hands-on practice'
              : 'Getting started',
        description: sk.description.trim() || undefined,
        hasPreviousProjects: sk.hasProjects === 'yes',
        projects: cleanedProjects.length > 0 ? cleanedProjects : undefined,
        portfolioLinks: Object.keys(portfolioLinks).length > 0 ? portfolioLinks : undefined,
        evidenceNote: sk.description.trim() || undefined,
        evidenceUrl: primaryUrl,
      };
    });

    const initialProofs: Array<
      Omit<SkillProofSubmission, 'id' | 'studentId' | 'submittedDate' | 'status' | 'reviewDecision'>
    > = [];

    mappedSkills.forEach((skill) => {
      if (skill.projects && skill.projects.length > 0) {
        skill.projects.forEach((proj) => {
          initialProofs.push({
            title: proj.name,
            description:
              proj.description ||
              `${skill.name} project${proj.role ? ` — Role: ${proj.role}` : ''}`,
            evidenceType: 'project',
            skillsDemonstrated: [skill.name],
            externalLink: proj.link,
            fileType: 'none',
          });
        });
      }
      if (skill.portfolioLinks) {
        const firstPortfolio =
          skill.portfolioLinks.portfolioUrl ||
          skill.portfolioLinks.githubUrl ||
          skill.portfolioLinks.behanceUrl ||
          skill.portfolioLinks.dribbbleUrl ||
          skill.portfolioLinks.driveUrl ||
          skill.portfolioLinks.otherUrl;
        if (firstPortfolio) {
          initialProofs.push({
            title: `${skill.name} Portfolio`,
            description:
              skill.description || `Self-declared portfolio link for ${skill.name}.`,
            evidenceType: 'portfolio',
            skillsDemonstrated: [skill.name],
            externalLink: firstPortfolio,
            fileType: 'none',
          });
        }
      }
    });

    const hasAnyProjects = mappedSkills.some(
      (s) => Boolean(s.projects && s.projects.length > 0)
    );
    const categories = Array.from(new Set(mappedSkills.map((s) => s.category)));

    const bioSnippet =
      mappedSkills[0]?.description?.trim() ||
      (hasAnyProjects
        ? `${finalDegree} student showcasing practical skills in ${mappedSkills
            .map((s) => s.name)
            .slice(0, 3)
            .join(', ')}.`
        : `${finalDegree} student building a portfolio with st. Gigs across ${mappedSkills
            .map((s) => s.name)
            .slice(0, 3)
            .join(', ')}.`);

    const result = registerStudent(
      {
        fullName,
        firstName,
        lastName,
        email: draft.email.trim(),
        phoneCountryCode: draft.phoneCountryCode,
        phoneNumber: draft.phoneNumber.trim(),
        dateOfBirth: draft.dateOfBirth,
        gender: draft.gender || undefined,
        college: draft.college.trim(),
        degree: finalDegree,
        academicYear: draft.yearOfStudy || '1st Year',
        department: draft.department.trim() || undefined,
        location: draft.preferredWorkMode === 'Remote' ? 'Remote' : draft.college.trim(),
        bio: bioSnippet,
        noProfessionalExperience: !hasAnyProjects,
        skills: mappedSkills,
        preferredCategories: categories,
        weeklyAvailableHours: 0,
        preferredWorkMode: draft.preferredWorkMode,
        earningTarget: 0,
        minAcceptablePay: 0,
      },
      initialProofs
    );

    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }

    setConfirmation({
      fullName,
      college: draft.college.trim(),
      skillNames: mappedSkills.map((s) => s.name),
      workMode: draft.preferredWorkMode,
      isUpdate: result.isUpdate,
    });
    scrollCardTop();
  };

  if (confirmation) {
    return (
      <div
        ref={containerRef}
        className="w-full max-w-2xl mx-auto rounded-3xl bg-[#111111] border border-[#D71920]/60 p-8 sm:p-12 text-center shadow-2xl"
      >
        <div className="w-16 h-16 rounded-2xl bg-[#D71920] text-white flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#D71920]/30">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF3038] mb-2">
          {confirmation.isUpdate ? 'PROFILE UPDATED' : 'REGISTRATION COMPLETE'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
          WELCOME, {confirmation.fullName.split(' ')[0].toUpperCase()}.
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#A3A3A3] max-w-md mx-auto leading-relaxed">
          Your st. Gigs student profile has been saved for{' '}
          <span className="text-white font-medium">{confirmation.college}</span>. Taking you to
          your Student Dashboard now.
        </p>

        <div className="mt-7 p-4 rounded-2xl bg-[#0A0A0A] border border-white/10 text-left space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#888888]">Skills added</span>
            <span className="text-white font-medium text-right">
              {confirmation.skillNames.join(', ')}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/10">
            <span className="text-[#888888]">Preferred work mode</span>
            <span className="text-[#FF3038] font-semibold">{confirmation.workMode}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSuccessRedirect}
          className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-bold transition-colors cursor-pointer"
        >
          Go to Student Dashboard
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full max-w-3xl mx-auto">
      {/* Two-Step Progress Indicator */}
      <div className="mb-8 rounded-2xl bg-[#111111] border border-white/10 p-4 sm:p-5">
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              if (draft.step === 2) handleBack();
            }}
            className="flex items-center gap-2.5 sm:gap-3 text-left shrink-0 cursor-pointer group"
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                draft.step === 1
                  ? 'bg-[#D71920] text-white shadow-md shadow-[#D71920]/30'
                  : 'bg-[#D71920]/20 text-[#FF3038] border border-[#D71920]/60'
              }`}
            >
              {draft.step === 2 ? <Check className="w-4 h-4" /> : '01'}
            </span>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#888888]">
                Step 01
              </div>
              <div
                className={`text-xs sm:text-sm font-bold uppercase tracking-wide whitespace-nowrap ${
                  draft.step === 1 ? 'text-white' : 'text-[#A3A3A3] group-hover:text-white'
                }`}
              >
                Personal Details
              </div>
            </div>
          </button>

          <div className="flex-1 h-[2px] bg-white/10 rounded-full overflow-hidden min-w-[24px]">
            <div
              className="h-full bg-[#D71920] transition-all duration-500 ease-out"
              style={{ width: draft.step === 2 ? '100%' : '20%' }}
            />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 text-left shrink-0">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                draft.step === 2
                  ? 'bg-[#D71920] text-white shadow-md shadow-[#D71920]/30'
                  : 'bg-[#1B1B1B] text-[#737373] border border-white/10'
              }`}
            >
              02
            </span>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#888888]">
                Step 02
              </div>
              <div
                className={`text-xs sm:text-sm font-bold uppercase tracking-wide whitespace-nowrap ${
                  draft.step === 2 ? 'text-white' : 'text-[#737373]'
                }`}
              >
                Skills &amp; Experience
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Registration Card */}
      <form
        onSubmit={handleCompleteRegistration}
        noValidate
        className="rounded-3xl bg-[#111111] border border-white/12 p-6 sm:p-9 lg:p-10 shadow-2xl"
      >
        {draft.step === 1 ? (
          <div key="step-1" className="space-y-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF3038] mb-2">
                STEP 01 — PERSONAL INFORMATION
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-[1.04]">
                LET&apos;S GET TO KNOW YOU.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#A3A3A3] max-w-xl leading-relaxed">
                Start your journey with st. Gigs. Tell us a little about yourself to create your
                student profile.
              </p>
            </div>

            {/* Personal Details */}
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
                <User className="w-4 h-4 text-[#FF3038]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Personal Details
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    First Name <span className="text-[#FF3038]">*</span>
                  </label>
                  <input
                    type="text"
                    value={draft.firstName}
                    onChange={(e) => updateDraft('firstName', e.target.value)}
                    placeholder="Enter your first name"
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#666666] focus:outline-none transition-colors ${
                      step1Errors.firstName
                        ? 'border-[#FF3038] ring-1 ring-[#FF3038]/40'
                        : 'border-white/15 focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25'
                    }`}
                  />
                  {step1Errors.firstName && (
                    <p className="mt-1.5 text-xs text-[#FF3038]">{step1Errors.firstName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    Last Name <span className="text-[#FF3038]">*</span>
                  </label>
                  <input
                    type="text"
                    value={draft.lastName}
                    onChange={(e) => updateDraft('lastName', e.target.value)}
                    placeholder="Enter your last name"
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#666666] focus:outline-none transition-colors ${
                      step1Errors.lastName
                        ? 'border-[#FF3038] ring-1 ring-[#FF3038]/40'
                        : 'border-white/15 focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25'
                    }`}
                  />
                  {step1Errors.lastName && (
                    <p className="mt-1.5 text-xs text-[#FF3038]">{step1Errors.lastName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    Email Address <span className="text-[#FF3038]">*</span>
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    value={draft.email}
                    onChange={(e) => updateDraft('email', e.target.value)}
                    placeholder="you@college.edu"
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#666666] focus:outline-none transition-colors ${
                      step1Errors.email
                        ? 'border-[#FF3038] ring-1 ring-[#FF3038]/40'
                        : 'border-white/15 focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25'
                    }`}
                  />
                  {step1Errors.email && (
                    <p className="mt-1.5 text-xs text-[#FF3038]">{step1Errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    Phone Number <span className="text-[#FF3038]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Country code"
                      value={draft.phoneCountryCode}
                      onChange={(e) => updateDraft('phoneCountryCode', e.target.value)}
                      className="w-28 shrink-0 px-2.5 py-3 text-sm rounded-xl bg-[#0B0B0B] border border-white/15 text-white focus:outline-none focus:border-[#D71920]"
                    >
                      {COUNTRY_CODES.map((cc) => (
                        <option key={cc.code} value={cc.code}>
                          {cc.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={draft.phoneNumber}
                      onChange={(e) => updateDraft('phoneNumber', e.target.value)}
                      placeholder="98765 43210"
                      className={`flex-1 min-w-0 px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#666666] focus:outline-none transition-colors ${
                        step1Errors.phoneNumber
                          ? 'border-[#FF3038] ring-1 ring-[#FF3038]/40'
                          : 'border-white/15 focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25'
                      }`}
                    />
                  </div>
                  {step1Errors.phoneNumber && (
                    <p className="mt-1.5 text-xs text-[#FF3038]">{step1Errors.phoneNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    Date of Birth <span className="text-[#FF3038]">*</span>
                  </label>
                  <input
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={draft.dateOfBirth}
                    onChange={(e) => updateDraft('dateOfBirth', e.target.value)}
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border text-white focus:outline-none transition-colors [color-scheme:dark] ${
                      step1Errors.dateOfBirth
                        ? 'border-[#FF3038] ring-1 ring-[#FF3038]/40'
                        : 'border-white/15 focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25'
                    }`}
                  />
                  {step1Errors.dateOfBirth && (
                    <p className="mt-1.5 text-xs text-[#FF3038]">{step1Errors.dateOfBirth}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    Gender
                  </label>
                  <select
                    value={draft.gender}
                    onChange={(e) => updateDraft('gender', e.target.value as StudentGender | '')}
                    className="w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border border-white/15 text-white focus:outline-none focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25"
                  >
                    <option value="">Select gender</option>
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Educational Details */}
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
                <GraduationCap className="w-4 h-4 text-[#FF3038]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Educational Details
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    College / University Name <span className="text-[#FF3038]">*</span>
                  </label>
                  <input
                    type="text"
                    list="st-gigs-colleges"
                    value={draft.college}
                    onChange={(e) => updateDraft('college', e.target.value)}
                    placeholder="Search or enter your college / university name"
                    className={`w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#666666] focus:outline-none transition-colors ${
                      step1Errors.college
                        ? 'border-[#FF3038] ring-1 ring-[#FF3038]/40'
                        : 'border-white/15 focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25'
                    }`}
                  />
                  <datalist id="st-gigs-colleges">
                    {COLLEGE_SUGGESTIONS.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  {step1Errors.college && (
                    <p className="mt-1.5 text-xs text-[#FF3038]">{step1Errors.college}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    Course / Degree
                  </label>
                  <select
                    value={draft.degree}
                    onChange={(e) => updateDraft('degree', e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border border-white/15 text-white focus:outline-none focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25"
                  >
                    {DEGREE_OPTIONS.map((deg) => (
                      <option key={deg} value={deg}>
                        {deg}
                      </option>
                    ))}
                  </select>
                  {draft.degree === 'Other' && (
                    <div className="mt-2.5">
                      <input
                        type="text"
                        value={draft.customDegree}
                        onChange={(e) => updateDraft('customDegree', e.target.value)}
                        placeholder="Specify your course or degree"
                        className={`w-full px-4 py-2.5 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#666666] focus:outline-none ${
                          step1Errors.customDegree
                            ? 'border-[#FF3038]'
                            : 'border-white/15 focus:border-[#D71920]'
                        }`}
                      />
                      {step1Errors.customDegree && (
                        <p className="mt-1 text-xs text-[#FF3038]">{step1Errors.customDegree}</p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                    Department / Specialisation
                  </label>
                  <input
                    type="text"
                    value={draft.department}
                    onChange={(e) => updateDraft('department', e.target.value)}
                    placeholder="e.g., Computer Science, Business Administration"
                    className="w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border border-white/15 text-white placeholder:text-[#666666] focus:outline-none focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#D4D4D4] mb-2">
                    Current Year of Study
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                    {YEAR_OPTIONS.map((yr) => {
                      const active = draft.yearOfStudy === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => updateDraft('yearOfStudy', yr)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#D71920] border-[#FF3038] text-white shadow-md shadow-[#D71920]/25'
                              : 'bg-[#0B0B0B] border-white/12 text-[#A3A3A3] hover:text-white hover:border-white/30'
                          }`}
                        >
                          {yr}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 01 Footer */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#737373]">
                Fields marked with <span className="text-[#FF3038]">*</span> are required.
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-bold tracking-wide transition-all cursor-pointer shadow-lg shadow-[#D71920]/25"
              >
                NEXT
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div key="step-2" className="space-y-9">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF3038] mb-2">
                STEP 02 — SKILLS AND EXPERIENCE
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-[1.04]">
                SHOW US WHAT YOU CAN DO.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#A3A3A3] max-w-2xl leading-relaxed">
                You don&apos;t need a professional background to get started. Tell us about your
                skills, experience and the kind of work you enjoy.
              </p>
            </div>

            {step2Errors.general && (
              <div className="p-3.5 rounded-xl bg-[#D71920]/15 border border-[#FF3038]/50 text-sm text-[#FF3038]">
                {step2Errors.general}
              </div>
            )}

            {/* A. SKILL DETAILS */}
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#FF3038]" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Skill Details
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-[#888888]">
                  {draft.skills.length} {draft.skills.length === 1 ? 'SKILL' : 'SKILLS'}
                </span>
              </div>

              <div className="space-y-5">
                {draft.skills.map((skill, idx) => (
                  <div
                    key={skill.id}
                    className="rounded-2xl bg-[#161616] border border-white/12 p-5 sm:p-6 space-y-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF3038]">
                        Skill {String(idx + 1).padStart(2, '0')}
                      </span>
                      {draft.skills.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSkillCard(skill.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3A3A3] hover:text-[#FF3038] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Skill
                        </button>
                      )}
                    </div>

                    {/* 1. Skill Name */}
                    <div>
                      <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                        Skill Name <span className="text-[#FF3038]">*</span>
                      </label>
                      <SearchableSkillDropdown
                        value={skill.selectedOption}
                        error={step2Errors[`skill-${skill.id}-name`]}
                        onSelect={(option) => {
                          updateSkill(skill.id, (sk) => ({
                            ...sk,
                            selectedOption: option,
                            customName: option === 'Other' ? sk.customName : '',
                          }));
                          setStep2Errors((prev) => {
                            const next = { ...prev };
                            delete next[`skill-${skill.id}-name`];
                            delete next[`skill-${skill.id}-custom`];
                            return next;
                          });
                        }}
                      />
                      {step2Errors[`skill-${skill.id}-name`] && (
                        <p className="mt-1.5 text-xs text-[#FF3038]">
                          {step2Errors[`skill-${skill.id}-name`]}
                        </p>
                      )}

                      {skill.selectedOption === 'Other' && (
                        <div className="mt-3">
                          <input
                            type="text"
                            value={skill.customName}
                            onChange={(e) => {
                              updateSkill(skill.id, (sk) => ({
                                ...sk,
                                customName: e.target.value,
                              }));
                              setStep2Errors((prev) => {
                                const next = { ...prev };
                                delete next[`skill-${skill.id}-custom`];
                                return next;
                              });
                            }}
                            placeholder="Enter your custom skill name"
                            className={`w-full px-4 py-2.5 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#666666] focus:outline-none ${
                              step2Errors[`skill-${skill.id}-custom`]
                                ? 'border-[#FF3038]'
                                : 'border-white/15 focus:border-[#D71920]'
                            }`}
                          />
                          {step2Errors[`skill-${skill.id}-custom`] && (
                            <p className="mt-1 text-xs text-[#FF3038]">
                              {step2Errors[`skill-${skill.id}-custom`]}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 2. Experience Level */}
                    <div>
                      <label className="block text-xs font-semibold text-[#D4D4D4] mb-2">
                        Experience Level <span className="text-[#FF3038]">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {EXPERIENCE_LEVELS.map((opt) => {
                          const active = skill.level === opt.level;
                          return (
                            <button
                              key={opt.level}
                              type="button"
                              onClick={() =>
                                updateSkill(skill.id, (sk) => ({ ...sk, level: opt.level }))
                              }
                              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#D71920]/15 border-[#D71920] shadow-sm shadow-[#D71920]/20'
                                  : 'bg-[#0B0B0B] border-white/12 hover:border-white/30'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-white">{opt.level}</span>
                                <span
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                    active
                                      ? 'bg-[#D71920] border-[#FF3038] text-white'
                                      : 'border-white/25'
                                  }`}
                                >
                                  {active && <Check className="w-2.5 h-2.5" />}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#A3A3A3] leading-snug">
                                {opt.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3. Experience Description */}
                    <div>
                      <label className="block text-xs font-semibold text-[#D4D4D4] mb-1.5">
                        Experience Description
                      </label>
                      <textarea
                        rows={3}
                        value={skill.description}
                        onChange={(e) =>
                          updateSkill(skill.id, (sk) => ({ ...sk, description: e.target.value }))
                        }
                        placeholder="Describe how you learned this skill, what you can do and what type of work you are comfortable handling..."
                        className="w-full px-4 py-3 text-sm rounded-xl bg-[#0B0B0B] border border-white/15 text-white placeholder:text-[#666666] focus:outline-none focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/25 resize-y"
                      />
                    </div>

                    {/* 4. Previous Projects */}
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#D4D4D4] inline-flex items-center gap-2">
                          <FolderGit2 className="w-4 h-4 text-[#FF3038]" />
                          Have you worked on any projects using this skill?
                        </span>
                        <div className="inline-flex p-1 rounded-xl bg-[#0B0B0B] border border-white/12 self-start sm:self-auto">
                          <button
                            type="button"
                            onClick={() =>
                              updateSkill(skill.id, (sk) => ({
                                ...sk,
                                hasProjects: 'yes',
                                projects:
                                  sk.projects.length > 0 ? sk.projects : [makeEmptyProject()],
                              }))
                            }
                            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                              skill.hasProjects === 'yes'
                                ? 'bg-[#D71920] text-white'
                                : 'text-[#A3A3A3] hover:text-white'
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSkill(skill.id, (sk) => ({
                                ...sk,
                                hasProjects: 'no',
                              }))
                            }
                            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                              skill.hasProjects === 'no'
                                ? 'bg-white text-[#0A0A0A]'
                                : 'text-[#A3A3A3] hover:text-white'
                            }`}
                          >
                            No
                          </button>
                        </div>
                      </div>

                      {skill.hasProjects === 'no' && (
                        <div className="p-3.5 rounded-xl bg-[#0B0B0B] border border-[#D71920]/35 text-xs text-[#E5E5E5] leading-relaxed">
                          That&apos;s completely fine! You can start building your portfolio with
                          st. Gigs.
                        </div>
                      )}

                      {skill.hasProjects === 'yes' && (
                        <div className="space-y-3">
                          {skill.projects.map((proj, pIdx) => (
                            <div
                              key={proj.id}
                              className="rounded-xl bg-[#0D0D0D] border border-white/10 p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A3A3A3]">
                                  Project {String(pIdx + 1).padStart(2, '0')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeProjectFromSkill(skill.id, proj.id)}
                                  className="text-xs text-[#888888] hover:text-[#FF3038] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Remove Project
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <input
                                    type="text"
                                    value={proj.name}
                                    onChange={(e) => {
                                      updateSkill(skill.id, (sk) => ({
                                        ...sk,
                                        projects: sk.projects.map((item) =>
                                          item.id === proj.id
                                            ? { ...item, name: e.target.value }
                                            : item
                                        ),
                                      }));
                                      setStep2Errors((prev) => {
                                        const next = { ...prev };
                                        delete next[`proj-${proj.id}-name`];
                                        return next;
                                      });
                                    }}
                                    placeholder="Project Name *"
                                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#161616] border text-white placeholder:text-[#666666] focus:outline-none ${
                                      step2Errors[`proj-${proj.id}-name`]
                                        ? 'border-[#FF3038]'
                                        : 'border-white/12 focus:border-[#D71920]'
                                    }`}
                                  />
                                  {step2Errors[`proj-${proj.id}-name`] && (
                                    <p className="mt-1 text-xs text-[#FF3038]">
                                      {step2Errors[`proj-${proj.id}-name`]}
                                    </p>
                                  )}
                                </div>

                                <input
                                  type="text"
                                  value={proj.role}
                                  onChange={(e) =>
                                    updateSkill(skill.id, (sk) => ({
                                      ...sk,
                                      projects: sk.projects.map((item) =>
                                        item.id === proj.id
                                          ? { ...item, role: e.target.value }
                                          : item
                                      ),
                                    }))
                                  }
                                  placeholder="Your Role"
                                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#161616] border border-white/12 text-white placeholder:text-[#666666] focus:outline-none focus:border-[#D71920]"
                                />
                              </div>

                              <textarea
                                rows={2}
                                value={proj.description}
                                onChange={(e) =>
                                  updateSkill(skill.id, (sk) => ({
                                    ...sk,
                                    projects: sk.projects.map((item) =>
                                      item.id === proj.id
                                        ? { ...item, description: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                placeholder="Project Description"
                                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#161616] border border-white/12 text-white placeholder:text-[#666666] focus:outline-none focus:border-[#D71920]"
                              />

                              <div>
                                <input
                                  type="url"
                                  value={proj.link}
                                  onChange={(e) => {
                                    updateSkill(skill.id, (sk) => ({
                                      ...sk,
                                      projects: sk.projects.map((item) =>
                                        item.id === proj.id
                                          ? { ...item, link: e.target.value }
                                          : item
                                      ),
                                    }));
                                    setStep2Errors((prev) => {
                                      const next = { ...prev };
                                      delete next[`proj-${proj.id}-link`];
                                      return next;
                                    });
                                  }}
                                  placeholder="Project Link (optional)"
                                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#161616] border text-white placeholder:text-[#666666] focus:outline-none ${
                                    step2Errors[`proj-${proj.id}-link`]
                                      ? 'border-[#FF3038]'
                                      : 'border-white/12 focus:border-[#D71920]'
                                  }`}
                                />
                                {step2Errors[`proj-${proj.id}-link`] && (
                                  <p className="mt-1 text-xs text-[#FF3038]">
                                    {step2Errors[`proj-${proj.id}-link`]}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}

                          <button
                            type="button"
                            onClick={() => addProjectToSkill(skill.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/20 hover:border-[#D71920] text-xs font-semibold text-white transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#FF3038]" />
                            Add Project
                          </button>
                        </div>
                      )}
                    </div>

                    {/* 5. Skill Proof / Portfolio (Optional) */}
                    <div className="pt-2 border-t border-white/8">
                      <button
                        type="button"
                        onClick={() =>
                          updateSkill(skill.id, (sk) => ({ ...sk, showLinks: !sk.showLinks }))
                        }
                        className="w-full flex items-center justify-between gap-2 text-left py-1.5 cursor-pointer group"
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4D4D4] group-hover:text-white">
                          <Link2 className="w-4 h-4 text-[#FF3038]" />
                          Skill Proof / Portfolio
                          <span className="font-normal text-[#737373]">(optional — skip if none)</span>
                        </span>
                        {skill.showLinks ? (
                          <ChevronUp className="w-4 h-4 text-[#888888]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#888888]" />
                        )}
                      </button>

                      {skill.showLinks && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(
                            [
                              ['portfolioUrl', 'Portfolio URL'],
                              ['githubUrl', 'GitHub URL'],
                              ['behanceUrl', 'Behance URL'],
                              ['dribbbleUrl', 'Dribbble URL'],
                              ['driveUrl', 'Google Drive project link'],
                              ['otherUrl', 'Other relevant project link'],
                            ] as const
                          ).map(([key, label]) => (
                            <div key={key}>
                              <label className="block text-[11px] font-medium text-[#A3A3A3] mb-1">
                                {label}
                              </label>
                              <input
                                type="url"
                                value={skill.portfolioLinks[key]}
                                onChange={(e) => {
                                  updateSkill(skill.id, (sk) => ({
                                    ...sk,
                                    portfolioLinks: {
                                      ...sk.portfolioLinks,
                                      [key]: e.target.value,
                                    },
                                  }));
                                  setStep2Errors((prev) => {
                                    const next = { ...prev };
                                    delete next[`skill-${skill.id}-${key}`];
                                    return next;
                                  });
                                }}
                                placeholder="https://..."
                                className={`w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0B0B0B] border text-white placeholder:text-[#555555] focus:outline-none ${
                                  step2Errors[`skill-${skill.id}-${key}`]
                                    ? 'border-[#FF3038]'
                                    : 'border-white/12 focus:border-[#D71920]'
                                }`}
                              />
                              {step2Errors[`skill-${skill.id}-${key}`] && (
                                <p className="mt-1 text-xs text-[#FF3038]">
                                  {step2Errors[`skill-${skill.id}-${key}`]}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addSkillCard}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-dashed border-[#D71920]/70 bg-[#D71920]/10 hover:bg-[#D71920]/20 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#FF3038]" />
                Add Skill
              </button>
            </div>

            {/* B. PREFERRED WORK MODE */}
            <div className="space-y-5 pt-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF3038] mb-1.5">
                  WORK ENVIRONMENT
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
                  HOW DO YOU PREFER TO WORK?
                </h3>
                <p className="mt-2 text-sm text-[#A3A3A3]">
                  Choose the working environment that suits you best.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {WORK_MODE_OPTIONS.map((opt) => {
                  const active = draft.preferredWorkMode === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      onClick={() => updateDraft('preferredWorkMode', opt.mode)}
                      className={`p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        active
                          ? 'bg-[#D71920]/16 border-[#D71920] ring-1 ring-[#FF3038]/50 shadow-lg shadow-[#D71920]/15'
                          : 'bg-[#0B0B0B] border-white/12 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-11 h-11 rounded-xl flex items-center justify-center gap-1 ${
                            active
                              ? 'bg-[#D71920] text-white'
                              : 'bg-[#191919] text-[#CCCCCC]'
                          }`}
                        >
                          {opt.mode === 'Remote' && <Laptop className="w-5 h-5" />}
                          {opt.mode === 'On-site' && <Building2 className="w-5 h-5" />}
                          {opt.mode === 'Hybrid' && (
                            <>
                              <Laptop className="w-4 h-4" />
                              <Building2 className="w-4 h-4" />
                            </>
                          )}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            active
                              ? 'bg-[#D71920] border-[#FF3038] text-white'
                              : 'border-white/25'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                        </span>
                      </div>

                      <div>
                        <div className="text-base font-bold text-white">{opt.title}</div>
                        <p className="text-xs text-[#E5E5E5] mt-1 font-medium">{opt.subtitle}</p>
                        <p className="text-xs text-[#888888] mt-1 leading-relaxed">{opt.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 02 Navigation Footer */}
            <div className="pt-6 border-t border-white/10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/20 hover:border-white/45 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                BACK
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-bold tracking-wide transition-all cursor-pointer shadow-lg shadow-[#D71920]/30"
              >
                COMPLETE REGISTRATION
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
