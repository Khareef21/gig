import React from 'react';
import { ShieldCheck, TrendingUp } from 'lucide-react';
import type { CinematicSkill } from '../../cinematic/data';
import type { GigPassFaceMode } from '../../cinematic/GigPassEngine';

interface GigPassFallbackCardProps {
  skill: CinematicSkill;
  faceMode: GigPassFaceMode;
  flipped: boolean;
  className?: string;
}

/**
 * Graceful CSS 3D fallback card in Red, White, and Black used when WebGL is unavailable.
 */
export const GigPassFallbackCard: React.FC<GigPassFallbackCardProps> = ({
  skill,
  faceMode,
  flipped,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [skill.id]);

  return (
    <div className={`select-none [perspective:1200px] ${className}`}>
      <div
        className="relative w-full h-full rounded-[24px] transition-transform duration-700 [transform-style:preserve-3d]"
        style={{
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(-6deg) rotateX(4deg)',
        }}
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 rounded-[24px] p-3.5 sm:p-4 flex flex-col justify-between [backface-visibility:hidden] shadow-2xl overflow-hidden"
          style={{
            background:
              faceMode === 'brand'
                ? 'linear-gradient(155deg, #240709 0%, #0A0A0A 60%, #171717 100%)'
                : faceMode === 'earnings'
                  ? 'linear-gradient(155deg, #1E0709 0%, #0A0A0A 55%, #171717 100%)'
                  : 'linear-gradient(155deg, #171717 0%, #0A0A0A 62%, #1C080A 100%)',
            border: '1.5px solid rgba(215,25,32,0.75)',
          }}
        >
          <div className="flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-md bg-[#D71920] flex items-center justify-center font-bold text-white text-[11px] cine-display">
                st
              </div>
              <div>
                <div className="cine-display text-[11px] font-bold text-white leading-tight">
                  st. Gigs
                </div>
                <div className="cine-mono text-[8px] text-[#888888] leading-tight">
                  SKILL PROFILE
                </div>
              </div>
            </div>
            <span className="cine-mono text-sm text-white font-bold">{skill.indexLabel}</span>
          </div>

          {faceMode === 'brand' ? (
            <div className="text-center my-auto">
              <div className="w-24 h-24 rounded-3xl bg-[#D71920] border border-white/30 mx-auto flex items-center justify-center shadow-xl">
                <span className="cine-display text-4xl font-extrabold text-white">st</span>
              </div>
              <div className="cine-display text-2xl font-bold text-white mt-5">st. Gigs</div>
              <div className="cine-mono text-[11px] text-[#FF3038] mt-1">
                FROM SKILLS TO EARNINGS
              </div>
            </div>
          ) : faceMode === 'earnings' ? (
            <div className="my-auto">
              <div className="inline-flex items-center gap-1.5 text-[#FF3038] cine-mono text-[11px] mb-2">
                <TrendingUp className="w-3.5 h-3.5" /> ILLUSTRATIVE ESTIMATE
              </div>
              <div className="cine-display text-4xl font-extrabold text-white">₹1,350</div>
              <p className="text-xs text-[#C2C2C2] mt-2">
                Sample mix: Market Research + Video Editing · 7 hrs
              </p>
              <div className="mt-5 h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-4/5 bg-[#D71920] rounded-full" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 my-1.5 min-h-0 flex-1 justify-center">
              <div>
                <div className="cine-mono text-[8.5px] text-[#FF3038] tracking-wider">
                  SKILL {skill.indexLabel} / 12
                </div>
                <div className="cine-display text-sm sm:text-base font-extrabold text-white leading-tight uppercase truncate">
                  {skill.name}
                </div>
                <div className="cine-mono text-[7.5px] text-[#A3A3A3] truncate mt-0.5">
                  {skill.subtitle}
                </div>
              </div>

              <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-[#D71920]/55 bg-[#0A0A0A] shrink-0">
                {!imgFailed ? (
                  <img
                    src={skill.imageUrl}
                    alt={`${skill.name} software interface`}
                    className="w-full h-full object-cover"
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#141414] cine-mono text-[9px] text-[#888888] px-2 text-center">
                    {skill.visualSummary}
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              </div>

              <div className="p-2 rounded-lg bg-[#141414] border border-white/12">
                <div className="cine-mono text-[7.5px] text-[#FF3038]">CAPABILITY TOOLS</div>
                <div className="text-[9.5px] font-semibold text-white truncate mt-0.5">
                  {skill.capabilityTools}
                </div>
              </div>

              <div className="p-2 rounded-lg bg-[#141414] border border-[#D71920]/40">
                <div className="cine-mono text-[7.5px] text-[#FF3038]">PRACTICAL OUTPUT</div>
                <div className="text-[9px] text-[#E5E5E5] leading-snug line-clamp-2 mt-0.5">
                  {skill.practicalOutput}
                </div>
              </div>
            </div>
          )}

          <div className="cine-mono text-[8px] text-[#888888] flex items-center justify-between shrink-0 pt-1 border-t border-white/10">
            <span>ST. GIGS // SKILL PROFILE</span>
            <span className="text-[#FF3038]">{skill.indexLabel} / 12</span>
          </div>
        </div>

        {/* Back Face — Capability Profile */}
        <div
          className="absolute inset-0 rounded-[28px] p-6 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] shadow-2xl"
          style={{
            background: 'linear-gradient(155deg, #171717 0%, #0A0A0A 60%, #1C080A 100%)',
            border: '1.5px solid rgba(255,255,255,0.28)',
          }}
        >
          <div className="flex items-center gap-2 text-[#FF3038] cine-mono text-[11px]">
            <ShieldCheck className="w-4 h-4" /> SKILLPROOF PASSPORT
          </div>
          <div className="space-y-3 my-auto">
            {[
              { l: 'Video Editing', v: 90, c: '#D71920' },
              { l: 'Web Development', v: 84, c: '#FFFFFF' },
              { l: 'Market Research', v: 95, c: '#FF3038' },
            ].map((row) => (
              <div key={row.l}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white font-medium">{row.l}</span>
                  <span className="cine-mono text-[#C2C2C2]">{row.v}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${row.v}%`, backgroundColor: row.c }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="cine-mono text-[10px] text-[#888888]">
            86% COMPATIBILITY · EXAMPLE PROFILE
          </div>
        </div>
      </div>
    </div>
  );
};
