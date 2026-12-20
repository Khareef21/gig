import React, { useState } from 'react';
import { Info } from 'lucide-react';
import {
  MATCH_EXAMPLE_PROFILES,
  SMARTMATCH_FACTORS,
} from '../../cinematic/data';

export const SmartMatchSection: React.FC = () => {
  const [activeId, setActiveId] = useState(MATCH_EXAMPLE_PROFILES[0].id);
  const active =
    MATCH_EXAMPLE_PROFILES.find((p) => p.id === activeId) ?? MATCH_EXAMPLE_PROFILES[0];

  return (
    <section
      id="smartmatch"
      className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden bg-[#F5F5F5] text-[#0A0A0A]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="cine-mono text-xs uppercase tracking-[0.22em] text-[#D71920] mb-3 font-medium">
              05 // SmartMatch Compatibility
            </p>
            <h2 className="cine-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[0.98] text-[#0A0A0A]">
              THE RIGHT SKILLS. <span className="text-[#D71920]">THE RIGHT MATCH.</span>
            </h2>
            <p className="mt-4 text-base text-[#4A4A4A] leading-relaxed max-w-xl">
              Every compatibility score is weighted transparently across six clear criteria totaling 100%, showing exactly how your capabilities align with a project brief.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {MATCH_EXAMPLE_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => setActiveId(profile.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  active.id === profile.id
                    ? 'bg-[#D71920] text-white border-[#D71920]'
                    : 'bg-white text-[#0A0A0A] border-[#D4D4D4] hover:border-[#D71920]'
                }`}
              >
                {profile.roleTitle}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: High-contrast Black Score Card on White/Off-white canvas */}
          <div className="lg:col-span-5 rounded-3xl p-7 sm:p-8 bg-[#0A0A0A] text-white border border-black flex flex-col justify-between gap-6 shadow-xl">
            <div>
              <div className="cine-mono text-[11px] uppercase tracking-[0.18em] text-[#FF3038]">
                Illustrative Skill Match
              </div>
              <h3 className="cine-display text-2xl sm:text-3xl font-bold text-white mt-2">
                {active.roleTitle}
              </h3>
              <p className="text-sm text-[#A3A3A3] mt-1">{active.candidateLabel}</p>
            </div>

            <div className="flex items-end gap-4 py-4 border-y border-white/12">
              <div className="cine-display text-6xl sm:text-7xl font-extrabold text-white leading-none">
                {active.overall}
                <span className="text-[#FF3038] text-4xl sm:text-5xl">%</span>
              </div>
              <div className="pb-1.5">
                <div className="cine-mono text-xs uppercase tracking-wider text-[#FF3038] font-semibold">
                  Match Score
                </div>
                <div className="text-xs text-[#888888]">Weighted total = 100%</div>
              </div>
            </div>

            <p className="text-sm text-[#D4D4D4] leading-relaxed">{active.verdict}</p>

            <div className="rounded-xl p-4 bg-[#171717] border border-[#D71920]/40 flex items-start gap-2.5 text-xs text-[#E5E5E5] leading-relaxed">
              <Info className="w-4 h-4 text-[#FF3038] shrink-0 mt-0.5" />
              <span>
                Match percentages estimate skill and schedule compatibility only — they are not a guaranteed hiring outcome.
              </span>
            </div>
          </div>

          {/* Right: Pure White 6-Factor Breakdown Card */}
          <div className="lg:col-span-7 rounded-3xl p-6 sm:p-8 bg-white border border-[#E2E2E2] shadow-sm space-y-5">
            {SMARTMATCH_FACTORS.map((factor) => {
              const score = active.scores[factor.id] ?? 0;
              const barColor =
                factor.id === 'required'
                  ? '#D71920'
                  : factor.id === 'proficiency'
                    ? '#FF3038'
                    : factor.id === 'evidence'
                      ? '#0A0A0A'
                      : factor.id === 'availability'
                        ? '#404040'
                        : factor.id === 'location'
                          ? '#737373'
                          : '#A3A3A3';
              return (
                <div key={factor.id} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-[#0A0A0A]">
                        {factor.label}
                      </span>
                      <span className="ml-2 cine-mono text-[11px] text-[#737373]">
                        {factor.weight}% weight
                      </span>
                    </div>
                    <span className="cine-mono text-sm font-bold shrink-0" style={{ color: barColor }}>
                      {score}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#ECECEC] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${score}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                  <p className="text-xs text-[#666666]">{factor.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
