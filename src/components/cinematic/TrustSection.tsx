import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { TEAM_COLLAB_MEMBERS } from '../../cinematic/data';

export const TrustSection: React.FC = () => {
  const [selectedMemberId, setSelectedMemberId] = useState(TEAM_COLLAB_MEMBERS[0].id);

  const selectedMember =
    TEAM_COLLAB_MEMBERS.find((m) => m.id === selectedMemberId) ?? TEAM_COLLAB_MEMBERS[0];

  return (
    <section
      id="trust"
      className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 60% 50% at 80% 30%, rgba(215,25,32,0.14) 0%, transparent 62%), #0A0A0A',
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <p className="cine-mono text-xs uppercase tracking-[0.22em] text-[#FF3038] mb-3">
            06 // Trust & Collaboration
          </p>
          <h2 className="cine-display text-4xl sm:text-5xl font-bold uppercase tracking-tight leading-[0.98] text-white">
            DIFFERENT SKILLS. <span className="text-[#FF3038]">ONE GREAT PROJECT.</span>
          </h2>
        </div>

        {/* Two-column interactive comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="rounded-3xl p-7 sm:p-8 bg-white text-[#0A0A0A] flex flex-col justify-between gap-6">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#D71920] flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <h3 className="cine-display text-2xl sm:text-3xl font-bold uppercase leading-tight text-[#0A0A0A]">
                EMPLOYERS NEED <span className="text-[#D71920]">CONFIDENCE.</span>
              </h3>
              <p className="text-sm text-[#4A4A4A] mt-3 leading-relaxed">
                Evaluate real skill evidence before selecting a student—scoped briefs, SkillProof attachments, clear deadlines, and structured deliverables remove guesswork.
              </p>
            </div>
            <ul className="space-y-2.5 text-sm text-[#171717]">
              {[
                'Review practical SkillProof samples before hiring',
                'See transparent 6-factor compatibility breakdowns',
                'Approve milestones and team shares before release',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="cine-glass-panel rounded-3xl p-7 sm:p-8 flex flex-col justify-between gap-6 border-white/15">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#171717] border border-[#D71920]/50 flex items-center justify-center mb-5">
                <Users className="w-5 h-5 text-[#FF3038]" />
              </div>
              <h3 className="cine-display text-2xl sm:text-3xl font-bold uppercase leading-tight text-white">
                STUDENTS NEED <span className="text-[#FF3038]">OPPORTUNITY.</span>
              </h3>
              <p className="text-sm text-[#C2C2C2] mt-3 leading-relaxed">
                Turn classroom and self-taught skills into tangible work, collaborate with peers across disciplines, and keep every role and milestone transparent.
              </p>
            </div>
            <ul className="space-y-2.5 text-sm text-[#E5E5E5]">
              {[
                'Match directly with projects fitting your skills',
                'Track clear application and deliverable milestones',
                'Split team responsibilities and shares in advance',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF3038] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Multi-skill Team Collaboration Card */}
        <div className="cine-glass-panel rounded-3xl p-6 sm:p-8 lg:p-10 border-[#D71920]/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <p className="cine-mono text-[11px] uppercase tracking-[0.2em] text-[#FF3038] mb-2">
                Team Collaboration Preview · Shared Brief
              </p>
              <h3 className="cine-display text-2xl sm:text-3xl font-bold text-white">
                Campaign Launch Sprint — 3 Skills, 1 Project
              </h3>
            </div>
            <div className="cine-mono text-right">
              <div className="text-[11px] uppercase text-[#888888]">Example Total Budget</div>
              <div className="text-2xl font-bold text-white">₹2,000</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {TEAM_COLLAB_MEMBERS.map((member) => {
              const isSelected = member.id === selectedMember.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => setSelectedMemberId(member.id)}
                  className={`text-left rounded-2xl p-5 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#171717] border-[#D71920] shadow-lg'
                      : 'bg-[#101010] border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm cine-display shrink-0"
                        style={{
                          backgroundColor: member.shade,
                          color: member.shade === '#FFFFFF' ? '#0A0A0A' : '#FFFFFF',
                        }}
                      >
                        {member.code}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-white">{member.name}</div>
                        <div className="cine-mono text-[11px] text-[#FF3038]">{member.role}</div>
                      </div>
                    </div>
                    <span className="cine-mono text-xs font-semibold text-white">
                      {member.sharePercent}%
                    </span>
                  </div>
                  <p className="text-xs text-[#C2C2C2] leading-relaxed mb-4">
                    {member.responsibility}
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between cine-mono text-[10px] text-[#888888]">
                      <span>Deliverable progress</span>
                      <span>{member.progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${member.progress}%`,
                          backgroundColor: member.shade === '#888888' ? '#C2C2C2' : member.shade,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-sm text-[#C2C2C2]">
              Selected:{' '}
              <strong className="text-white">
                {selectedMember.name} ({selectedMember.role})
              </strong>{' '}
              — pre-agreed share of{' '}
              <span className="cine-mono text-[#FF3038] font-semibold">
                {selectedMember.sharePercent}% (₹{selectedMember.payoutExample})
              </span>
            </div>
            <div className="w-full sm:w-64 h-2.5 rounded-full overflow-hidden flex bg-white/10">
              {TEAM_COLLAB_MEMBERS.map((m) => (
                <div
                  key={m.id}
                  style={{
                    width: `${m.sharePercent}%`,
                    backgroundColor: m.shade,
                    opacity: m.id === selectedMember.id ? 1 : 0.45,
                  }}
                  className="h-full transition-opacity"
                  title={`${m.name}: ${m.sharePercent}%`}
                />
              ))}
            </div>
          </div>
          <p className="mt-4 text-[11px] text-[#888888]">
            Demo team collaboration view — example roles, budgets, and verification indicators are illustrative.
          </p>
        </div>
      </div>
    </section>
  );
};
