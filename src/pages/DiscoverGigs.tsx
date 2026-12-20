import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { Avatar } from '../components/Avatar';
import { SKILL_GROUPS } from '../data/skills';
import { EmployerProfile, Gig, GigLevel, SkillCategory } from '../types';
import { formatINR, formatShortDate } from '../utils/format';
import { calculateGigMatch } from '../utils/matching';
import { ClientHiringHistorySection } from '../components/ClientHiringHistorySection';

export const DiscoverGigs: React.FC = () => {
  const { state, currentStudent, applyToGig } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'all' | 'beginner'>(
    searchParams.get('tab') === 'beginner' ? 'beginner' : 'all'
  );
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [modeFilter, setModeFilter] = useState<string>('All');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [minPay, setMinPay] = useState<number>(0);
  const [maxHours, setMaxHours] = useState<number>(20);
  const [deadlineFilter, setDeadlineFilter] = useState<string>('All');
  const [beginnerOnly, setBeginnerOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [selectedGigId, setSelectedGigId] = useState<string | null>(searchParams.get('gig'));
  const [trustEmployer, setTrustEmployer] = useState<EmployerProfile | null>(null);
  const [applyModalGig, setApplyModalGig] = useState<Gig | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [selectedProofIds, setSelectedProofIds] = useState<string[]>([]);

  useEffect(() => {
    const gigParam = searchParams.get('gig');
    if (gigParam) setSelectedGigId(gigParam);
    const tabParam = searchParams.get('tab');
    if (tabParam === 'beginner') setActiveTab('beginner');
    const qParam = searchParams.get('q');
    if (qParam !== null) setSearch(qParam);
  }, [searchParams]);

  const completedGigIds = useMemo(
    () =>
      state.applications
        .filter((a) => a.studentId === currentStudent.id && a.status === 'Paid')
        .map((a) => a.gigId),
    [state.applications, currentStudent.id]
  );

  const mySkillProofs = useMemo(
    () => state.skillProofs.filter((sp) => sp.studentId === currentStudent.id),
    [state.skillProofs, currentStudent.id]
  );

  const myAppliedGigIds = useMemo(
    () =>
      new Set(
        state.applications
          .filter((a) => a.studentId === currentStudent.id)
          .map((a) => a.gigId)
      ),
    [state.applications, currentStudent.id]
  );

  const totalPaid = useMemo(
    () =>
      state.payments
        .filter((p) => p.studentId === currentStudent.id && p.status === 'Paid')
        .reduce((sum, p) => sum + p.amount, 0),
    [state.payments, currentStudent.id]
  );

  const pendingPayments = useMemo(
    () =>
      state.payments
        .filter((p) => p.studentId === currentStudent.id && p.status !== 'Paid' && p.status !== 'Disputed')
        .reduce((sum, p) => sum + p.amount, 0),
    [state.payments, currentStudent.id]
  );

  const filteredGigs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    return state.gigs
      .filter((g) => g.status === 'Open')
      .map((gig) => ({
        gig,
        match: calculateGigMatch(currentStudent, gig, state.skillProofs, completedGigIds),
        employer: state.employers.find((e) => e.id === gig.employerId),
        applicantCount: state.applications.filter((a) => a.gigId === gig.id).length,
      }))
      .filter(({ gig, employer }) => {
        if (activeTab === 'beginner' && !gig.beginnerFriendly) return false;
        if (beginnerOnly && !gig.beginnerFriendly) return false;
        if (categoryFilter !== 'All' && gig.category !== (categoryFilter as SkillCategory)) return false;
        if (modeFilter !== 'All' && gig.workMode !== modeFilter) return false;
        if (levelFilter !== 'All' && gig.level !== (levelFilter as GigLevel)) return false;
        if (typeFilter === 'Individual' && gig.isTeamGig) return false;
        if (typeFilter === 'Team' && !gig.isTeamGig) return false;
        if (gig.payment < minPay) return false;
        if (gig.estimatedHours > maxHours) return false;
        if (loc && !gig.location.toLowerCase().includes(loc)) return false;
        if (deadlineFilter === 'This week') {
          const days = Math.round(
            (new Date(`${gig.deadline}T00:00:00`).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          );
          if (days > 7) return false;
        }
        if (q) {
          const hay = `${gig.title} ${gig.description} ${gig.requiredSkills.join(' ')} ${employer?.companyName ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.match.score - a.match.score);
  }, [
    state.gigs,
    state.employers,
    state.skillProofs,
    state.applications,
    currentStudent,
    completedGigIds,
    activeTab,
    beginnerOnly,
    categoryFilter,
    modeFilter,
    levelFilter,
    typeFilter,
    minPay,
    maxHours,
    locationFilter,
    deadlineFilter,
    search,
  ]);

  const selectedEntry = selectedGigId
    ? filteredGigs.find((x) => x.gig.id === selectedGigId) ??
      (() => {
        const g = state.gigs.find((x) => x.id === selectedGigId);
        if (!g) return undefined;
        return {
          gig: g,
          match: calculateGigMatch(currentStudent, g, state.skillProofs, completedGigIds),
          employer: state.employers.find((e) => e.id === g.employerId),
          applicantCount: state.applications.filter((a) => a.gigId === g.id).length,
        };
      })()
    : undefined;

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setModeFilter('All');
    setLevelFilter('All');
    setTypeFilter('All');
    setLocationFilter('');
    setMinPay(0);
    setMaxHours(20);
    setDeadlineFilter('All');
    setBeginnerOnly(false);
  };

  const handleOpenApply = (gig: Gig) => {
    setApplyModalGig(gig);
    setCoverNote('');
    setSelectedProofIds([]);
  };

  const handleSubmitApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyModalGig) return;
    const ok = applyToGig(
      applyModalGig.id,
      coverNote.trim() || `Interested in ${applyModalGig.title}. Available within the requested hours.`,
      selectedProofIds
    );
    if (ok) {
      setApplyModalGig(null);
      setSelectedGigId(null);
    }
  };

  const toggleProofSelection = (id: string) => {
    setSelectedProofIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      {/* Top tab & search bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border divider-hairline">
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setSearchParams({});
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
              activeTab === 'all' ? 'bg-[#D71920] text-white' : 'text-secondary-ink hover:text-primary-ink'
            }`}
          >
            All Skill-Matched Gigs
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('beginner');
              setSearchParams({ tab: 'beginner' });
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'beginner' ? 'bg-[#D71920] text-white' : 'text-secondary-ink hover:text-primary-ink'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Beginner-Friendly
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-muted-ink absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gigs, skills, employers..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[var(--bg-surface)] border divider-hairline text-primary-ink"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border divider-hairline bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-semibold text-primary-ink cursor-pointer whitespace-nowrap"
          >
            <Filter className="w-3.5 h-3.5" /> Filters
          </button>
        </div>
      </div>

      {/* Beginner-friendly banner */}
      {activeTab === 'beginner' && (
        <div className="surface-card rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-primary-ink">Skill-Ready Beginner Opportunities</h2>
              <p className="text-sm text-secondary-ink mt-1">
                These projects welcome students building professional portfolios. Use coursework, club projects, or practice samples as supporting SkillProof evidence.
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-ink">Confirmed earned (paid)</div>
              <div className="text-2xl font-bold num-tabular text-primary-ink">
                {formatINR(totalPaid)}
              </div>
              <div className="text-[11px] text-[#D71920] dark:text-[#FF3038] num-tabular">
                Pending (excluded): {formatINR(pendingPayments)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t divider-hairline text-xs">
            <div>
              <div className="font-semibold text-primary-ink">1. Starter Gigs</div>
              <p className="text-secondary-ink mt-1">Small, clearly scoped tasks requiring zero prior job history.</p>
            </div>
            <div>
              <div className="font-semibold text-primary-ink">2. Skill-Based Gigs</div>
              <p className="text-secondary-ink mt-1">Basic work samples or reviewed SkillProof demos qualify you.</p>
            </div>
            <div>
              <div className="font-semibold text-primary-ink">3. Professional Gigs</div>
              <p className="text-secondary-ink mt-1">Higher-scope gigs preferring completed paid work history.</p>
            </div>
          </div>

          {/* Practice Arena link strip */}
          <div className="pt-4 border-t divider-hairline flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-semibold text-primary-ink">Want to practice before applying?</h3>
              <p className="text-[11px] text-muted-ink mt-0.5">
                Build real capability samples in the independent Practice Arena — separate from paid client gigs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/practice')}
              className="px-4 py-2 rounded-lg border divider-hairline hover:border-[#D71920] text-xs font-semibold text-[#D71920] dark:text-[#FF3038] cursor-pointer whitespace-nowrap"
            >
              Open Practice Arena →
            </button>
          </div>
        </div>
      )}

      {/* Filter panel */}
      {showFilters && (
        <div className="surface-card rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Skill category</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              <option value="All">All categories</option>
              {SKILL_GROUPS.map((g) => (
                <option key={g.category} value={g.category}>{g.category}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Work mode</span>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              <option value="All">Remote & On-site</option>
              <option value="Remote">Remote only</option>
              <option value="On-site">On-site only</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Opportunity level</span>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              <option value="All">All levels</option>
              <option value="starter">Starter Gigs</option>
              <option value="skill-based">Skill-Based Gigs</option>
              <option value="professional">Professional Gigs</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Gig format</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              <option value="All">Individual & Team</option>
              <option value="Individual">Individual</option>
              <option value="Team">Team-based</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Location contains</span>
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Bengaluru, Remote..."
              className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Min payment: {formatINR(minPay)}</span>
            <input
              type="range"
              min={0}
              max={2000}
              step={100}
              value={minPay}
              onChange={(e) => setMinPay(Number(e.target.value))}
              className="w-full accent-[#D71920] mt-1.5"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Max hours: {maxHours}h</span>
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={maxHours}
              onChange={(e) => setMaxHours(Number(e.target.value))}
              className="w-full accent-[#D71920] mt-1.5"
            />
          </label>
          <div className="flex flex-col justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-primary-ink cursor-pointer">
              <input
                type="checkbox"
                checked={beginnerOnly}
                onChange={(e) => setBeginnerOnly(e.target.checked)}
                className="accent-[#D71920]"
              />
              Beginner-friendly only
            </label>
            <div className="flex items-center gap-2">
              <select
                value={deadlineFilter}
                onChange={(e) => setDeadlineFilter(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              >
                <option value="All">Any deadline</option>
                <option value="This week">Due in 7 days</option>
              </select>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer whitespace-nowrap"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-secondary-ink">
        <span>
          Showing <strong className="text-primary-ink num-tabular">{filteredGigs.length}</strong> opportunities sorted by match score
        </span>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
        >
          Update my {currentStudent.skills.length} skills →
        </button>
      </div>

      {/* Gig cards grid */}
      {filteredGigs.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-primary-ink">No gigs match your current filters</p>
          <p className="text-sm text-secondary-ink">Try clearing filters or increasing your max hours range.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 rounded-lg bg-[#D71920] text-white text-xs font-semibold cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredGigs.map(({ gig, match, employer, applicantCount }) => {
            const alreadyApplied = myAppliedGigIds.has(gig.id);
            return (
              <article
                key={gig.id}
                className="surface-card rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#D71920]/60 transition-colors"
              >
                <div className="space-y-3">
                  {/* Quiet kicker metadata (no pills!) */}
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                    <span className="truncate">
                      {gig.level === 'starter'
                        ? 'Starter Gig'
                        : gig.level === 'skill-based'
                          ? 'Skill-Based'
                          : 'Professional'}
                      {' · '}
                      {gig.isTeamGig ? `Team (${gig.teamSize})` : 'Individual'}
                    </span>
                    <span className="font-semibold text-[#D71920] dark:text-[#FF3038] num-tabular shrink-0">
                      {match.score}% match
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-primary-ink leading-snug">
                      {gig.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => employer && setTrustEmployer(employer)}
                      className="text-xs text-secondary-ink hover:text-[#D71920] mt-1 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Building2 className="w-3 h-3" />
                      <span>{employer?.companyName ?? 'Employer'}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        · {employer?.verificationStatus}
                      </span>
                    </button>
                  </div>

                  <p className="text-xs text-secondary-ink line-clamp-2 leading-relaxed">
                    {gig.description}
                  </p>

                  <div className="text-xs text-muted-ink">
                    <span className="text-primary-ink font-medium">Skills:</span>{' '}
                    {gig.requiredSkills.join(' · ')}
                  </div>

                  <div className="grid grid-cols-2 gap-y-1.5 text-xs text-secondary-ink pt-2 border-t divider-hairline">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-muted-ink" />
                      <span className="truncate">{gig.workMode === 'Remote' ? 'Remote' : gig.location}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 num-tabular">
                      <Clock className="w-3.5 h-3.5 text-muted-ink" />
                      {gig.estimatedHours} hrs est.
                    </span>
                    <span className="inline-flex items-center gap-1.5 num-tabular">
                      <Calendar className="w-3.5 h-3.5 text-muted-ink" />
                      Due {formatShortDate(gig.deadline)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 num-tabular">
                      <Users className="w-3.5 h-3.5 text-muted-ink" />
                      {applicantCount} applied
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t divider-hairline flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-bold num-tabular text-primary-ink">
                      {formatINR(gig.payment)}
                    </div>
                    <div className="text-[11px] text-muted-ink">
                      {gig.beginnerFriendly ? 'Beginner eligible' : `${gig.minProficiency} preferred`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedGigId(gig.id)}
                      className="px-3 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                    >
                      Details
                    </button>
                    {alreadyApplied ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenApply(gig)}
                        className="px-3.5 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Gig Details & Explainable Match Modal */}
      <Modal
        open={Boolean(selectedEntry)}
        onClose={() => {
          setSelectedGigId(null);
          if (searchParams.has('gig')) {
            searchParams.delete('gig');
            setSearchParams(searchParams);
          }
        }}
        title={selectedEntry?.gig.title ?? ''}
        subtitle={
          selectedEntry
            ? `${selectedEntry.employer?.companyName ?? 'Employer'} · ${selectedEntry.gig.workMode} · ${formatINR(selectedEntry.gig.payment)}`
            : undefined
        }
        maxWidth="xl"
      >
        {selectedEntry && (
          <div className="space-y-6">
            {/* Explainable Match Breakdown */}
            <div className="surface-subtle rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-primary-ink">Why this gig matches you</h4>
                <span className="text-lg font-bold num-tabular text-[#D71920] dark:text-[#FF3038]">
                  {selectedEntry.match.score}/100
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-muted-ink">Skills (40%)</span>
                  <div className="font-semibold num-tabular text-primary-ink">{selectedEntry.match.skillScore}/40</div>
                </div>
                <div>
                  <span className="text-muted-ink">Proficiency & Proof (25%)</span>
                  <div className="font-semibold num-tabular text-primary-ink">{selectedEntry.match.proficiencyScore}/25</div>
                </div>
                <div>
                  <span className="text-muted-ink">Availability (15%)</span>
                  <div className="font-semibold num-tabular text-primary-ink">{selectedEntry.match.availabilityScore}/15</div>
                </div>
                <div>
                  <span className="text-muted-ink">Preferences (20%)</span>
                  <div className="font-semibold num-tabular text-primary-ink">{selectedEntry.match.preferenceScore}/20</div>
                </div>
              </div>
              <ul className="space-y-1 text-xs text-secondary-ink list-disc list-inside pt-2 border-t divider-hairline">
                {selectedEntry.match.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Eligibility: {selectedEntry.match.eligibilityNote}
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <h4 className="font-semibold text-primary-ink">Scope & Description</h4>
              <p className="text-secondary-ink leading-relaxed">{selectedEntry.gig.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <h4 className="font-semibold text-primary-ink mb-2">Deliverables</h4>
                <ul className="space-y-1.5 text-xs text-secondary-ink list-disc list-inside">
                  {selectedEntry.gig.deliverables.map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-primary-ink mb-2">Acceptance Criteria</h4>
                <ul className="space-y-1.5 text-xs text-secondary-ink list-disc list-inside">
                  {selectedEntry.gig.acceptanceCriteria.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
            </div>

            {selectedEntry.gig.isTeamGig && selectedEntry.gig.teamRoles && (
              <div className="pt-4 border-t divider-hairline space-y-2">
                <h4 className="text-sm font-semibold text-primary-ink">Team Roles & Pre-Agreed Payout Splits</h4>
                <div className="divide-y divider-hairline rounded-lg border divider-hairline overflow-hidden">
                  {selectedEntry.gig.teamRoles.map((r) => (
                    <div key={r.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-semibold text-primary-ink">{r.roleTitle}</span>
                        <span className="text-muted-ink ml-2">· {r.requiredSkill}</span>
                        <p className="text-secondary-ink mt-0.5">{r.responsibility}</p>
                      </div>
                      <span className="font-bold num-tabular text-primary-ink shrink-0">
                        {formatINR(r.payoutShare)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedEntry.employer && (
              <ClientHiringHistorySection
                employer={selectedEntry.employer}
                gigs={state.gigs}
                applications={state.applications}
                payments={state.payments}
                compact
              />
            )}

            <div className="pt-4 border-t divider-hairline flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-muted-ink">
                Review the client hiring history and deliverables carefully before applying.
              </div>
              <div className="flex items-center gap-2">
                {selectedEntry.gig.isTeamGig && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGigId(null);
                      navigate('/teams');
                    }}
                    className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    Open Team Missions
                  </button>
                )}
                {myAppliedGigIds.has(selectedEntry.gig.id) ? (
                  <button
                    type="button"
                    onClick={() => navigate('/applications')}
                    className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Track Application
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenApply(selectedEntry.gig)}
                    className="px-5 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Employer Trust Profile Modal */}
      <Modal
        open={Boolean(trustEmployer)}
        onClose={() => setTrustEmployer(null)}
        title={trustEmployer?.companyName ?? ''}
        subtitle={trustEmployer ? `${trustEmployer.industry} · ${trustEmployer.location}` : undefined}
        maxWidth="lg"
      >
        {trustEmployer && (
          <ClientHiringHistorySection
            employer={trustEmployer}
            gigs={state.gigs}
            applications={state.applications}
            payments={state.payments}
          />
        )}
      </Modal>

      {/* Apply Modal with SkillProof Evidence Attachment */}
      <Modal
        open={Boolean(applyModalGig)}
        onClose={() => setApplyModalGig(null)}
        title={`Apply — ${applyModalGig?.title ?? ''}`}
        subtitle={applyModalGig ? `Agreed payment: ${formatINR(applyModalGig.payment)} · ${applyModalGig.estimatedHours} hrs est.` : undefined}
        maxWidth="md"
      >
        {applyModalGig && (
          <form onSubmit={handleSubmitApply} className="space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-primary-ink block mb-1.5">
                Short note to employer
              </span>
              <textarea
                rows={3}
                required
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Explain how your skills, coursework, or schedule fit this task."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
            </label>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-primary-ink">
                  Attach SkillProof evidence (optional)
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/skillproof')}
                  className="text-xs text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
                >
                  + Add new proof
                </button>
              </div>
              {mySkillProofs.length === 0 ? (
                <p className="text-xs text-muted-ink surface-subtle rounded-lg p-3">
                  No SkillProof items yet. You can still apply as a beginner using your cover note.
                </p>
              ) : (
                <div className="space-y-2">
                  {mySkillProofs.map((sp) => {
                    const checked = selectedProofIds.includes(sp.id);
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => toggleProofSelection(sp.id)}
                        className={`w-full text-left p-3 rounded-lg border flex items-center justify-between gap-3 cursor-pointer ${
                          checked
                            ? 'bg-[#D71920]/12 border-[#D71920]'
                            : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-primary-ink truncate">{sp.title}</div>
                          <div className="text-[11px] text-muted-ink mt-0.5">
                            {sp.skillsDemonstrated.join(', ')} · {sp.status}
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#D71920] shrink-0">
                          {checked ? 'Attached' : 'Select'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t divider-hairline">
              <button
                type="button"
                onClick={() => setApplyModalGig(null)}
                className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Application
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
