import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Download,
  Film,
  GraduationCap,
  Layers,
  Megaphone,
  Menu,
  Palette,
  Pause,
  PenLine,
  Play,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  CINEMATIC_SKILLS,
  FLOATING_SKILL_CHIPS,
  JOURNEY_STAGES,
  SKILLS_STEPS,
  type SkillSlug,
} from '../cinematic/data';
import { GigPassEngine } from '../cinematic/GigPassEngine';
import { IntroOverlay } from '../components/cinematic/IntroOverlay';
import { SwapHeadline } from '../components/cinematic/SwapHeadline';
import { GigPassFallbackCard } from '../components/cinematic/GigPassFallbackCard';
import { CinematicEarningSim } from '../components/cinematic/CinematicEarningSim';
import { SmartMatchSection } from '../components/cinematic/SmartMatchSection';
import { TrustSection } from '../components/cinematic/TrustSection';

const NAV_ITEMS = [
  { id: 'discover', label: 'Discover' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'How it works' },
  { id: 'earnings', label: 'Earnings' },
  { id: 'smartmatch', label: 'SmartMatch' },
] as const;

type NavSectionId = (typeof NAV_ITEMS)[number]['id'];

const SKILL_ICON_MAP: Record<SkillSlug, React.FC<{ className?: string }>> = {
  'video-editing': Film,
  'project-building': Layers,
  'online-tutoring': BookOpen,
  'graphic-designing': Palette,
  'web-development': Code2,
  'ui-ux-designing': Sparkles,
  'content-writing': PenLine,
  photography: Camera,
  'digital-marketing': Megaphone,
  'data-analysis': BarChart3,
  'social-media-management': Share2,
  'market-research': Search,
};

const SKILLS_STEP_ICONS = [Sparkles, ShieldCheck, Target, Users];
const JOURNEY_ICONS = [Compass, ShieldCheck, Briefcase, Users, Wallet];

