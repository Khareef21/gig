import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronRight,
  Clapperboard,
  Code2,
  Layers,
  Lightbulb,
  PenTool,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';
import { calculateGigMatch } from '../utils/matching';
import { computeSkillPassportMetrics } from '../utils/skillPassport';

const pad2 = (n: number) => String(n).padStart(2, '0');

export const StudentDashboard: React.FC = () => {
  const { state, currentStudent } = useApp();
  const navigate = useNavigate();

  const myApps = useMemo(
    () => state.applications.filter((a) => a.studentId === currentStudent.id),
    [state.applications, currentStudent.id]
  );

  const activeAppsCount = useMemo(
    () => myApps.filter((a) => !['Paid', 'Rejected'].includes(a.status)).length,
    [myApps]
  );

  const activeGigsCount = useMemo(
    () =>
      myApps.filter((a) =>
        ['Selected', 'Work in Progress', 'Submitted for Approval', 'Revision Requested', 'Approved'].includes(
          a.status
        )
      ).length,
    [myApps]
  );

  const confirmedPaidTotal = useMemo(
    () =>
      state.payments
        .filter((p) => p.studentId === currentStudent.id && p.status === 'Paid')
        .reduce((sum, p) => sum + p.amount, 0),
    [state.payments, currentStudent.id]
  );

  const completedGigIds = useMemo(
    () => myApps.filter((a) => a.status === 'Paid').map((a) => a.gigId),
    [myApps]
  );

  const mySkillProofs = useMemo(
    () => state.skillProofs.filter((sp) => sp.studentId === currentStudent.id),
    [state.skillProofs, currentStudent.id]
  );

  const passportMetrics = useMemo(
    () => computeSkillPassportMetrics(currentStudent, state.skillProofs),
    [currentStudent, state.skillProofs]
  );

  const openMatches = useMemo(() => {
    return state.gigs
      .filter((g) => g.status === 'Open')
      .map((gig) => ({
        gig,
        match: calculateGigMatch(currentStudent, gig, mySkillProofs, completedGigIds),
      }))
      .sort((a, b) => b.match.score - a.match.score);
  }, [state.gigs, currentStudent, mySkillProofs, completedGigIds]);

  const topRecommendations = openMatches.slice(0, 2);

  const firstName =
    currentStudent.firstName?.trim() ||
    currentStudent.fullName.trim().split(/\s+/)[0] ||
    'Student';

  const dateLabel = useMemo(() => {
    const now = new Date();
    const weekday = now.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase();
    const day = now.getDate();
    const month = now.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase();
    return `${weekday}, ${day} ${month}`;
  }, []);

  const getGigTileIcon = (category: string, title: string) => {
    const lower = `${category} ${title}`.toLowerCase();
    if (lower.includes('video') || lower.includes('reel')) {
      return <Clapperboard className="w-7 h-7 text-primary-ink" />;
    }
    if (lower.includes('design') || lower.includes('poster') || lower.includes('creative')) {
      return <PenTool className="w-7 h-7 text-brand" />;
    }
    if (lower.includes('web') || lower.includes('python') || lower.includes('data')) {
      return <Code2 className="w-7 h-7 text-brand" />;
    }
    return <Briefcase className="w-7 h-7 text-brand" />;
  };

  // Circular SVG progress ring math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (passportMetrics.percentage / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* HERO WELCOME BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0D0D10] text-[#F4F4F5] p-6 sm:p-8 border border-white/[0.08]">
        {/* Restrained crimson diagonal ambient glow */}
        <div
          className="pointer-events-none absolute -right-12 -bottom-24 w-[480px] h-[300px] opacity-40 rotate-[-14deg]"
          style={{
            background:
              'linear-gradient(125deg, transparent 20%, rgba(200,16,46,0.5) 48%, rgba(161,11,35,0.18) 68%, transparent 88%)',
          }}
        />
        <div
          className="pointer-events-none absolute left-[28%] -bottom-20 w-[340px] h-[220px] opacity-25 rotate-[18deg]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(200,16,46,0.4) 0%, transparent 70%)',
          }}
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-white/60">
              {dateLabel}
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-[32px] font-bold tracking-tight leading-tight">
                Good morning, {firstName}.
              </h2>
              <p className="text-xl sm:text-[26px] font-medium text-white/90 leading-snug">
                Ready to put your skills to work?
              </p>
            </div>
            <p className="text-xs sm:text-sm text-white/60">
              Your next opportunity could start with something you already know.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/discover')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-brand text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Explore gigs <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/skillproof')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-[#F4F4F5] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                View my SkillProof
              </button>
            </div>
          </div>

          {/* Right Floating Skill Passport Card */}
          <div className="w-full lg:w-[295px] shrink-0 rounded-2xl bg-[#16161B]/90 backdrop-blur-md border border-white/10 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]">
                <ShieldCheck className="w-4 h-4 text-[#FF4D5E]" />
                Skill Passport
              </div>
              <span className="text-sm font-bold num-tabular text-[#FF4D5E]">
                {passportMetrics.percentage}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/12 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D91B38] transition-all duration-300"
                style={{ width: `${passportMetrics.percentage}%` }}
              />
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              Add a few more skills and projects to stand out.
            </p>
            <div className="pt-1 flex items-center justify-between text-xs">
              <span className="text-white/70">
                {passportMetrics.projectsCount} project{passportMetrics.projectsCount === 1 ? '' : 's'} added
              </span>
              <button
                type="button"
                onClick={() => navigate('/skillproof')}
                className="inline-flex items-center gap-1 font-semibold text-[#FF4D5E] hover:underline cursor-pointer"
              >
                Manage <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3-COLUMN COMPACT KPI ROW */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigate('/applications')}
          className="surface-card rounded-2xl p-5 flex items-center justify-between gap-3 text-left hover:border-[var(--accent-border)] transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5 text-brand" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-muted-ink truncate">Active Applications</div>
              <div className="text-2xl font-bold num-tabular text-primary-ink mt-0.5">
                {pad2(activeAppsCount)}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-ink group-hover:text-brand transition-colors shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/applications')}
          className="surface-card rounded-2xl p-5 flex items-center justify-between gap-3 text-left hover:border-[var(--accent-border)] transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-brand" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-muted-ink truncate">Active Gigs</div>
              <div className="text-2xl font-bold num-tabular text-primary-ink mt-0.5">
                {pad2(activeGigsCount)}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-ink group-hover:text-brand transition-colors shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/earnings')}
          className="surface-card rounded-2xl p-5 flex items-center justify-between gap-3 text-left hover:border-[var(--accent-border)] transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-brand" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-muted-ink truncate">Total Earnings</div>
              <div className="text-2xl font-bold num-tabular text-primary-ink mt-0.5">
                {formatINR(confirmedPaidTotal)}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-ink group-hover:text-brand transition-colors shrink-0" />
        </button>
      </section>

      {/* MAIN 2-COLUMN SPLIT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (~66%): Recommended for you */}
        <div className="lg:col-span-8 space-y-3.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[15px] font-bold text-primary-ink">Recommended for you</h3>
            <button
              type="button"
              onClick={() => navigate('/discover')}
              className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {topRecommendations.map(({ gig, match }) => {
              const highPay = Math.round((gig.payment * 1.35) / 50) * 50;
              return (
                <div
                  key={gig.id}
                  className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-[var(--accent-border)] transition-colors"
                >
                  <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-[var(--bg-subtle)] border divider-hairline flex items-center justify-center shrink-0">
                    {getGigTileIcon(gig.category, gig.title)}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm sm:text-[15px] font-bold text-primary-ink">
                        {gig.title}
                      </h4>
                      <span className="text-xs font-semibold num-tabular text-[#15803D] dark:text-[#4ADE80]">
                        · {match.score}% match
                      </span>
                    </div>
                    <p className="text-xs text-secondary-ink line-clamp-1">{gig.description}</p>
                    <div className="text-xs text-muted-ink pt-0.5">
                      {gig.requiredSkills.slice(0, 2).join(' · ')}
                      {gig.beginnerFriendly ? ' · Beginner friendly' : ''}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 divider-hairline">
                    <div className="text-sm sm:text-[15px] font-bold num-tabular text-primary-ink whitespace-nowrap">
                      {formatINR(gig.payment)} – {formatINR(highPay)}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/discover?gig=${gig.id}`)}
                      className="px-4 py-2 rounded-xl btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      View gig
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Matched gigs soft accent banner */}
          <button
            type="button"
            onClick={() => navigate('/discover')}
            className="w-full rounded-2xl accent-surface px-5 py-3.5 flex items-center gap-2.5 text-xs sm:text-[13px] text-primary-ink hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-brand shrink-0" />
            <span className="text-left">
              <strong className="font-semibold num-tabular">{openMatches.length}</strong> open gigs matched to your skills.{' '}
              <span className="font-semibold text-brand inline-flex items-center gap-1">
                Explore now <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </span>
          </button>
        </div>

        {/* RIGHT COLUMN (~34%): Your Skill Passport + Quick actions */}
        <div className="lg:col-span-4 space-y-4">
          {/* Your Skill Passport */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-primary-ink">Your Skill Passport</h3>
              <button
                type="button"
                onClick={() => navigate('/skillproof')}
                className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-5">
              {/* Circular SVG Progress Ring */}
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 92 92">
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6.5"
                    className="text-[var(--bg-subtle)]"
                  />
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-bold num-tabular text-primary-ink leading-none">
                    {passportMetrics.percentage}%
                  </span>
                  <span className="text-[10px] text-muted-ink mt-1">Complete</span>
                </div>
              </div>

              {/* Checklist Rows */}
              <div className="flex-1 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-secondary-ink">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                        passportMetrics.skillsCount > 0
                          ? 'border-emerald-500 text-emerald-600 bg-emerald-500/10'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {passportMetrics.skillsCount > 0 && <Check className="w-2.5 h-2.5" />}
                    </span>
                    Skills added
                  </span>
                  <span className="font-semibold num-tabular text-primary-ink">
                    {passportMetrics.skillsCount} / {passportMetrics.skillsTarget}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-secondary-ink">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                        passportMetrics.projectsCount > 0
                          ? 'border-emerald-500 text-emerald-600 bg-emerald-500/10'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {passportMetrics.projectsCount > 0 && <Check className="w-2.5 h-2.5" />}
                    </span>
                    Projects added
                  </span>
                  <span className="font-semibold num-tabular text-primary-ink">
                    {passportMetrics.projectsCount} / {passportMetrics.projectsTarget}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-secondary-ink">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                        passportMetrics.linksCount > 0
                          ? 'border-emerald-500 text-emerald-600 bg-emerald-500/10'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {passportMetrics.linksCount > 0 && <Check className="w-2.5 h-2.5" />}
                    </span>
                    Portfolio links
                  </span>
                  <span className="font-semibold num-tabular text-primary-ink">
                    {passportMetrics.linksCount} / {passportMetrics.linksTarget}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/skillproof')}
              className="w-full rounded-xl bg-[var(--bg-subtle)]/75 hover:bg-[var(--bg-subtle)] border divider-hairline px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-[11px] text-secondary-ink">
                <Lightbulb className="w-3.5 h-3.5 text-brand shrink-0" />
                {passportMetrics.nextMilestoneText}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-muted-ink shrink-0" />
            </button>
          </div>

          {/* Quick actions (Practice Arena replaces Earning Simulator) */}
          <div className="surface-card rounded-2xl p-5 space-y-3.5">
            <h3 className="text-[15px] font-bold text-primary-ink">Quick actions</h3>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Discover Gigs', icon: Search, to: '/discover' },
                { label: 'Upload SkillProof', icon: ShieldCheck, to: '/skillproof' },
                { label: 'My Teams', icon: Users, to: '/teams' },
                { label: 'Practice Arena', icon: Trophy, to: '/practice' },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => navigate(action.to)}
                    className="flex flex-col items-center gap-2 text-center group cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] group-hover:bg-[var(--accent-border)] flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5 text-brand" />
                    </div>
                    <span className="text-[11px] font-semibold text-primary-ink leading-tight">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
