import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Columns2,
  FolderOpen,
  PlusSquare,
  Search,
  ShieldCheck,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';
import { ApplicationStatusText } from '../components/StatusText';
import { ApplicantProfilePanel } from '../components/employer/ApplicantProfilePanel';
import { ApplicantCompareModal } from '../components/employer/ApplicantCompareModal';
import {
  rankAllEmployerApplicants,
  rankApplicantsForGig,
  RANKING_WEIGHTS,
  RankedApplicantResult,
} from '../utils/applicantRanking';
import { formatINR, formatShortDate } from '../utils/format';

const HIRED_STATUSES = new Set([
  'Selected',
  'Work in Progress',
  'Submitted for Approval',
  'Revision Requested',
  'Approved',
  'Payment Processing',
  'Paid',
]);

export const EmployerDashboard: React.FC = () => {
  const {
    state,
    currentEmployer,
    updateApplicationStatus,
    rejectApplication,
    requestPaidTrial,
    approveDeliverable,
    requestRevision,
    resetDemoData,
    loginAsEmployer,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rankingSectionRef = useRef<HTMLElement | null>(null);

  const myGigs = useMemo(
    () => state.gigs.filter((g) => g.employerId === currentEmployer.id),
    [state.gigs, currentEmployer.id]
  );

  const activeGigs = useMemo(
    () => myGigs.filter((g) => g.status === 'Open' || g.status === 'In Progress'),
    [myGigs]
  );

  const myGigIds = useMemo(() => new Set(myGigs.map((g) => g.id)), [myGigs]);

  const myApps = useMemo(
    () => state.applications.filter((a) => myGigIds.has(a.gigId)),
    [state.applications, myGigIds]
  );

  // Default Smart Applicant Ranking gig filter: prefer URL ?gig=, else first gig with multiple applicants, else first gig with any applicant, else 'all'
  const initialGigFilter = useMemo(() => {
    const paramGig = searchParams.get('gig');
    if (paramGig && myGigIds.has(paramGig)) return paramGig;
    const counts = new Map<string, number>();
    myApps.forEach((a) => counts.set(a.gigId, (counts.get(a.gigId) ?? 0) + 1));
    const multiGig = myGigs.find((g) => (counts.get(g.id) ?? 0) >= 2);
    if (multiGig) return multiGig.id;
    const anyGig = myGigs.find((g) => (counts.get(g.id) ?? 0) >= 1);
    if (anyGig) return anyGig.id;
    return 'all';
  }, [searchParams, myGigIds, myApps, myGigs]);

  const [selectedGigFilter, setSelectedGigFilter] = useState<string>(initialGigFilter);
  const [showAllApps, setShowAllApps] = useState(false);
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<'all' | 'review' | 'shortlisted' | 'hired' | 'rejected'>('all');

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [previewAppId, setPreviewAppId] = useState<string | null>(null);

  // Action modals
  const [rejectAppId, setRejectAppId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [trialAppId, setTrialAppId] = useState<string | null>(null);
  const [trialAmount, setTrialAmount] = useState(150);
  const [trialInstructions, setTrialInstructions] = useState('');
  const [revisionAppId, setRevisionAppId] = useState<string | null>(null);
  const [revisionComment, setRevisionComment] = useState('');

  // Sync URL param ?gig= when navigating from Manage Gigs
  useEffect(() => {
    const paramGig = searchParams.get('gig');
    if (paramGig && myGigIds.has(paramGig)) {
      setSelectedGigFilter(paramGig);
      window.setTimeout(() => {
        rankingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [searchParams, myGigIds]);

  // All ranked applicants across the client's gigs
  const allRankedApplicants = useMemo(
    () =>
      rankAllEmployerApplicants(
        myGigs,
        myApps,
        state.students,
        state.applications,
        state.gigs,
        state.skillProofs
      ),
    [myGigs, myApps, state.students, state.applications, state.gigs, state.skillProofs]
  );

  // Gig-specific ranked applicants for the Smart Applicant Ranking section
  const rankedForView = useMemo<RankedApplicantResult[]>(() => {
    if (selectedGigFilter === 'all') {
      return allRankedApplicants;
    }
    const targetGig = myGigs.find((g) => g.id === selectedGigFilter);
    if (!targetGig) return allRankedApplicants;
    return rankApplicantsForGig(
      targetGig,
      myApps,
      state.students,
      state.applications,
      state.gigs,
      state.skillProofs
    );
  }, [selectedGigFilter, myGigs, myApps, state.students, state.applications, state.gigs, state.skillProofs, allRankedApplicants]);

  // Recent applications sorted by appliedDate desc
  const recentRankedApps = useMemo(() => {
    return [...allRankedApplicants].sort((a, b) =>
      b.application.appliedDate.localeCompare(a.application.appliedDate)
    );
  }, [allRankedApplicants]);

  const filteredRecentApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    const list = recentRankedApps.filter((item) => {
      if (appStatusFilter === 'review') {
        if (!['Applied', 'Under Review', 'Submitted for Approval'].includes(item.application.status)) {
          return false;
        }
      } else if (appStatusFilter === 'shortlisted') {
        if (item.application.status !== 'Shortlisted') return false;
      } else if (appStatusFilter === 'hired') {
        if (!HIRED_STATUSES.has(item.application.status)) return false;
      } else if (appStatusFilter === 'rejected') {
        if (item.application.status !== 'Rejected') return false;
      }
      if (!q) return true;
      return (
        item.student.fullName.toLowerCase().includes(q) ||
        item.student.college.toLowerCase().includes(q) ||
        item.gig.title.toLowerCase().includes(q) ||
        item.primarySkill.toLowerCase().includes(q)
      );
    });
    return showAllApps ? list : list.slice(0, 5);
  }, [recentRankedApps, appSearch, appStatusFilter, showAllApps]);

  // Dashboard Summary KPIs (strictly derived from real state)
  const shortlistedCount = myApps.filter((a) => a.status === 'Shortlisted').length;
  const hiredStudentCount = new Set(
    myApps.filter((a) => HIRED_STATUSES.has(a.status)).map((a) => a.studentId)
  ).size;
  const pendingAppReviews = myApps.filter((a) =>
    ['Applied', 'Under Review', 'Submitted for Approval'].includes(a.status)
  ).length;
  const pendingSkillProofs = state.skillProofs.filter((sp) => sp.reviewDecision === 'Pending').length;
  const totalPendingReviews = pendingAppReviews + pendingSkillProofs;

  const avgAppsPerGig =
    myGigs.length > 0 ? (myApps.length / myGigs.length).toFixed(1) : '0';
  const openGigRatio =
    myGigs.length > 0 ? Math.round((activeGigs.length / myGigs.length) * 100) : 0;
  const shortlistRate =
    myApps.length > 0 ? Math.round((shortlistedCount / myApps.length) * 100) : 0;

  const gigsWithApplicants = useMemo(() => {
    const countMap = new Map<string, number>();
    myApps.forEach((a) => countMap.set(a.gigId, (countMap.get(a.gigId) ?? 0) + 1));
    return myGigs.map((g) => ({ gig: g, count: countMap.get(g.id) ?? 0 }));
  }, [myGigs, myApps]);

  const activePreviewApplicant = useMemo(
    () =>
      previewAppId
        ? allRankedApplicants.find((r) => r.application.id === previewAppId) ?? null
        : null,
    [previewAppId, allRankedApplicants]
  );

  const toggleCompare = (appId: string) => {
    setCompareIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  };

  const openQuickCompare = () => {
    if (compareIds.length >= 2) {
      setCompareModalOpen(true);
      return;
    }
    const pool = rankedForView.length >= 2 ? rankedForView : allRankedApplicants;
    if (pool.length >= 2) {
      setCompareIds(pool.slice(0, Math.min(3, pool.length)).map((r) => r.application.id));
    }
    setCompareModalOpen(true);
  };

  const handleShortlist = (appId: string) => {
    updateApplicationStatus(appId, 'Shortlisted', 'Shortlisted from Smart Applicant Ranking.', 'employer');
  };

  const handleHire = (appId: string) => {
    updateApplicationStatus(appId, 'Selected', 'Selected for this gig!', 'employer');
  };

  const handleViewGigRanking = (gigId: string) => {
    setSelectedGigFilter(gigId);
    rankingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const greetingName = currentEmployer.employerName.trim().split(/\s+/)[0] || currentEmployer.companyName;
  const currentGigObj =
    selectedGigFilter !== 'all' ? myGigs.find((g) => g.id === selectedGigFilter) ?? null : null;

  const summaryCards = [
    {
      label: 'Total Gigs Posted',
      value: myGigs.length,
      sub: `${currentEmployer.completedGigsCount} all-time completed`,
      icon: Briefcase,
      accent: false,
    },
    {
      label: 'Active Gigs',
      value: activeGigs.length,
      sub: myGigs.length > 0 ? `${openGigRatio}% of posted gigs` : 'No gigs yet',
      icon: FolderOpen,
      accent: false,
    },
    {
      label: 'Total Applications',
      value: myApps.length,
      sub: `${avgAppsPerGig} avg per gig`,
      icon: Users,
      accent: false,
    },
    {
      label: 'Shortlisted',
      value: shortlistedCount,
      sub: myApps.length > 0 ? `${shortlistRate}% of applicants` : 'None shortlisted',
      icon: Star,
      accent: shortlistedCount > 0,
    },
    {
      label: 'Hired Students',
      value: hiredStudentCount,
      sub: `${myApps.filter((a) => HIRED_STATUSES.has(a.status)).length} active/past hires`,
      icon: CheckCircle2,
      accent: false,
    },
    {
      label: 'Pending Reviews',
      value: totalPendingReviews,
      sub: `${pendingAppReviews} apps · ${pendingSkillProofs} SkillProof`,
      icon: Clock,
      accent: totalPendingReviews > 0,
    },
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* 1. Welcome Message & Client Profile */}
      <section className="surface-card rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <Avatar
            src={currentEmployer.avatarUrl}
            name={currentEmployer.companyName}
            size="xl"
          />
          <div className="min-w-0 space-y-1">
            <div className="text-xs text-muted-ink">
              {currentEmployer.verificationStatus.replace(' (Demo)', '')} · {currentEmployer.industry} · {currentEmployer.location}
            </div>
            <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-primary-ink text-balance">
              Welcome back, {greetingName}
            </h2>
            <p className="text-sm text-secondary-ink max-w-2xl">
              {currentEmployer.companyName} hiring workspace — review ranked applicants, compare verified skills, and manage your posted gigs in one place.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/employer/skillproof')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            SkillProof Queue ({pendingSkillProofs})
          </button>
          <button
            type="button"
            onClick={() => navigate('/employer/post')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <PlusSquare className="w-4 h-4" />
            Post a Gig
          </button>
        </div>
      </section>

      {/* 2. Dashboard Summary Cards */}
      <section aria-label="Dashboard summary" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="surface-card rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-secondary-ink truncate">
                  {card.label}
                </span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    card.accent ? 'text-brand' : 'text-muted-ink'
                  }`}
                />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold num-tabular text-primary-ink leading-none">
                  {card.value}
                </div>
                <div className="text-[11px] text-muted-ink mt-2 truncate">
                  {card.sub}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. Active Gigs Overview */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-primary-ink">Active Gigs Overview</h3>
            <p className="text-xs text-secondary-ink mt-0.5">
              Select a gig to inspect its dedicated applicant ranking below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/employer/gigs')}
            className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            Manage all gigs <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {activeGigs.length === 0 ? (
          <div className="surface-card rounded-xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-primary-ink">No active gigs right now</div>
              <p className="text-xs text-secondary-ink">
                Post a gig to start receiving skill-matched student applications.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {myGigs.length === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    loginAsEmployer('emp-kinetix');
                  }}
                  className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                >
                  Load Demo Data
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/employer/post')}
                className="px-4 py-2 rounded-lg btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Post Your First Gig
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeGigs.map((gig) => {
              const appCount = myApps.filter((a) => a.gigId === gig.id).length;
              const isSelected = selectedGigFilter === gig.id;
              return (
                <div
                  key={gig.id}
                  className={`rounded-xl p-5 border flex flex-col justify-between gap-4 transition-colors ${
                    isSelected
                      ? 'accent-surface'
                      : 'surface-card hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                      <span className="truncate">{gig.category}</span>
                      <span className="num-tabular shrink-0">{gig.status}</span>
                    </div>
                    <h4 className="text-base font-bold text-primary-ink truncate">
                      {gig.title}
                    </h4>
                    <p className="text-xs text-secondary-ink truncate">
                      {gig.requiredSkills.join(' · ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t divider-hairline text-xs">
                    <div className="space-y-0.5">
                      <div className="font-bold num-tabular text-primary-ink">
                        {formatINR(gig.payment)}
                      </div>
                      <div className="text-[11px] text-muted-ink num-tabular">
                        {appCount} applicant{appCount === 1 ? '' : 's'} · Due {formatShortDate(gig.deadline)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleViewGigRanking(gig.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'border divider-hairline text-primary-ink hover:border-[var(--accent-border)] hover:text-brand'
                      }`}
                    >
                      {isSelected ? 'Viewing Ranking' : 'View Ranking'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. SMART APPLICANT RANKING */}
      <section
        ref={rankingSectionRef}
        id="smart-ranking"
        className="space-y-5 scroll-mt-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-brand flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>Weighted Skill-Based Matching</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-primary-ink">
              Smart Applicant Ranking
            </h3>
            <p className="text-xs text-secondary-ink">
              Skill {RANKING_WEIGHTS.skill}% · Experience {RANKING_WEIGHTS.experience}% · SkillProof {RANKING_WEIGHTS.skillProof}% · Hiring Record {RANKING_WEIGHTS.hiringRecord}% · Reliability {RANKING_WEIGHTS.reliability}%
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="sr-only" htmlFor="ranking-gig-select">
              Filter ranking by gig
            </label>
            <select
              id="ranking-gig-select"
              value={selectedGigFilter}
              onChange={(e) => setSelectedGigFilter(e.target.value)}
              className="px-3.5 py-2 text-xs font-medium rounded-xl bg-[var(--bg-surface)] border divider-hairline text-primary-ink focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
            >
              <option value="all">All Posted Gigs ({myApps.length})</option>
              {gigsWithApplicants.map(({ gig, count }) => (
                <option key={gig.id} value={gig.id}>
                  {gig.title} ({count})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={openQuickCompare}
              disabled={allRankedApplicants.length < 2}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border divider-hairline bg-[var(--bg-surface)] text-xs font-semibold text-primary-ink hover:border-[var(--accent-border)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap transition-colors"
            >
              <Columns2 className="w-3.5 h-3.5" />
              Compare Applicants{compareIds.length > 0 ? ` (${compareIds.length})` : ''}
            </button>
          </div>
        </div>

        {/* Interactive Gig Filter Tabs */}
        {gigsWithApplicants.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedGigFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                selectedGigFilter === 'all'
                  ? 'btn-ink'
                  : 'bg-[var(--bg-subtle)] text-secondary-ink hover:text-primary-ink'
              }`}
            >
              All Gigs ({myApps.length})
            </button>
            {gigsWithApplicants.map(({ gig, count }) => (
              <button
                key={gig.id}
                type="button"
                onClick={() => setSelectedGigFilter(gig.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  selectedGigFilter === gig.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-subtle)] text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {gig.title} ({count})
              </button>
            ))}
          </div>
        )}

        {/* Gig Context Strip when filtered to a single gig */}
        {currentGigObj && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary-ink pb-2 border-b divider-hairline">
            <div>
              Ranking for <strong className="text-primary-ink">{currentGigObj.title}</strong> · Required skills: {currentGigObj.requiredSkills.join(', ')} · Min level: {currentGigObj.minProficiency}
            </div>
            <div className="text-muted-ink num-tabular">
              Budget {formatINR(currentGigObj.payment)} · {currentGigObj.workMode}
            </div>
          </div>
        )}

        {/* Ranked Applicant Rows */}
        {rankedForView.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center space-y-2">
            <div className="text-sm font-semibold text-primary-ink">
              No applicants for this gig yet
            </div>
            <p className="text-xs text-secondary-ink">
              Once students apply, they will be automatically ranked here using skill compatibility, SkillProof evidence, and platform history.
            </p>
            {selectedGigFilter !== 'all' && myApps.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedGigFilter('all')}
                className="mt-2 px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                Show All Ranked Applicants
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {rankedForView.map((item) => {
              const isSelected = compareIds.includes(item.application.id);
              const isTop = Boolean(item.isTopRanked);
              const rankText = String(item.rank).padStart(2, '0');
              const canShortlist = ['Applied', 'Under Review'].includes(item.application.status);
              const canHire = ['Applied', 'Under Review', 'Shortlisted'].includes(item.application.status);
              const canReject = ['Applied', 'Under Review', 'Shortlisted'].includes(item.application.status);
              const factorList = [
                item.factors.skill,
                item.factors.experience,
                item.factors.skillProof,
                item.factors.hiringRecord,
                item.factors.reliability,
              ];

              return (
                <div
                  key={item.application.id}
                  className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                    isTop
                      ? 'accent-surface'
                      : 'surface-card hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                    {/* Left: Rank, Checkbox, Avatar, Identity */}
                    <div className="flex items-start gap-3.5 sm:gap-4 min-w-0 flex-1">
                      <div className="flex flex-col items-center gap-2.5 shrink-0 pt-0.5">
                        <span
                          className={`text-xl font-bold num-tabular leading-none ${
                            isTop
                              ? 'text-brand'
                              : 'text-muted-ink'
                          }`}
                        >
                          {rankText}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.application.id)}
                          aria-label={`Select ${item.student.fullName} for comparison`}
                          title="Compare applicant"
                          className={`w-5 h-5 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                              : 'border-[var(--border-strong)] hover:border-[var(--accent-primary)]'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <Avatar
                        src={item.student.avatarUrl}
                        name={item.student.fullName}
                        size="lg"
                      />

                      <div className="min-w-0 space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <button
                            type="button"
                            onClick={() => setPreviewAppId(item.application.id)}
                            className="text-base font-bold text-primary-ink hover:text-brand text-left cursor-pointer transition-colors"
                          >
                            {item.student.fullName}
                          </button>
                          {isTop && (
                            <span className="text-xs font-semibold text-brand">
                              · Top Ranked
                            </span>
                          )}
                          <ApplicationStatusText status={item.application.status} />
                        </div>

                        <div className="text-xs text-secondary-ink">
                          {item.student.college} · Primary skill: <span className="text-primary-ink font-medium">{item.primarySkill}</span>
                          {selectedGigFilter === 'all' && (
                            <span> · For <span className="text-primary-ink font-medium">{item.gig.title}</span></span>
                          )}
                        </div>

                        <div className="text-xs text-muted-ink">
                          {item.hiringSummary.hasHiringHistory
                            ? `${item.hiringSummary.completedGigs} completed gig${item.hiringSummary.completedGigs === 1 ? '' : 's'}`
                            : 'No Previous Hiring History'}
                          {item.achievements.length > 0 && (
                            <span> · {item.achievements.join(' · ')}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Overall Match Score */}
                    <div className="flex items-baseline lg:flex-col lg:items-end justify-between gap-1 shrink-0 pl-10 lg:pl-0">
                      <span className="text-xs text-muted-ink">Overall Match</span>
                      <span
                        className={`text-3xl font-bold num-tabular leading-none ${
                          isTop
                            ? 'text-brand'
                            : 'text-primary-ink'
                        }`}
                      >
                        {item.overallMatch}%
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Factor Bars (5 Weighted Factors) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-5 gap-y-3 mt-5 pt-4 border-t divider-hairline">
                    {factorList.map((f) => (
                      <div key={f.key} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-secondary-ink truncate">
                            {f.label.replace(' & Completion', '').replace(' & Ratings', '')}
                          </span>
                          <span
                            className={`num-tabular shrink-0 ${
                              f.score !== null
                                ? 'font-semibold text-primary-ink'
                                : 'text-muted-ink'
                            }`}
                          >
                            {f.score !== null ? `${f.score}%` : 'No data'}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                          {f.score !== null && (
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${f.score}%`,
                                backgroundColor:
                                  isTop && f.key === 'skill'
                                    ? 'var(--accent-primary)'
                                    : f.score >= 85
                                    ? 'var(--accent-primary)'
                                    : 'var(--text-primary)',
                              }}
                            />
                          )}
                        </div>
                        <div className="text-[10px] text-muted-ink truncate" title={f.note}>
                          {f.note}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3.5 border-t divider-hairline">
                    <span className="text-[11px] text-muted-ink">{item.scoringNote}</span>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewAppId(item.application.id)}
                        className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap transition-colors"
                      >
                        View Profile
                      </button>
                      {canShortlist && (
                        <button
                          type="button"
                          onClick={() => handleShortlist(item.application.id)}
                          className="px-3.5 py-1.5 rounded-lg btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Shortlist
                        </button>
                      )}
                      {canHire && (
                        <button
                          type="button"
                          onClick={() => handleHire(item.application.id)}
                          className="px-3.5 py-1.5 rounded-lg btn-ink text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Hire
                        </button>
                      )}
                      {canReject && (
                        <button
                          type="button"
                          onClick={() => setRejectAppId(item.application.id)}
                          className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink hover:text-[var(--status-danger)] hover:border-[var(--status-danger)]/40 cursor-pointer whitespace-nowrap transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Recent Applications (Integrated directly into Overview) */}
      <section id="recent-applications" className="surface-card rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b divider-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-primary-ink">
              Recent Applications ({myApps.length})
            </h3>
            <p className="text-xs text-secondary-ink mt-0.5">
              Latest applicants across your posted gigs with quick hiring and review actions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted-ink absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="Search applicant or gig..."
                className="w-52 pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink placeholder:text-muted-ink focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAllApps((v) => !v)}
              className="text-xs font-semibold text-brand hover:underline cursor-pointer whitespace-nowrap"
            >
              {showAllApps ? 'Show Latest 5' : `View All Applications (${myApps.length})`}
            </button>
          </div>
        </div>

        {/* Status Filter Strip */}
        <div className="px-5 sm:px-6 py-3 border-b divider-hairline flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'review', label: 'Needs Review' },
              { id: 'shortlisted', label: 'Shortlisted' },
              { id: 'hired', label: 'Hired' },
              { id: 'rejected', label: 'Rejected' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAppStatusFilter(tab.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                appStatusFilter === tab.id
                  ? 'btn-ink'
                  : 'text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredRecentApps.length === 0 ? (
          <div className="p-10 text-center text-sm text-secondary-ink">
            No applications match your current filter.
          </div>
        ) : (
          <div className="divide-y divider-hairline">
            {filteredRecentApps.map((item) => {
              const canShortlist = ['Applied', 'Under Review'].includes(item.application.status);
              const canHire = ['Applied', 'Under Review', 'Shortlisted'].includes(item.application.status);
              const canReject = ['Applied', 'Under Review', 'Shortlisted'].includes(item.application.status);
              const hasDeliverable = item.application.status === 'Submitted for Approval';

              return (
                <div
                  key={item.application.id}
                  className="px-5 sm:px-6 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 hover:bg-[var(--bg-subtle)]/35 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <Avatar
                      src={item.student.avatarUrl}
                      name={item.student.fullName}
                      size="md"
                    />
                    <div className="min-w-0 space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <button
                          type="button"
                          onClick={() => setPreviewAppId(item.application.id)}
                          className="text-sm font-bold text-primary-ink hover:text-brand cursor-pointer text-left"
                        >
                          {item.student.fullName}
                        </button>
                        <ApplicationStatusText status={item.application.status} />
                      </div>
                      <div className="text-xs text-secondary-ink">
                        {item.student.college} · Primary skill: <span className="text-primary-ink font-medium">{item.primarySkill}</span> · Applied for <span className="text-primary-ink font-medium">{item.gig.title}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-ink">
                        <span className="num-tabular font-semibold text-brand">
                          {item.factors.skill.score ?? 0}% skill match
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="num-tabular">
                          {item.hiringSummary.completedGigs} completed gig{item.hiringSummary.completedGigs === 1 ? '' : 's'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.hiringSummary.hasHiringHistory
                            ? `Previous history: ${item.hiringSummary.totalHired} hired`
                            : 'No Previous Hiring History'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="num-tabular">
                          Applied {formatShortDate(item.application.appliedDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 pl-13 xl:pl-0">
                    <button
                      type="button"
                      onClick={() => setPreviewAppId(item.application.id)}
                      className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                    >
                      View Profile
                    </button>
                    {hasDeliverable && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            approveDeliverable(
                              item.application.id,
                              'Deliverable meets all acceptance criteria.'
                            )
                          }
                          className="px-3 py-1.5 rounded-lg btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Approve Work
                        </button>
                        <button
                          type="button"
                          onClick={() => setRevisionAppId(item.application.id)}
                          className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink hover:text-primary-ink cursor-pointer whitespace-nowrap"
                        >
                          Request Revision
                        </button>
                      </>
                    )}
                    {canShortlist && (
                      <button
                        type="button"
                        onClick={() => handleShortlist(item.application.id)}
                        className="px-3 py-1.5 rounded-lg btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Shortlist
                      </button>
                    )}
                    {canHire && (
                      <button
                        type="button"
                        onClick={() => handleHire(item.application.id)}
                        className="px-3 py-1.5 rounded-lg btn-ink text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Hire
                      </button>
                    )}
                    {canReject && (
                      <button
                        type="button"
                        onClick={() => setRejectAppId(item.application.id)}
                        className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink hover:text-[var(--status-danger)] hover:border-[var(--status-danger)]/40 cursor-pointer whitespace-nowrap"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. Applicant Comparison Shortcut */}
      <section className="rounded-2xl bg-[#0D0D10] text-[#F4F4F5] border border-white/[0.08] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold">Compare Top Candidates Side by Side</h3>
          <p className="text-xs text-[#B6B6BF] max-w-xl">
            {compareIds.length >= 2
              ? `${compareIds.length} applicants selected. Open the comparison table to evaluate skills, SkillProof quality, and real hiring history.`
              : 'Evaluate skill compatibility, SkillProof evidence, completion records, and client feedback side by side before finalizing your hire.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-3 py-2 rounded-lg text-xs font-medium text-[#B6B6BF] hover:text-white cursor-pointer whitespace-nowrap"
            >
              Clear ({compareIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={openQuickCompare}
            disabled={allRankedApplicants.length < 2}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-brand text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Columns2 className="w-4 h-4" />
            Compare Applicants
          </button>
        </div>
      </section>

      {/* 7. Quick Hiring Actions */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-primary-ink">Quick Hiring Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Post a New Gig',
              desc: 'Create a project brief and required skill list.',
              icon: PlusSquare,
              to: '/employer/post',
            },
            {
              title: 'Review SkillProofs',
              desc: `${pendingSkillProofs} submission${pendingSkillProofs === 1 ? '' : 's'} waiting for scoring.`,
              icon: ShieldCheck,
              to: '/employer/skillproof',
            },
            {
              title: 'Manage Posted Gigs',
              desc: 'Edit budgets, deadlines, and gig status.',
              icon: ClipboardList,
              to: '/employer/gigs',
            },
            {
              title: 'Payments & Payouts',
              desc: 'Track approved work and simulated payouts.',
              icon: Wallet,
              to: '/employer/payments',
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.title}
                type="button"
                onClick={() => navigate(action.to)}
                className="surface-card rounded-xl p-4 text-left flex items-start gap-3 hover:border-[var(--accent-border)] transition-colors cursor-pointer group"
              >
                <Icon className="w-5 h-5 text-brand shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-primary-ink group-hover:text-brand transition-colors">
                    {action.title}
                  </div>
                  <div className="text-xs text-muted-ink mt-0.5">{action.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Slide-over Applicant Profile Preview Panel */}
      <ApplicantProfilePanel
        applicant={activePreviewApplicant}
        onClose={() => setPreviewAppId(null)}
        onShortlist={handleShortlist}
        onHire={handleHire}
        onReject={(id) => {
          setPreviewAppId(null);
          setRejectAppId(id);
        }}
        onRequestTrial={(id) => {
          setPreviewAppId(null);
          setTrialAppId(id);
        }}
        onApproveDeliverable={(id) =>
          approveDeliverable(id, 'Deliverable meets all acceptance criteria.')
        }
        onRequestRevision={(id) => {
          setPreviewAppId(null);
          setRevisionAppId(id);
        }}
        onAddToCompare={toggleCompare}
        isSelectedForCompare={
          activePreviewApplicant
            ? compareIds.includes(activePreviewApplicant.application.id)
            : false
        }
      />

      {/* Side-by-Side Applicant Comparison Modal */}
      <ApplicantCompareModal
        open={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        allApplicants={allRankedApplicants}
        selectedIds={compareIds}
        onToggleId={toggleCompare}
        onViewProfile={(id) => setPreviewAppId(id)}
        onShortlist={handleShortlist}
        onHire={handleHire}
      />

      {/* Reject with Feedback Modal */}
      <Modal
        open={Boolean(rejectAppId)}
        onClose={() => setRejectAppId(null)}
        title="Reject Applicant with Feedback"
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!rejectAppId || !rejectReason.trim()) return;
            rejectApplication(rejectAppId, rejectReason.trim());
            setRejectAppId(null);
            setRejectReason('');
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">
              Constructive reason *
            </span>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Share brief, helpful feedback so the student knows what to strengthen."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t divider-hairline">
            <button
              type="button"
              onClick={() => setRejectAppId(null)}
              className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg btn-brand text-xs font-semibold cursor-pointer"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>

      {/* Request Paid Trial Modal */}
      <Modal
        open={Boolean(trialAppId)}
        onClose={() => setTrialAppId(null)}
        title="Request a Paid Skill Trial"
        subtitle="Client-specific trial assignments must be clearly paid."
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!trialAppId || !trialInstructions.trim()) return;
            requestPaidTrial(trialAppId, Number(trialAmount) || 150, trialInstructions.trim());
            setTrialAppId(null);
            setTrialInstructions('');
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">
              Trial compensation (₹)
            </span>
            <input
              type="number"
              min={50}
              step={25}
              value={trialAmount}
              onChange={(e) => setTrialAmount(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">
              Brief instructions *
            </span>
            <textarea
              rows={3}
              required
              value={trialInstructions}
              onChange={(e) => setTrialInstructions(e.target.value)}
              placeholder="Specify a short 30–45 minute sample task."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t divider-hairline">
            <button
              type="button"
              onClick={() => setTrialAppId(null)}
              className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg btn-brand text-xs font-semibold cursor-pointer"
            >
              Send Paid Trial
            </button>
          </div>
        </form>
      </Modal>

      {/* Request Revision Modal */}
      <Modal
        open={Boolean(revisionAppId)}
        onClose={() => setRevisionAppId(null)}
        title="Request Revisions"
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!revisionAppId || !revisionComment.trim()) return;
            requestRevision(revisionAppId, revisionComment.trim());
            setRevisionAppId(null);
            setRevisionComment('');
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">
              Revision details *
            </span>
            <textarea
              rows={3}
              required
              value={revisionComment}
              onChange={(e) => setRevisionComment(e.target.value)}
              placeholder="Clearly list specific changes needed against the agreed criteria."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t divider-hairline">
            <button
              type="button"
              onClick={() => setRevisionAppId(null)}
              className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg btn-ink text-xs font-semibold cursor-pointer"
            >
              Request Revision
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