export const CinematicLanding: React.FC = () => {
  const navigate = useNavigate();

  const [reducedMotion, setReducedMotion] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [webglOk, setWebglOk] = useState(true);

  // Nav UI states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const loginRef = useRef<HTMLDivElement | null>(null);

  // 12-skill hero carousel state
  const [activeSkillIdx, setActiveSkillIdx] = useState(0);
  const [prevSkillIdx, setPrevSkillIdx] = useState(0);
  const [revealProgress, setRevealProgress] = useState(1);
  const [autoplay, setAutoplay] = useState(true);
  const heroPosRef = useRef(0);
  const heroTargetPosRef = useRef(0);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startPos: number;
    lastX: number;
    lastT: number;
    moved: boolean;
  }>({ active: false, startX: 0, startPos: 0, lastX: 0, lastT: 0, moved: false });

  // Section scroll states
  const [activeNav, setActiveNav] = useState<NavSectionId>('discover');
  const [skillsStep, setSkillsStep] = useState(0);
  const [journeyStage, setJourneyStage] = useState(0);
  const [manualSkillsFlip, setManualSkillsFlip] = useState(false);
  const [showInfoToast, setShowInfoToast] = useState<string | null>(null);

  // Refs for WebGL canvas & anchors
  const glHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GigPassEngine | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroAnchorRef = useRef<HTMLDivElement | null>(null);
  const skillsTrackRef = useRef<HTMLElement | null>(null);
  const skillsAnchorRef = useRef<HTMLDivElement | null>(null);
  const journeySectionRef = useRef<HTMLElement | null>(null);
  const journeyAnchorRef = useRef<HTMLDivElement | null>(null);
  const earningsAnchorRef = useRef<HTMLDivElement | null>(null);
  const finalSectionRef = useRef<HTMLElement | null>(null);
  const finalAnchorRef = useRef<HTMLDivElement | null>(null);

  const stateMirror = useRef({
    introVisible: true,
    activeSkillIdx: 0,
    skillsStep: 0,
    journeyStage: 0,
    manualSkillsFlip: false,
    reducedMotion: false,
  });

  useEffect(() => {
    stateMirror.current = {
      introVisible,
      activeSkillIdx,
      skillsStep,
      journeyStage,
      manualSkillsFlip,
      reducedMotion,
    };
  }, [introVisible, activeSkillIdx, skillsStep, journeyStage, manualSkillsFlip, reducedMotion]);

  // Close login dropdown on outside click
  useEffect(() => {
    if (!loginMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (loginRef.current && !loginRef.current.contains(e.target as Node)) {
        setLoginMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [loginMenuOpen]);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setAutoplay(false);
        setIntroVisible(false);
      }
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // Initialize Three.js GigPassEngine
  useEffect(() => {
    const host = glHostRef.current;
    if (!host) return;
    try {
      const engine = new GigPassEngine(host);
      engineRef.current = engine;
      setWebglOk(true);
      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch {
      setWebglOk(false);
      return undefined;
    }
  }, []);

  // Smoothly switch active skill across all 12 items with feathered red/black radial reveal
  const goToSkill = useCallback(
    (nextIdx: number, snapPos = true) => {
      const count = CINEMATIC_SKILLS.length;
      const normalized = ((nextIdx % count) + count) % count;
      setActiveSkillIdx((current) => {
        if (current === normalized) return current;
        setPrevSkillIdx(current);
        return normalized;
      });

      if (snapPos) {
        const cur = heroTargetPosRef.current;
        const mod = ((cur % count) + count) % count;
        let diff = normalized - mod;
        if (diff > count / 2) diff -= count;
        if (diff < -count / 2) diff += count;
        heroTargetPosRef.current = cur + diff;
      }

      engineRef.current?.triggerBurst();
      if (reducedMotion) {
        setRevealProgress(1);
        return;
      }
      setRevealProgress(0);
    },
    [reducedMotion]
  );

  useEffect(() => {
    if (revealProgress >= 1 || reducedMotion) return;
    const start = performance.now();
    const duration = 700;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setRevealProgress(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [activeSkillIdx, reducedMotion, revealProgress === 0]);

  // Hero autoplay through all 12 skills
  useEffect(() => {
    if (!autoplay || introVisible || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (document.hidden || dragRef.current.active) return;
      if (window.scrollY > window.innerHeight * 0.6) return;
      goToSkill(stateMirror.current.activeSkillIdx + 1);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoplay, introVisible, reducedMotion, goToSkill]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (introVisible) {
        if (e.key === 'Escape') setIntroVisible(false);
        return;
      }
      if (window.scrollY > window.innerHeight * 0.7) return;
      if (e.key === 'ArrowRight') {
        setAutoplay(false);
        goToSkill(stateMirror.current.activeSkillIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        setAutoplay(false);
        goToSkill(stateMirror.current.activeSkillIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introVisible, goToSkill]);

  // Pointer + scroll anchor coordinator
  useEffect(() => {
    let raf = 0;
    let pointerX = 0;
    let pointerY = 0;
    let lastSkillStep = -1;
    let lastNavId: NavSectionId = 'discover';

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      const hit = engineRef.current?.pickSkillAt(e.clientX, e.clientY) ?? -1;
      engineRef.current?.updateState({ hoveredCard: hit });
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const toAnchor = (el: HTMLElement | null) => {
      if (!el) return { x: 0.5, y: 0.5, h: 0.45, visible: false };
      const r = el.getBoundingClientRect();
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const vis = r.bottom > -40 && r.top < vh + 40 && r.width > 10 && r.height > 10;
      return {
        x: (r.left + r.width / 2) / vw,
        y: (r.top + r.height / 2) / vh,
        h: Math.min(0.54, Math.max(0.24, (r.height * 0.88) / vh)),
        visible: vis,
      };
    };

    const loop = () => {
      const eng = engineRef.current;
      const vh = Math.max(1, window.innerHeight);
      const sy = window.scrollY;
      const sm = stateMirror.current;

      heroPosRef.current += (heroTargetPosRef.current - heroPosRef.current) * 0.14;

      if (eng) {
        const heroRect = heroSectionRef.current?.getBoundingClientRect();
        const skillsRect = skillsTrackRef.current?.getBoundingClientRect();
        const journeyRect = journeySectionRef.current?.getBoundingClientRect();
        const earningsRect = document.getElementById('earnings')?.getBoundingClientRect();
        const smartRect = document.getElementById('smartmatch')?.getBoundingClientRect();
        const trustRect = document.getElementById('trust')?.getBoundingClientRect();
        const finalRect = finalSectionRef.current?.getBoundingClientRect();

        const heroVis = heroRect ? Math.max(0, Math.min(1, heroRect.bottom / (vh * 0.85))) : 0;

        if (skillsRect && skillsRect.height > vh * 1.3) {
          const span = skillsRect.height - vh;
          const p = Math.max(0, Math.min(1, -skillsRect.top / span));
          if (skillsRect.top <= vh * 0.2 && skillsRect.bottom >= vh * 0.65) {
            const step = Math.min(3, Math.floor(p * 4));
            if (step !== lastSkillStep) {
              lastSkillStep = step;
              setSkillsStep(step);
              setManualSkillsFlip(false);
            }
          }
        }

        let mode: Parameters<GigPassEngine['updateState']>[0]['sectionMode'] = 'hero';
        let nextNav: NavSectionId = 'discover';
        let anchor = toAnchor(heroAnchorRef.current);
        let faceMode: 'skill' | 'earnings' | 'brand' = 'skill';
        let targetFlipY = 0;

        if (sm.introVisible) {
          mode = 'intro';
          nextNav = 'discover';
          anchor = { x: 0.5, y: 0.45, h: 0.46, visible: true };
        } else if (finalRect && finalRect.top < vh * 0.62) {
          mode = 'final';
          nextNav = 'smartmatch';
          anchor = toAnchor(finalAnchorRef.current);
          faceMode = 'brand';
          targetFlipY = 0;
        } else if (trustRect && trustRect.top < vh * 0.45 && trustRect.bottom > vh * 0.25) {
          mode = 'trust';
          nextNav = 'smartmatch';
          anchor = { x: 0.5, y: 0.5, h: 0.34, visible: true };
          faceMode = 'skill';
          targetFlipY = Math.PI;
        } else if (smartRect && smartRect.top < vh * 0.45 && smartRect.bottom > vh * 0.25) {
          mode = 'smartmatch';
          nextNav = 'smartmatch';
          anchor = { x: 0.85, y: 0.48, h: 0.28, visible: false };
          faceMode = 'skill';
          targetFlipY = Math.PI;
        } else if (earningsRect && earningsRect.top < vh * 0.52 && earningsRect.bottom > vh * 0.25) {
          mode = 'earnings';
          nextNav = 'earnings';
          anchor = toAnchor(earningsAnchorRef.current);
          faceMode = 'earnings';
          targetFlipY = 0;
        } else if (journeyRect && journeyRect.top < vh * 0.55 && journeyRect.bottom > vh * 0.25) {
          mode = 'journey';
          nextNav = 'journey';
          anchor = toAnchor(journeyAnchorRef.current);
          faceMode = sm.journeyStage === 4 ? 'earnings' : 'skill';
          targetFlipY =
            sm.journeyStage === 1 ? Math.PI : JOURNEY_STAGES[sm.journeyStage]?.cardYaw ?? 0;
        } else if (skillsRect && skillsRect.top < vh * 0.5 && skillsRect.bottom > vh * 0.22) {
          mode = 'skills';
          nextNav = 'skills';
          anchor = toAnchor(skillsAnchorRef.current);
          faceMode = 'skill';
          const baseFlip = (SKILLS_STEPS[sm.skillsStep]?.flipDeg ?? 0) * (Math.PI / 180);
          targetFlipY = baseFlip + (sm.manualSkillsFlip ? Math.PI : 0);
        } else {
          mode = 'hero';
          nextNav = 'discover';
          anchor = toAnchor(heroAnchorRef.current);
          faceMode = 'skill';
          targetFlipY = sy * 0.0004;
        }

        if (nextNav !== lastNavId) {
          lastNavId = nextNav;
          setActiveNav(nextNav);
        }

        eng.updateState({
          activeSkill: sm.activeSkillIdx,
          heroPos: heroPosRef.current,
          introActive: sm.introVisible,
          skillsStep: sm.skillsStep,
          journeyStage: sm.journeyStage,
          sectionMode: mode,
          faceMode,
          targetFlipY,
          heroVisibility: heroVis,
          travAnchor: anchor,
          reducedMotion: sm.reducedMotion,
          pointerX,
          pointerY,
        });
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleHeroPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startPos: heroTargetPosRef.current,
      lastX: e.clientX,
      lastT: performance.now(),
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    const stepPx = Math.max(130, window.innerWidth * 0.2);
    heroTargetPosRef.current = dragRef.current.startPos - dx / stepPx;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastT = performance.now();
  };

  const handleHeroPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;

    if (!wasMoved) {
      const picked = engineRef.current?.pickSkillAt(e.clientX, e.clientY) ?? -1;
      if (picked >= 0) {
        setAutoplay(false);
        goToSkill(picked);
      }
      return;
    }

    const snapped = Math.round(heroTargetPosRef.current);
    heroTargetPosRef.current = snapped;
    const count = CINEMATIC_SKILLS.length;
    const idx = ((snapped % count) + count) % count;
    setAutoplay(false);
    goToSkill(idx, false);
  };

  const activeSkill = CINEMATIC_SKILLS[activeSkillIdx] ?? CINEMATIC_SKILLS[0];
  const prevSkill = CINEMATIC_SKILLS[prevSkillIdx] ?? CINEMATIC_SKILLS[0];
  const ActiveSkillIcon = SKILL_ICON_MAP[activeSkill.id];
  const activeStep = SKILLS_STEPS[skillsStep] ?? SKILLS_STEPS[0];
  const activeJourney = JOURNEY_STAGES[journeyStage] ?? JOURNEY_STAGES[0];

  const handleIntroProgress = useCallback((p: number) => {
    engineRef.current?.updateState({ introProgress: p });
  }, []);

  const handleIntroDone = useCallback(() => {
    setIntroVisible(false);
    engineRef.current?.triggerBurst();
  }, []);

  const revealMask = useMemo(() => {
    const pct = Math.max(0, Math.min(145, revealProgress * 145));
    const inner = Math.max(0, pct - 30);
    return `radial-gradient(circle at 50% 48%, black ${inner}%, transparent ${pct}%)`;
  }, [revealProgress]);

  const jumpToSkillsStep = (stepIdx: number) => {
    setSkillsStep(stepIdx);
    setManualSkillsFlip(false);
    const track = skillsTrackRef.current;
    if (!track) return;
    const top = track.offsetTop;
    const span = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + span * (stepIdx / 4 + 0.08),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleDownloadClick = () => {
    setMobileMenuOpen(false);
    setShowInfoToast('Add st. Gigs to your home screen or bookmark it for instant workspace access.');
  };

  return (
    <div className="cine-root min-h-screen relative text-white">
      {/* Fixed transparent WebGL Canvas holding the single travelling black-glass / red-edge 3D Gig Pass */}
      {webglOk && (
        <div
          ref={glHostRef}
          className="fixed inset-0 z-[2] pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Cinematic Opening Intro */}
      <IntroOverlay
        visible={introVisible}
        reducedMotion={reducedMotion}
        onProgress={handleIntroProgress}
        onDone={handleIntroDone}
      />

      {/* ===== NAVIGATION BAR (TimBuckDo-inspired horizontal layout: Left logo / Center links / Right Download + Login ▼) ===== */}
      <header className="fixed top-0 left-0 right-0 z-40 cine-nav-surface">
        <div className="max-w-[1440px] mx-auto h-16 sm:h-[72px] px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          {/* Extreme Left: Logo */}
          <button
            type="button"
            onClick={() => scrollToSection('discover')}
            className="inline-flex items-center gap-2.5 cursor-pointer shrink-0 group"
          >
            <span className="w-8 h-8 rounded-lg bg-[#D71920] group-hover:bg-[#FF3038] transition-colors text-white font-bold text-sm flex items-center justify-center cine-display">
              st
            </span>
            <span className="cine-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              st. Gigs
            </span>
          </button>

          {/* Center: Horizontally arranged existing nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive ? 'text-white' : 'text-[#C2C2C2] hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[#D71920] transition-all duration-200 ${
                      isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Extreme Right: Rounded pill Download + Login dropdown */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadClick}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-white/25 bg-white/[0.04] hover:bg-white/[0.1] hover:border-white/50 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Download
            </button>

            <div className="relative" ref={loginRef}>
              <button
                type="button"
                onClick={() => setLoginMenuOpen((v) => !v)}
                aria-expanded={loginMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Login
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    loginMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {loginMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-[#141414] border border-white/15 shadow-2xl overflow-hidden py-2 z-50"
                >
                  <div className="px-4 pt-1 pb-1.5 cine-mono text-[10px] tracking-[0.16em] text-[#888888] uppercase">
                    Login
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setLoginMenuOpen(false);
                      navigate('/auth?role=student&mode=login');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium text-white hover:bg-[#D71920]/20 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <GraduationCap className="w-4 h-4 text-[#FF3038]" />
                    Student Login
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setLoginMenuOpen(false);
                      navigate('/auth?role=client&mode=login');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium text-white hover:bg-[#D71920]/20 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Briefcase className="w-4 h-4 text-[#FF3038]" />
                    Client Login
                  </button>
                  <div className="my-1.5 border-t border-white/10" />
                  <div className="px-4 pt-1 pb-1.5 cine-mono text-[10px] tracking-[0.16em] text-[#888888] uppercase">
                    Get Started
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setLoginMenuOpen(false);
                      navigate('/auth?role=student&mode=register');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium text-white hover:bg-[#D71920]/20 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span>Join as Student</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF3038]" />
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setLoginMenuOpen(false);
                      navigate('/auth?role=client&mode=register');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium text-white hover:bg-[#D71920]/20 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span>Hire Student Talent</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF3038]" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Slide-Down Drawer preserving all existing links */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0A0A0A]/98 border-t border-white/10 px-5 py-5 space-y-4">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#D71920]/20 text-white border border-[#D71920]/50'
                        : 'text-[#C2C2C2] hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleDownloadClick}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-white/25 text-white text-sm font-medium cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/auth?role=student&mode=login');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#D71920] text-white text-sm font-semibold cursor-pointer"
              >
                Student Login
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/auth?role=client&mode=login');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-white/25 text-white text-sm font-medium cursor-pointer"
              >
                Client Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/auth?role=student&mode=register');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#D71920]/60 bg-[#D71920]/10 text-white text-sm font-medium cursor-pointer"
              >
                Join as Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/auth?role=client&mode=register');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#D71920]/40 text-white text-sm font-medium cursor-pointer"
              >
                Hire Student Talent
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ===== SECTION 1: HERO — 12-SKILL 3D CAROUSEL (#discover) ===== */}
      <section
        id="discover"
        ref={heroSectionRef}
        onPointerDown={handleHeroPointerDown}
        onPointerMove={handleHeroPointerMove}
        onPointerUp={handleHeroPointerUp}
        onPointerCancel={handleHeroPointerUp}
        className="relative min-h-[100svh] flex flex-col justify-between pt-24 pb-8 sm:pb-10 px-5 sm:px-8 lg:px-12 overflow-hidden select-none touch-pan-y cursor-grab active:cursor-grabbing"
      >
        {/* Previous black/red background */}
        <div
          className="absolute inset-0 z-0"
          style={{
            background: `radial-gradient(ellipse 68% 58% at 50% 48%, ${prevSkill.bgGlow} 0%, ${prevSkill.bgDark} 62%, #0A0A0A 100%)`,
          }}
        />

        {/* Expanding circular radial reveal for active skill */}
        <div
          className="cine-reveal-layer z-0"
          style={{
            background: `radial-gradient(ellipse 70% 60% at 50% 48%, ${activeSkill.bgGlow} 0%, ${activeSkill.bgDark} 62%, #0A0A0A 100%)`,
            maskImage: revealMask,
            WebkitMaskImage: revealMask,
          }}
        />

        {/* Concentric subtle rings behind 3D cards */}
        <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center">
          <div className="w-[300px] h-[300px] sm:w-[470px] sm:h-[470px] rounded-full border border-white/10" />
          <div className="absolute w-[440px] h-[440px] sm:w-[680px] sm:h-[680px] rounded-full border border-dashed border-[#D71920]/25 cine-orbit-spin" />
        </div>

        {/* Giant outlined skill counter behind 3D Gig Pass */}
        <div
          className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-[1] cine-outline-num text-[170px] sm:text-[290px] lg:text-[400px] font-extrabold opacity-55 leading-none"
          aria-hidden="true"
        >
          {activeSkill.indexLabel}
        </div>

        {/* Top active skill indicator */}
        <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pt-2 pointer-events-none">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#171717]/85 border border-[#D71920]/45">
            <ActiveSkillIcon className="w-3.5 h-3.5 text-[#FF3038]" />
            <span className="cine-mono text-[11px] uppercase tracking-[0.18em] text-white">
              {activeSkill.indexLabel} / 12 — {activeSkill.name}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 cine-mono text-[11px] text-[#888888]">
            <span>Drag 3D carousel or use arrow keys</span>
          </div>
        </div>

        {/* Center anchor slot for the travelling 3D Gig Pass */}
        <div
          ref={heroAnchorRef}
          className="relative z-10 my-auto h-[40svh] sm:h-[46svh] w-full max-w-[340px] mx-auto flex items-center justify-center pointer-events-none"
        >
          {!webglOk && (
            <GigPassFallbackCard
              skill={activeSkill}
              faceMode="skill"
              flipped={false}
              className="w-[215px] h-[302px] sm:w-[245px] sm:h-[344px]"
            />
          )}
        </div>

        {/* Bottom headline + skill description + controls + 12-skill quick rail */}
        <div className="relative z-10 max-w-7xl w-full mx-auto space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 pointer-events-none">
              <div className="cine-mono text-[11px] uppercase tracking-[0.2em] text-[#FF3038] mb-2">
                <SwapHeadline
                  swapKey={`skill-meta-${activeSkill.id}`}
                  lines={[`${activeSkill.name} — ${activeSkill.visualSummary}`]}
                />
              </div>
              <h1 className="cine-display text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.96] tracking-tight text-white">
                YOUR SKILLS. <span className="text-[#FF3038]">YOUR NEXT OPPORTUNITY.</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#C2C2C2] max-w-xl leading-relaxed">
                Turn what you know into meaningful opportunities. Discover projects that match your abilities and show the world what you can do.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/discover')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xl"
              >
                Explore Skills
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="inline-flex items-center gap-1 p-1 rounded-full cine-glass-pill">
                <button
                  type="button"
                  onClick={() => {
                    setAutoplay(false);
                    goToSkill(activeSkillIdx - 1);
                  }}
                  aria-label="Previous skill"
                  className="p-2 rounded-full text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoplay((v) => !v)}
                  aria-label={autoplay ? 'Pause carousel autoplay' : 'Resume carousel autoplay'}
                  className="p-2 rounded-full text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {autoplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoplay(false);
                    goToSkill(activeSkillIdx + 1);
                  }}
                  aria-label="Next skill"
                  className="p-2 rounded-full text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 12-Skill interactive horizontal selector strip */}
          <div className="flex items-center gap-2 overflow-x-auto cine-scrollbar-none pt-1 pb-0.5">
            {CINEMATIC_SKILLS.map((sk, idx) => {
              const active = idx === activeSkillIdx;
              return (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => {
                    setAutoplay(false);
                    goToSkill(idx);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#D71920] text-white border-[#FF3038]'
                      : 'bg-[#141414]/85 text-[#A3A3A3] border-white/12 hover:text-white hover:border-white/30'
                  }`}
                >
                  <span className="cine-mono opacity-75 mr-1.5">{sk.indexLabel}</span>
                  {sk.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== SECTION 2: PINNED 4-STEP SKILLS & SKILLPROOF (#skills) ===== */}
      <section
        id="skills"
        ref={skillsTrackRef}
        className="relative"
        style={{
          height: '360vh',
          background:
            'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(215,25,32,0.14) 0%, #0A0A0A 70%)',
        }}
      >
        <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-center overflow-hidden px-5 sm:px-8 lg:px-12 pt-20 pb-10">
          {/* Giant outlined step numeral BEHIND the 3D Gig Pass */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[1] cine-outline-num-strong text-[210px] sm:text-[330px] lg:text-[420px] font-extrabold opacity-40"
            aria-hidden="true"
          >
            {activeStep.number}
          </div>

          <div className="relative z-10 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left narrative copy */}
            <div className="lg:col-span-4 space-y-5">
              <div className="cine-mono text-xs uppercase tracking-[0.22em] text-[#FF3038]">
                {activeStep.number} / 04 — {activeStep.eyebrow}
              </div>

              <h2 className="cine-display text-3xl sm:text-5xl font-extrabold uppercase leading-[0.96] text-white">
                <SwapHeadline
                  swapKey={`step-${activeStep.number}`}
                  lines={activeStep.headline}
                  accentLastLine
                  accentColor={activeStep.accent}
                />
              </h2>

              <p className="text-sm sm:text-base text-[#C2C2C2] leading-relaxed max-w-md">
                {activeStep.description}
              </p>

              <div className="pt-1">
                {skillsStep === 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {FLOATING_SKILL_CHIPS.map((chip) => (
                      <span
                        key={chip}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#171717] border border-white/15 text-white"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                )}

                {skillsStep === 1 && (
                  <div className="space-y-3">
                    <div className="cine-glass-panel rounded-2xl p-4 border-[#D71920]/45 max-w-sm">
                      <div className="cine-mono text-[10px] uppercase text-[#FF3038] mb-1">
                        SkillProof Portfolio Preview
                      </div>
                      <div className="text-sm font-semibold text-white">
                        60s Editing Reel + UI Prototype Deck
                      </div>
                      <div className="text-xs text-[#A3A3A3] mt-1">
                        Live project links, samples, and practical evidence instead of plain resumes.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setManualSkillsFlip((v) => !v)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full cine-glass-pill text-xs font-semibold text-white hover:border-[#FF3038] transition-colors cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#FF3038]" />
                      {manualSkillsFlip ? 'Flip to front face' : 'Flip Gig Pass to inspect proof'}
                    </button>
                  </div>
                )}

                {skillsStep === 2 && (
                  <div className="cine-glass-panel rounded-2xl p-4 border-[#D71920]/45 max-w-sm space-y-2.5">
                    <div className="flex items-baseline justify-between">
                      <span className="cine-display text-lg font-bold text-white">86% MATCH</span>
                      <span className="cine-mono text-[10px] text-[#FF3038]">COMPATIBILITY</span>
                    </div>
                    {[
                      { label: 'Required skills', pct: 90, c: '#D71920' },
                      { label: 'Proficiency', pct: 80, c: '#FF3038' },
                      { label: 'Practical evidence', pct: 70, c: '#FFFFFF' },
                      { label: 'Availability', pct: 100, c: '#888888' },
                    ].map((r) => (
                      <div key={r.label} className="space-y-1">
                        <div className="flex justify-between text-[11px] cine-mono">
                          <span className="text-[#C2C2C2]">{r.label}</span>
                          <span className="text-white">{r.pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${r.pct}%`, backgroundColor: r.c }}
                          />
                        </div>
                      </div>
                    ))}
                    <p className="text-[10px] text-[#888888] pt-1">
                      Measures skill compatibility, not a guaranteed hiring outcome.
                    </p>
                  </div>
                )}

                {skillsStep === 3 && (
                  <div className="cine-glass-panel rounded-2xl p-4 border-white/20 max-w-sm">
                    <div className="cine-mono text-[10px] uppercase text-[#FF3038] mb-1">
                      Multi-Skill Synergy
                    </div>
                    <div className="text-sm font-semibold text-white">
                      Video Editing + Market Research + Digital Marketing
                    </div>
                    <div className="text-xs text-[#A3A3A3] mt-1">
                      Different skills combine inside one structured workspace.
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Center anchor for the travelling 3D Gig Pass */}
            <div
              ref={skillsAnchorRef}
              className="lg:col-span-6 h-[290px] sm:h-[400px] lg:h-[460px] flex items-center justify-center pointer-events-none"
            >
              {!webglOk && (
                <GigPassFallbackCard
                  skill={activeSkill}
                  faceMode="skill"
                  flipped={skillsStep === 1 || skillsStep === 2 || manualSkillsFlip}
                  className="w-[210px] h-[294px] sm:w-[245px] sm:h-[344px]"
                />
              )}
            </div>

            {/* Right-side clickable step icon rail */}
            <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-end justify-center gap-3">
              {SKILLS_STEPS.map((st, idx) => {
                const Icon = SKILLS_STEP_ICONS[idx] ?? Sparkles;
                const active = idx === skillsStep;
                return (
                  <button
                    key={st.number}
                    type="button"
                    onClick={() => jumpToSkillsStep(idx)}
                    aria-label={`Jump to step ${st.number}: ${st.eyebrow}`}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#D71920] border-[#FF3038] text-white shadow-lg'
                        : 'bg-[#141414] border-white/12 text-[#888888] hover:text-white hover:border-white/30'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline cine-mono text-[11px] font-semibold">
                      {st.number}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 3: HOW ST. GIGS WORKS (#journey) ===== */}
      <section
        id="journey"
        ref={journeySectionRef}
        className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden bg-white text-[#0A0A0A]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="cine-mono text-xs uppercase tracking-[0.22em] text-[#D71920] mb-3 font-medium">
              03 // How st. Gigs Works
            </p>
            <h2 className="cine-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[0.98] text-[#0A0A0A]">
              FROM SKILL <span className="text-[#D71920]">TO OUTCOME.</span>
            </h2>
            <p className="mt-4 text-base text-[#4A4A4A]">
              One connected workflow linking real student capabilities with structured projects.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-5 flex flex-col gap-4 order-2 lg:order-1">
              <div className="rounded-3xl p-6 sm:p-7 bg-[#0A0A0A] text-white border border-black shadow-xl">
                <div className="cine-mono text-xs uppercase tracking-[0.2em] text-[#FF3038] mb-2">
                  Stage {activeJourney.num} // {activeJourney.label}
                </div>
                <h3 className="cine-display text-2xl sm:text-3xl font-bold text-white">
                  {activeJourney.title}
                </h3>
                <p className="mt-3 text-sm text-[#C2C2C2] leading-relaxed">
                  {activeJourney.summary}
                </p>
                <div className="mt-5 pt-4 border-t border-white/12 flex items-center justify-between text-xs">
                  <span className="cine-mono text-[#888888]">{activeJourney.skillFocus}</span>
                  <span className="cine-mono font-semibold inline-flex items-center gap-1.5 text-[#FF3038]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeJourney.passStatus}
                  </span>
                </div>
              </div>
            </div>

            <div
              ref={journeyAnchorRef}
              className="lg:col-span-7 h-[280px] sm:h-[360px] flex items-center justify-center order-1 lg:order-2 pointer-events-none"
            >
              {!webglOk && (
                <GigPassFallbackCard
                  skill={CINEMATIC_SKILLS[journeyStage % CINEMATIC_SKILLS.length]}
                  faceMode={journeyStage === 4 ? 'earnings' : 'skill'}
                  flipped={journeyStage === 1}
                  className="w-[205px] h-[288px] sm:w-[235px] sm:h-[330px]"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 sm:gap-4">
            {JOURNEY_STAGES.map((st, idx) => {
              const Icon = JOURNEY_ICONS[idx] ?? Compass;
              const isActive = idx === journeyStage;
              return (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => {
                    setJourneyStage(idx);
                    engineRef.current?.triggerBurst();
                  }}
                  className={`text-left rounded-2xl p-5 border transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-[#0A0A0A] text-white border-[#D71920] shadow-xl md:-translate-y-2'
                      : 'bg-[#F5F5F5] text-[#0A0A0A] border-[#E2E2E2] hover:border-[#0A0A0A]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isActive ? 'bg-[#D71920] text-white' : 'bg-white border border-[#E2E2E2] text-[#0A0A0A]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span
                      className={`cine-mono text-xs font-semibold ${
                        isActive ? 'text-[#FF3038]' : 'text-[#888888]'
                      }`}
                    >
                      {st.num}
                    </span>
                  </div>
                  <div className="cine-display text-sm font-bold uppercase tracking-wide">
                    {st.label}
                  </div>
                  <div
                    className={`text-xs mt-1 leading-relaxed ${
                      isActive ? 'text-[#C2C2C2]' : 'text-[#666666]'
                    }`}
                  >
                    {st.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== SECTION 4: EARNINGS (#earnings) ===== */}
      <CinematicEarningSim
        anchorRef={earningsAnchorRef}
        webglOk={webglOk}
        onStartEarning={() => navigate('/auth?role=student&mode=login')}
      />

      {/* ===== SECTION 5: SMARTMATCH (#smartmatch) ===== */}
      <SmartMatchSection />

      {/* ===== SECTION 6: TRUST & COLLABORATION (#trust) ===== */}
      <TrustSection />

      {/* ===== FINAL CTA ===== */}
      <section
        ref={finalSectionRef}
        className="relative py-28 sm:py-36 px-5 sm:px-8 lg:px-12 overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(215,25,32,0.34) 0%, rgba(163,15,24,0.14) 36%, #0A0A0A 72%)',
        }}
      >
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div
            ref={finalAnchorRef}
            className="h-[260px] sm:h-[320px] w-full flex items-center justify-center mb-10 pointer-events-none"
          >
            {!webglOk && (
              <GigPassFallbackCard
                skill={CINEMATIC_SKILLS[0]}
                faceMode="brand"
                flipped={false}
                className="w-[195px] h-[274px] sm:w-[225px] sm:h-[316px]"
              />
            )}
          </div>

          <div className="cine-mono text-xs uppercase tracking-[0.22em] text-[#FF3038] mb-4">
            st. Gigs — From Skills to Earnings
          </div>

          <h2 className="cine-display text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase leading-[0.95] tracking-tight text-white">
            <span className="block">YOUR SKILLS.</span>
            <span className="block text-[#FF3038] mt-1">YOUR NEXT OPPORTUNITY.</span>
          </h2>

          <p className="mt-5 text-base sm:text-lg text-[#C2C2C2] max-w-2xl mx-auto leading-relaxed">
            Every student has a skill. Every skill has potential. st. Gigs connects those skills with real opportunities.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/auth?mode=register')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-bold transition-colors cursor-pointer shadow-xl"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/discover')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-[#0A0A0A] hover:bg-[#F5F5F5] text-sm font-bold transition-colors cursor-pointer"
            >
              Explore Opportunities
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#080808] px-5 sm:px-8 lg:px-12 py-12">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#D71920] text-white font-bold text-sm flex items-center justify-center cine-display">
                st
              </span>
              <span className="cine-display text-lg font-bold text-white">st. Gigs</span>
            </div>
            <p className="text-xs text-[#888888] max-w-sm">
              Every student has a skill. Every skill has potential. st. Gigs connects those skills with real opportunities.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-xs text-[#C2C2C2]">
            <button type="button" onClick={() => scrollToSection('skills')} className="hover:text-[#FF3038] cursor-pointer">
              Skills
            </button>
            <button type="button" onClick={() => navigate('/discover')} className="hover:text-[#FF3038] cursor-pointer">
              Discover Gigs
            </button>
            <button type="button" onClick={() => navigate('/skillproof')} className="hover:text-[#FF3038] cursor-pointer">
              SkillProof
            </button>
            <button type="button" onClick={() => scrollToSection('earnings')} className="hover:text-[#FF3038] cursor-pointer">
              Earnings
            </button>
            <button type="button" onClick={() => navigate('/auth?mode=login')} className="hover:text-[#FF3038] cursor-pointer">
              Student Login
            </button>
            <button type="button" onClick={() => navigate('/auth?mode=register')} className="hover:text-[#FF3038] cursor-pointer">
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setShowInfoToast('Demo workspace data stays local in your browser storage.')}
              className="hover:text-[#FF3038] cursor-pointer"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setShowInfoToast('Sample earnings, match scores, and payouts are illustrative only.')}
              className="hover:text-[#FF3038] cursor-pointer"
            >
              Terms
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#888888]">
          <span>© 2026 st. Gigs — From Skills to Earnings.</span>
          <span>Local demo workspace · Illustrative earnings and sample profiles.</span>
        </div>
      </footer>

      {showInfoToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl px-4 py-3 text-xs text-white bg-[#171717] border border-[#D71920]/60 shadow-2xl flex items-center gap-3 max-w-sm">
          <span>{showInfoToast}</span>
          <button
            type="button"
            onClick={() => setShowInfoToast(null)}
            className="text-[#FF3038] font-semibold cursor-pointer"
          >
            OK
          </button>
        </div>
      )}
    </div>
  );
};
