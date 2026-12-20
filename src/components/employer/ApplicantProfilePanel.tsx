import React, { useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Avatar } from '../Avatar';
import { ApplicationStatusText, EvidenceStatusText } from '../StatusText';
import { RankedApplicantResult } from '../../utils/applicantRanking';
import { formatINR, formatShortDate } from '../../utils/format';

interface ApplicantProfilePanelProps {
  applicant: RankedApplicantResult | null;
  onClose: () => void;
  onShortlist: (appId: string) => void;
  onHire: (appId: string) => void;
  onReject: (appId: string) => void;
  onRequestTrial: (appId: string) => void;
  onApproveDeliverable: (appId: string) => void;
  onRequestRevision: (appId: string) => void;
  onAddToCompare: (appId: string) => void;
  isSelectedForCompare: boolean;
}

export const ApplicantProfilePanel: React.FC<ApplicantProfilePanelProps> = ({
  applicant,
  onClose,
  onShortlist,
  onHire,
  onReject,
  onRequestTrial,
  onApproveDeliverable,
  onRequestRevision,
  onAddToCompare,
  isSelectedForCompare,
}) => {
  useEffect(() => {
    if (!applicant) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [applicant, onClose]);

  if (!applicant) return null;

  const {
    application,
    student,
    gig,
    overallMatch,
    factors,
    matchedSkills,
    missingSkills,
    skillProofs,
    hiringSummary,
    scoringNote,
  } = applicant;

  const matchedSet = new Set(matchedSkills.map((s) => s.toLowerCase()));
  const factorList = [
    factors.skill,
    factors.experience,
    factors.skillProof,
    factors.hiringRecord,
    factors.reliability,
  ];

  const canShortlist = ['Applied', 'Under Review'].includes(application.status);
  const canHire = ['Applied', 'Under Review', 'Shortlisted'].includes(application.status);
  const canReject = ['Applied', 'Under Review', 'Shortlisted'].includes(application.status);
  const hasDeliverableToReview = application.status === 'Submitted for Approval';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Profile preview for ${student.fullName}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full bg-[var(--bg-surface)] border-l divider-hairline shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b divider-hairline flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="text-xs text-muted-ink">
              Applicant Profile · {gig.title}
            </div>
            <h2 className="text-lg font-bold text-primary-ink truncate mt-0.5">
              {student.fullName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close applicant profile"
            className="p-2 rounded-lg text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Identity & Compatibility Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-6 border-b divider-hairline">
            <div className="flex items-start gap-4 min-w-0">
              <Avatar src={student.avatarUrl} name={student.fullName} size="xl" />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-xl font-bold text-primary-ink">
                    {student.fullName}
                  </h3>
                  <ApplicationStatusText status={application.status} />
                </div>
                <p className="text-sm text-secondary-ink">
                  {student.college}
                </p>
                <p className="text-xs text-muted-ink">
                  {student.degree} · {student.academicYear}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-ink">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {student.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 num-tabular">
                    <Clock className="w-3.5 h-3.5" />
                    {student.weeklyAvailableHours}h/wk
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{student.preferredWorkMode}</span>
                </div>
              </div>
            </div>

            <div className="sm:text-right shrink-0">
              <div className="text-xs text-muted-ink">Overall Match</div>
              <div className="text-4xl font-bold num-tabular text-brand leading-tight">
                {overallMatch}%
              </div>
              <div className="text-xs text-secondary-ink mt-0.5">
                {hiringSummary.isNewApplicant
                  ? 'New Applicant'
                  : `${hiringSummary.completedGigs} completed gig${hiringSummary.completedGigs === 1 ? '' : 's'}`}
              </div>
            </div>
          </div>

          {/* Bio & Application Cover Note */}
          <div className="space-y-4">
            <p className="text-sm text-secondary-ink leading-relaxed">{student.bio}</p>
            <div className="surface-subtle rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-semibold text-primary-ink">
                Application Cover Note · Applied {formatShortDate(application.appliedDate)}
              </div>
              <p className="text-sm text-secondary-ink leading-relaxed">
                {application.coverNote}
              </p>
            </div>
          </div>

          {/* Submitted Deliverable (if applicable) */}
          {application.submissionText && (
            <div className="rounded-xl accent-surface p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-brand">
                  Submitted Deliverable
                </div>
                <span className="text-xs font-semibold num-tabular text-primary-ink">
                  {formatINR(application.agreedPayment)}
                </span>
              </div>
              <p className="text-sm text-secondary-ink">{application.submissionText}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-ink pt-1">
                {application.submissionFileName && (
                  <span>File: {application.submissionFileName}</span>
                )}
                {application.submissionLink && (
                  <a
                    href={application.submissionLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    Open deliverable <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              {hasDeliverableToReview && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onApproveDeliverable(application.id)}
                    className="px-4 py-2 rounded-lg btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Approve Work
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestRevision(application.id)}
                    className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                  >
                    Request Revision
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Weighted Match Breakdown */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <h4 className="text-sm font-bold text-primary-ink">
                Gig Compatibility Breakdown
              </h4>
              <span className="text-xs text-muted-ink">Weighted 100%</span>
            </div>
            <div className="space-y-3.5 pt-1">
              {factorList.map((f) => (
                <div key={f.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-primary-ink truncate">
                        {f.label}
                      </span>
                      <span className="text-muted-ink num-tabular shrink-0">
                        {f.weight}%
                      </span>
                    </div>
                    <span
                      className={`font-semibold num-tabular shrink-0 ${
                        f.score === null
                          ? 'text-muted-ink font-normal'
                          : 'text-primary-ink'
                      }`}
                    >
                      {f.score !== null ? `${f.score}%` : 'No data yet'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    {f.score !== null ? (
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${f.score}%`,
                          backgroundColor:
                            f.score >= 80
                              ? 'var(--accent-primary)'
                              : f.score >= 60
                              ? 'var(--text-primary)'
                              : 'var(--text-muted)',
                        }}
                      />
                    ) : (
                      <div className="h-full w-full opacity-20 bg-repeat-x" />
                    )}
                  </div>
                  <div className="text-[11px] text-muted-ink">{f.note}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-ink pt-1">{scoringNote}</p>
          </div>

          {/* Skills & Proficiency Levels */}
          <div className="space-y-3 pt-5 border-t divider-hairline">
            <div className="flex items-baseline justify-between gap-4">
              <h4 className="text-sm font-bold text-primary-ink">
                Skills & Proficiency Levels
              </h4>
              <span className="text-xs text-muted-ink">
                {matchedSkills.length}/{gig.requiredSkills.length} required skills matched
              </span>
            </div>
            <div className="divide-y divider-hairline">
              {student.skills.map((skill) => {
                const isMatched = matchedSet.has(skill.name.toLowerCase());
                return (
                  <div
                    key={skill.name}
                    className="py-2.5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm">
                        <span
                          className={`font-medium ${
                            isMatched ? 'text-brand' : 'text-primary-ink'
                          }`}
                        >
                          {skill.name}
                        </span>
                        {isMatched && (
                          <span className="text-[11px] text-brand">
                            · Required for gig
                          </span>
                        )}
                      </div>
                      {skill.evidenceNote && (
                        <p className="text-xs text-muted-ink mt-0.5 leading-snug">
                          {skill.evidenceNote}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-semibold text-primary-ink">
                        {skill.proficiency}
                      </div>
                      <div className="text-[11px] text-muted-ink">
                        {skill.experienceDuration}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {missingSkills.length > 0 && (
              <p className="text-xs text-muted-ink">
                Not yet listed for this gig: {missingSkills.join(', ')}
              </p>
            )}
          </div>

          {/* Portfolio & SkillProof Evidence */}
          <div className="space-y-3 pt-5 border-t divider-hairline">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-sm font-bold text-primary-ink">
                Portfolio & SkillProof Evidence
              </h4>
              <span className="text-xs text-muted-ink num-tabular">
                {skillProofs.length} item{skillProofs.length === 1 ? '' : 's'}
              </span>
            </div>
            {skillProofs.length === 0 ? (
              <p className="text-sm text-muted-ink py-2">
                No SkillProof submissions yet. Consider requesting a short paid trial task to evaluate fit.
              </p>
            ) : (
              <div className="space-y-3">
                {skillProofs.map((sp) => (
                  <div
                    key={sp.id}
                    className="surface-subtle rounded-xl p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-primary-ink">
                          {sp.title}
                        </div>
                        <div className="text-xs text-muted-ink mt-0.5">
                          {sp.skillsDemonstrated.join(' · ')}
                        </div>
                      </div>
                      <EvidenceStatusText status={sp.status} />
                    </div>
                    <p className="text-xs text-secondary-ink leading-relaxed">
                      {sp.description}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                      <div className="flex flex-wrap items-center gap-3 text-muted-ink">
                        {typeof sp.rubricTotalScore === 'number' && (
                          <span className="font-semibold text-brand num-tabular">
                            Rubric: {sp.rubricTotalScore}/100
                          </span>
                        )}
                        {sp.fileName && <span>{sp.fileName}</span>}
                        {sp.externalLink && (
                          <a
                            href={sp.externalLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary-ink hover:text-brand inline-flex items-center gap-1 font-medium underline underline-offset-2"
                          >
                            View link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <span className="text-muted-ink num-tabular">
                        {formatShortDate(sp.submittedDate)}
                      </span>
                    </div>
                    {sp.employerFeedback && (
                      <p className="text-xs text-secondary-ink pt-2 border-t divider-hairline">
                        Reviewer feedback: {sp.employerFeedback}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Previous Hiring Records & Completed Gigs */}
          <div className="space-y-3 pt-5 border-t divider-hairline">
            <h4 className="text-sm font-bold text-primary-ink">
              Completed Gigs & Hiring History
            </h4>
            {!hiringSummary.hasHiringHistory ? (
              <p className="text-sm text-muted-ink py-1">
                No Previous Hiring History on st. Gigs yet. This applicant is evaluated using verified skills and SkillProof evidence rather than penalized for being new.
              </p>
            ) : (
              <div className="divide-y divider-hairline">
                {hiringSummary.previousGigs.map((prev) => (
                  <div
                    key={prev.applicationId}
                    className="py-3 flex flex-wrap items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-primary-ink">
                        {prev.gigTitle}
                      </div>
                      <div className="text-xs text-muted-ink mt-0.5">
                        {prev.category}
                        {prev.isRelevantToTarget ? ' · Relevant to this gig' : ''} ·{' '}
                        {formatShortDate(prev.appliedDate)}
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-0.5">
                      <ApplicationStatusText status={prev.status} />
                      <div className="text-xs font-medium num-tabular text-secondary-ink">
                        {formatINR(prev.agreedPayment)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Client Reviews & Reliability */}
          <div className="space-y-3 pt-5 border-t divider-hairline">
            <h4 className="text-sm font-bold text-primary-ink">
              Client Feedback & Reliability
            </h4>
            <div className="grid grid-cols-3 gap-4 py-2 border-b divider-hairline text-xs">
              <div>
                <div className="text-muted-ink">Completed</div>
                <div className="text-lg font-bold num-tabular text-primary-ink mt-0.5">
                  {hiringSummary.completedGigs}
                </div>
              </div>
              <div>
                <div className="text-muted-ink">Disputes</div>
                <div className="text-lg font-bold num-tabular text-primary-ink mt-0.5">
                  {hiringSummary.disputedCount}
                </div>
              </div>
              <div>
                <div className="text-muted-ink">Revisions</div>
                <div className="text-lg font-bold num-tabular text-primary-ink mt-0.5">
                  {hiringSummary.revisionCount}
                </div>
              </div>
            </div>
            {hiringSummary.clientFeedback.length === 0 ? (
              <p className="text-sm text-muted-ink">
                No client reviews recorded yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {hiringSummary.clientFeedback.map((fb) => (
                  <div key={fb.applicationId} className="surface-subtle rounded-xl p-3.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-primary-ink">{fb.gigTitle}</span>
                      <span className="text-muted-ink num-tabular">{formatShortDate(fb.date)}</span>
                    </div>
                    <p className="text-secondary-ink leading-relaxed">{fb.comment}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] text-muted-ink inline-flex items-start gap-1.5 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Only verified platform records and student-submitted SkillProof evidence are shown. No client ratings or past jobs are fabricated.
              </span>
            </p>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="px-6 py-4 border-t divider-hairline bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onAddToCompare(application.id)}
            className="text-xs font-semibold text-secondary-ink hover:text-primary-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            {isSelectedForCompare ? (
              <span className="inline-flex items-center gap-1.5 text-brand">
                <CheckCircle2 className="w-3.5 h-3.5" /> Selected for comparison
              </span>
            ) : (
              'Add to Compare'
            )}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {canReject && (
              <button
                type="button"
                onClick={() => onReject(application.id)}
                className="px-3.5 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink hover:text-brand hover:border-[var(--accent-border)] cursor-pointer whitespace-nowrap transition-colors"
              >
                Reject
              </button>
            )}
            {canShortlist && (
              <button
                type="button"
                onClick={() => onRequestTrial(application.id)}
                className="px-3.5 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap transition-colors"
              >
                Paid Trial
              </button>
            )}
            {canShortlist && (
              <button
                type="button"
                onClick={() => onShortlist(application.id)}
                className="px-5 py-2 rounded-lg btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Shortlist Applicant
              </button>
            )}
            {canHire && !canShortlist && (
              <button
                type="button"
                onClick={() => onHire(application.id)}
                className="px-5 py-2 rounded-lg btn-brand text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Hire Applicant
              </button>
            )}
            {canHire && canShortlist && (
              <button
                type="button"
                onClick={() => onHire(application.id)}
                className="px-4 py-2 rounded-lg btn-ink text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Hire
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
