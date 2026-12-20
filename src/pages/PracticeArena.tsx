import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
  Target,
  Trophy,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import {
  PRACTICE_ARENA_CATEGORIES,
  PRACTICE_CHALLENGES,
  PracticeChallenge,
} from '../data/skills';
import { PracticeSubmission } from '../types';
import { formatShortDate } from '../utils/format';

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'] as const;

export const PracticeArena: React.FC = () => {
  const {
    state,
    currentStudent,
    startPracticeChallenge,
    submitPracticeChallenge,
    addPracticeProofToPassport,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [levelFilter, setLevelFilter] = useState<(typeof LEVELS)[number]>('All');
  const [selectedChallenge, setSelectedChallenge] = useState<PracticeChallenge | null>(null);

  // Submission form state
  const [summaryNote, setSummaryNote] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [githubLink, setGithubLink] = useState('');
  const [supportingDocLink, setSupportingDocLink] = useState('');
  const [fileName, setFileName] = useState<string | undefined>();
  const [fileType, setFileType] = useState<PracticeSubmission['fileType']>('none');
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | undefined>();

  const mySubmissions = useMemo(
    () => (state.practiceSubmissions ?? []).filter((ps) => ps.studentId === currentStudent.id),
    [state.practiceSubmissions, currentStudent.id]
  );

  const submissionByChallenge = useMemo(() => {
    const map = new Map<string, PracticeSubmission>();
    mySubmissions.forEach((ps) => map.set(ps.challengeId, ps));
    return map;
  }, [mySubmissions]);

  const stats = useMemo(() => {
    const completed = mySubmissions.filter((s) => s.status === 'Reviewed' || s.status === 'Submitted').length;
    const inProgress = mySubmissions.filter((s) => s.status === 'In Progress').length;
    const submitted = mySubmissions.filter((s) => s.status === 'Submitted').length;
    const reviewed = mySubmissions.filter((s) => s.status === 'Reviewed').length;
    const badges = mySubmissions
      .map((s) => s.achievementBadge)
      .filter((b): b is string => Boolean(b));
    return { completed, inProgress, submitted, reviewed, badges };
  }, [mySubmissions]);

  const filteredChallenges = useMemo(() => {
    return PRACTICE_CHALLENGES.filter((c) => {
      if (categoryFilter !== 'All' && c.arenaCategory !== categoryFilter) return false;
      if (levelFilter !== 'All' && c.difficulty !== levelFilter) return false;
      return true;
    });
  }, [categoryFilter, levelFilter]);

  const openChallenge = (challenge: PracticeChallenge) => {
    const existing = submissionByChallenge.get(challenge.id);
    setSummaryNote(existing?.summaryNote ?? '');
    setPortfolioLink(existing?.portfolioLink ?? '');
    setGithubLink(existing?.githubLink ?? '');
    setSupportingDocLink(existing?.supportingDocLink ?? '');
    setFileName(existing?.fileName);
    setFileType(existing?.fileType ?? 'none');
    setFilePreviewUrl(existing?.filePreviewUrl);
    setSelectedChallenge(challenge);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.type.startsWith('image/')) {
      setFileType('image');
      setFilePreviewUrl(URL.createObjectURL(file));
    } else if (file.type.startsWith('video/')) {
      setFileType('video');
      setFilePreviewUrl(URL.createObjectURL(file));
    } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      setFileType('pdf');
      setFilePreviewUrl(URL.createObjectURL(file));
    } else {
      setFileType('other');
      setFilePreviewUrl(undefined);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge) return;
    if (!summaryNote.trim() && !portfolioLink.trim() && !githubLink.trim() && !fileName) return;
    submitPracticeChallenge(selectedChallenge.id, {
      summaryNote: summaryNote.trim(),
      portfolioLink: portfolioLink.trim() || undefined,
      githubLink: githubLink.trim() || undefined,
      supportingDocLink: supportingDocLink.trim() || undefined,
      fileName,
      fileType,
      filePreviewUrl,
      achievementBadge: selectedChallenge.achievementTitle,
    });
  };

  const activeSubmission = selectedChallenge
    ? submissionByChallenge.get(selectedChallenge.id)
    : undefined;

  const levelTone = (level: PracticeChallenge['difficulty']) => {
    if (level === 'Beginner') {
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
    }
    if (level === 'Intermediate') {
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    }
    return 'bg-rose-500/10 text-[#D71920] dark:text-[#FF3038] border-[#D71920]/25';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0A0A0A] text-white p-6 sm:p-7">
        <div
          className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #D71920 0%, transparent 70%)' }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-[#FF3038]">
              <Trophy className="w-3.5 h-3.5" />
              Independent Skill Growth
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1.5">
              PRACTICE ARENA
            </h2>
            <p className="text-sm text-white/70 mt-1.5 leading-relaxed">
              Build your skills. Complete challenges. Turn your knowledge into demonstrable capabilities.
            </p>
            <p className="text-[11px] text-white/50 mt-2">
              Practice Arena submissions are tracked separately from client gigs and never count as paid professional work.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 shrink-0 min-w-[210px]">
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5">
              <div className="text-[11px] text-white/60">Completed</div>
              <div className="text-xl font-bold num-tabular text-white">{stats.completed}</div>
            </div>
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5">
              <div className="text-[11px] text-white/60">In Progress</div>
              <div className="text-xl font-bold num-tabular text-white">{stats.inProgress}</div>
            </div>
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5">
              <div className="text-[11px] text-white/60">Submitted</div>
              <div className="text-xl font-bold num-tabular text-white">{stats.submitted}</div>
            </div>
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5">
              <div className="text-[11px] text-white/60">Reviewed</div>
              <div className="text-xl font-bold num-tabular text-white">{stats.reviewed}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Earned Achievements Row */}
      {stats.badges.length > 0 && (
        <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-primary-ink mr-2">
            <Award className="w-4 h-4 text-[#D71920]" />
            Earned Achievements:
          </div>
          {stats.badges.map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#D71920]/10 text-[#D71920] dark:text-[#FF3038] border border-[#D71920]/20"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {badge}
            </span>
          ))}
        </div>
      )}

      {/* Filters: Category + Difficulty Level */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-primary-ink flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#D71920]" />
            Challenge Categories
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border divider-hairline">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-[#D71920] text-white'
                    : 'text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...PRACTICE_ARENA_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] dark:bg-white dark:text-[#0A0A0A]'
                  : 'bg-[var(--bg-subtle)] text-secondary-ink divider-hairline hover:border-[#D71920]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Challenge Cards Grid */}
      {filteredChallenges.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-2">
          <Target className="w-8 h-8 text-muted-ink mx-auto" />
          <h3 className="text-sm font-semibold text-primary-ink">No challenges match these filters</h3>
          <p className="text-xs text-muted-ink">
            Try switching category or difficulty level to explore all Practice Arena exercises.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredChallenges.map((challenge) => {
            const sub = submissionByChallenge.get(challenge.id);
            return (
              <div
                key={challenge.id}
                className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#D71920]/40 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-muted-ink uppercase tracking-wider">
                      {challenge.arenaCategory}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${levelTone(
                          challenge.difficulty
                        )}`}
                      >
                        {challenge.difficulty}
                      </span>
                      {sub && (
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                          {sub.status}
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-primary-ink">{challenge.title}</h3>
                  <p className="text-xs text-secondary-ink leading-relaxed">{challenge.prompt}</p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-muted-ink">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> ~{challenge.estimatedMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-[#D71920]" /> {challenge.achievementTitle}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t divider-hairline flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-ink truncate">
                    {challenge.skills.join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => openChallenge(challenge)}
                    className="px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {sub ? 'View / Update' : 'View Challenge'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Challenge Details & Submission Modal */}
      <Modal
        open={Boolean(selectedChallenge)}
        onClose={() => setSelectedChallenge(null)}
        title={selectedChallenge?.title ?? ''}
        subtitle={
          selectedChallenge
            ? `${selectedChallenge.arenaCategory} · ${selectedChallenge.difficulty} · ~${selectedChallenge.estimatedMinutes} min`
            : undefined
        }
        maxWidth="xl"
      >
        {selectedChallenge && (
          <div className="space-y-5">
            <div className="rounded-xl bg-[var(--bg-subtle)]/60 border divider-hairline p-4 space-y-2">
              <div className="text-xs font-semibold text-primary-ink">Task Description</div>
              <p className="text-xs text-secondary-ink leading-relaxed">{selectedChallenge.prompt}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border divider-hairline p-4 space-y-2">
                <div className="text-xs font-semibold text-primary-ink">Expected Deliverables</div>
                <ul className="space-y-1.5 text-xs text-secondary-ink list-disc list-inside">
                  {selectedChallenge.expectedDeliverables.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border divider-hairline p-4 space-y-2">
                <div className="text-xs font-semibold text-primary-ink">Evaluation Criteria</div>
                <ul className="space-y-1.5 text-xs text-secondary-ink list-disc list-inside">
                  {selectedChallenge.evaluationCriteria.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border divider-hairline bg-[var(--bg-subtle)]/40 p-3.5 text-xs text-secondary-ink">
              <span className="font-semibold text-primary-ink">Submission Instructions: </span>
              {selectedChallenge.submissionInstructions}
            </div>

            {/* Active Status & Optional Passport Export */}
            {activeSubmission && (
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Status: {activeSubmission.status}
                    {activeSubmission.submittedDate
                      ? ` · Submitted ${formatShortDate(activeSubmission.submittedDate)}`
                      : ` · Started ${formatShortDate(activeSubmission.startedDate)}`}
                  </div>
                  <div className="text-[11px] text-muted-ink mt-0.5">
                    Stored in Practice Arena — does not automatically count as paid client work.
                  </div>
                </div>
                {(activeSubmission.status === 'Submitted' || activeSubmission.status === 'Reviewed') &&
                  !activeSubmission.addedToPassport && (
                    <button
                      type="button"
                      onClick={() =>
                        addPracticeProofToPassport(
                          selectedChallenge.id,
                          selectedChallenge.title,
                          selectedChallenge.skills,
                          activeSubmission
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D71920]/40 text-[#D71920] dark:text-[#FF3038] hover:bg-[#D71920]/10 text-xs font-semibold cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Add as Supporting Evidence
                    </button>
                  )}
                {activeSubmission.addedToPassport && (
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Added to Skill Passport
                  </span>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t divider-hairline">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-primary-ink">Submit Your Work</h4>
                {!activeSubmission && (
                  <button
                    type="button"
                    onClick={() => startPracticeChallenge(selectedChallenge.id)}
                    className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
                  >
                    Mark as In Progress
                  </button>
                )}
              </div>

              <label className="block">
                <span className="text-xs font-medium text-secondary-ink block mb-1">
                  Summary / Approach Notes
                </span>
                <textarea
                  rows={3}
                  value={summaryNote}
                  onChange={(e) => setSummaryNote(e.target.value)}
                  placeholder="Briefly explain what you built, tools used, and key decisions..."
                  className="w-full px-3.5 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-secondary-ink block mb-1">
                    Portfolio / Video Link (optional)
                  </span>
                  <input
                    type="url"
                    value={portfolioLink}
                    onChange={(e) => setPortfolioLink(e.target.value)}
                    placeholder="https://figma.com/... or https://drive.google.com/..."
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-secondary-ink block mb-1">
                    GitHub Repository Link (optional)
                  </span>
                  <input
                    type="url"
                    value={githubLink}
                    onChange={(e) => setGithubLink(e.target.value)}
                    placeholder="https://github.com/username/project"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-secondary-ink block mb-1">
                  Supporting Document Link (optional)
                </span>
                <input
                  type="url"
                  value={supportingDocLink}
                  onChange={(e) => setSupportingDocLink(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                />
              </label>

              <div className="rounded-xl border border-dashed divider-hairline p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-secondary-ink">
                  {fileType === 'video' ? (
                    <Film className="w-4 h-4 text-[#D71920]" />
                  ) : fileType === 'image' ? (
                    <ImageIcon className="w-4 h-4 text-[#D71920]" />
                  ) : (
                    <FileText className="w-4 h-4 text-[#D71920]" />
                  )}
                  <span>{fileName ?? 'Upload image, video, PDF, or supporting file'}</span>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-xs font-semibold text-primary-ink cursor-pointer hover:border-[#D71920]">
                  <Upload className="w-3.5 h-3.5" />
                  Choose File
                  <input type="file" onChange={handleFileChange} className="sr-only" />
                </label>
              </div>

              {activeSubmission && (activeSubmission.portfolioLink || activeSubmission.githubLink) && (
                <div className="flex flex-wrap gap-3 text-xs">
                  {activeSubmission.portfolioLink && (
                    <a
                      href={activeSubmission.portfolioLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#D71920] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Portfolio Link
                    </a>
                  )}
                  {activeSubmission.githubLink && (
                    <a
                      href={activeSubmission.githubLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#D71920] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> GitHub Repo
                    </a>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedChallenge(null)}
                  className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Save Practice Submission
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};
