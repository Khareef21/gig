import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Camera,
  Code2,
  Film,
  Layers,
  Megaphone,
  Palette,
  PenLine,
  Search,
} from 'lucide-react';

interface IntroOverlayProps {
  visible: boolean;
  reducedMotion: boolean;
  onProgress: (p: number) => void;
  onDone: () => void;
}

const INTRO_SKILLS = [
  { label: 'Video Editing', icon: Film, angle: -158, dist: 255, red: true },
  { label: 'Web Development', icon: Code2, angle: -115, dist: 250, red: false },
  { label: 'UI/UX Designing', icon: Layers, angle: -65, dist: 248, red: true },
  { label: 'Graphic Designing', icon: Palette, angle: -18, dist: 260, red: false },
  { label: 'Data Analysis', icon: BarChart3, angle: 22, dist: 255, red: true },
  { label: 'Photography', icon: Camera, angle: 70, dist: 245, red: false },
  { label: 'Digital Marketing', icon: Megaphone, angle: 118, dist: 255, red: true },
  { label: 'Content Writing', icon: PenLine, angle: 162, dist: 255, red: false },
  { label: 'Market Research', icon: Search, angle: -140, dist: 330, red: false },
];

export const IntroOverlay: React.FC<IntroOverlayProps> = ({
  visible,
  reducedMotion,
  onProgress,
  onDone,
}) => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      setPhase(1);
      onProgress(1);
      return;
    }

    const duration = 5000;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setPhase(p);
      onProgress(Math.min(1, p / 0.55));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        onDone();
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, reducedMotion, onProgress, onDone]);

  if (!visible) return null;

  const converge = Math.min(1, Math.max(0, (phase - 0.12) / 0.42));
  const easeConv = converge * converge * (3 - 2 * converge);
  const badgeOpacity =
    phase < 0.1 ? phase / 0.1 : phase > 0.58 ? Math.max(0, 1 - (phase - 0.58) / 0.16) : 1;
  const copyIn = Math.min(1, Math.max(0, (phase - 0.26) / 0.22));
  const fadeOut = phase > 0.88 ? (phase - 0.88) / 0.12 : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-8 sm:py-10 overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(215,25,32,0.28) 0%, rgba(18,18,18,0.92) 44%, rgba(10,10,10,0.98) 100%)',
        opacity: 1 - fadeOut,
        transition: 'opacity 320ms ease',
      }}
      role="dialog"
      aria-label="st. Gigs introduction"
    >
      {/* Subtle monochrome + red orbital rings */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full border border-white/12"
          style={{
            transform: `scale(${0.85 + phase * 0.22})`,
          }}
        />
        <div
          className="absolute w-[480px] h-[480px] sm:w-[760px] sm:h-[760px] rounded-full border border-dashed border-[#D71920]/30 cine-orbit-spin"
        />
      </div>

      {/* Top row */}
      <div className="relative z-10 w-full max-w-7xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D71920] text-white font-bold text-sm flex items-center justify-center cine-display">
            st
          </div>
          <span className="cine-display text-lg font-bold tracking-tight text-white">
            st. Gigs
          </span>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="px-4 py-2 rounded-full cine-glass-pill text-xs font-medium text-white hover:border-[#FF3038] hover:bg-[#D71920]/20 transition-colors cursor-pointer whitespace-nowrap"
        >
          Skip Intro
        </button>
      </div>

      {/* Center converging skill badges */}
      <div className="relative z-10 flex-1 w-full flex items-center justify-center pointer-events-none">
        {INTRO_SKILLS.map((item) => {
          const Icon = item.icon;
          const rad = (item.angle * Math.PI) / 180;
          const radius = item.dist * (1 - easeConv * 0.78);
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius * 0.75;
          return (
            <div
              key={item.label}
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-full cine-glass-pill absolute shadow-lg"
              style={{
                transform: `translate(${x}px, ${y}px) scale(${1 - easeConv * 0.25})`,
                opacity: badgeOpacity,
                borderColor: item.red ? 'rgba(255,48,56,0.45)' : 'rgba(255,255,255,0.2)',
              }}
            >
              <Icon className="w-3.5 h-3.5" style={{ color: item.red ? '#FF3038' : '#FFFFFF' }} />
              <span className="text-xs font-medium text-white whitespace-nowrap">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom headline & CTA */}
      <div
        className="relative z-10 text-center max-w-2xl mx-auto"
        style={{
          opacity: reducedMotion ? 1 : copyIn,
          transform: reducedMotion ? 'none' : `translateY(${(1 - copyIn) * 18}px)`,
        }}
      >
        <p className="cine-mono text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#FF3038] mb-3">
          Welcome to st. Gigs.
        </p>
        <h1 className="cine-display text-3xl sm:text-5xl md:text-6xl font-bold uppercase tracking-tight leading-[0.98] text-white">
          <span className="block">YOUR SKILLS.</span>
          <span className="block text-[#FF3038]">YOUR NEXT OPPORTUNITY.</span>
        </h1>
        <div className="mt-6 flex items-center justify-center">
          <button
            type="button"
            onClick={onDone}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-lg"
          >
            Explore st. Gigs
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {!reducedMotion && (
          <div className="mt-6 w-40 h-0.5 bg-white/15 rounded-full mx-auto overflow-hidden">
            <div
              className="h-full bg-[#D71920] rounded-full"
              style={{ width: `${Math.round(phase * 100)}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
