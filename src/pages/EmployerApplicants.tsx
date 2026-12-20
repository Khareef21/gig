import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { Avatar } from '../components/Avatar';
import { ApplicationStatusText, EvidenceStatusText } from '../components/StatusText';
import { Application } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

export const EmployerApplicants: React.FC<{ mode?: 'applicants' | 'deliverables' }> = ({
  mode = 'applicants',
}) => {
  const {
    state,
    currentEmployer,
    updateApplicationStatus,
    approveDeliverable,
    requestRevision,
    rejectApplication,
    requestPaidTrial,
  } = useApp();

  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [rejectModalApp, setRejectModalApp] = useState<Application | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [trialModalApp, setTrialModalApp] = useState<Application | null>(null);
  const [trialAmount, setTrialAmount] = useState(150);
  const [trialInstructions, setTrialInstructions] = useState('');
  const [revisionModalApp, setRevisionModalApp] = useState<Application | null>(null);
  const [revisionComment, setRevisionComment] = useState('');

  const myGigIds = useMemo(
    () =>
      new Set(
        state.gigs
          .filter((g) => g.employerId === currentEmployer.id)
          .map((g) => g.id)
      ),
    [state.gigs, currentEmployer.id]
  );

  const items = useMemo(() => {
    const base = state.applications.filter((a) => myGigIds.has(a.gigId));
    if (mode === 'deliverables') {
      return base.filter((a) =>
        ['Submitted for Approval', 'Revision Requested', 'Approved', 'Payment Processing', 'Paid'].includes(
          a.status
        )
      );
    }
    return base;
  }, [state.applications, myGigIds, mode]);

  const activeApp = selectedApp
    ? state.applications.find((a) => a.id === selectedApp.id) ?? null
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-primary-ink">
          {mode === 'deliverables' ? 'Deliverables Review Queue' : 'Applicants'} ({items.length})
        </h2>
        <p className="text-xs text-secondary-ink mt-1">
          {mode === 'deliverables'
            ? 'Review submitted work against acceptance criteria, request revisions, or approve for simulated payout.'
            : 'Evaluate student skills, SkillProof evidence, and completed paid work history before selecting.'}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center text-sm text-secondary-ink">
          {mode === 'deliverables'
            ? 'No deliverables waiting for review right now.'
            : 'No applications received yet for your posted gigs.'}
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((app) => {
            const stu = state.students.find((s) => s.id === app.studentId);
            const gig = state.gigs.find((g) => g.id === app.gigId);
            const completedPaidCount = state.applications.filter(
              (x) => x.studentId === app.studentId && x.status === 'Paid'
            ).length;
            const attachedProofs = state.skillProofs.filter((sp) =>
              app.attachedSkillProofIds.includes(sp.id)
            );
            return (
              <div key={app.id} className="surface-card rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Avatar src={stu?.avatarUrl} name={stu?.fullName ?? 'Student'} size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-primary-ink">
                          {stu?.fullName ?? 'Student'}
                        </h3>
                        <ApplicationStatusText status={app.status} />
                      </div>
                      <div className="text-xs text-secondary-ink mt-0.5">
                        Applied for <strong className="text-primary-ink">{gig?.title}</strong> · {formatShortDate(app.appliedDate)}
                      </div>
                      <div className="text-xs text-muted-ink mt-1">
                        {stu?.college} · {stu?.weeklyAvailableHours}h/wk available · {completedPaidCount} completed paid gig(s)
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-bold num-tabular text-primary-ink">
                      {formatINR(app.agreedPayment)}
                    </div>
                    <div className="text-[11px] text-muted-ink">
                      {attachedProofs.length} SkillProof attached
                    </div>
                  </div>
                </div>

                {app.submissionText && (
                  <div className="surface-subtle rounded-lg p-3.5 text-xs space-y-1">
                    <div className="font-semibold text-primary-ink">Submitted Deliverable</div>
                    <p className="text-secondary-ink">{app.submissionText}</p>
                    <div className="flex flex-wrap items-center gap-4 text-muted-ink pt-1">
                      {app.submissionFileName && <span>File: {app.submissionFileName}</span>}
                      {app.submissionLink && (
                        <a
                          href={app.submissionLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#D71920] dark:text-[#FF3038] hover:underline inline-flex items-center gap-1"
                        >
                          Open submission link <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t divider-hairline">
                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
                  >
                    View Applicant Profile & Evidence
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {['Applied', 'Under Review'].includes(app.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => setTrialModalApp(app)}
                          className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          Request Paid Trial
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateApplicationStatus(app.id, 'Shortlisted', 'Shortlisted by employer.', 'employer')
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
                        >
                          Shortlist
                        </button>
                      </>
                    )}
                    {['Applied', 'Under Review', 'Shortlisted'].includes(app.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateApplicationStatus(app.id, 'Selected', 'Selected for this gig!', 'employer')
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Select Student
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectModalApp(app)}
                          className="px-3 py-1.5 rounded-lg border border-rose-500/35 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {app.status === 'Submitted for Approval' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setRevisionModalApp(app)}
                          className="px-3 py-1.5 rounded-lg border border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 text-xs font-semibold cursor-pointer"
                        >
                          Request Revision
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            approveDeliverable(app.id, 'Deliverable meets all acceptance criteria.')
                          }
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Approve Work
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Applicant Modal */}
      <Modal
        open={Boolean(activeApp)}
        onClose={() => setSelectedApp(null)}
        title="Applicant Evaluation"
        maxWidth="lg"
      >
        {activeApp &&
          (() => {
            const stu = state.students.find((s) => s.id === activeApp.studentId);
            const proofs = state.skillProofs.filter((sp) => sp.studentId === activeApp.studentId);
            if (!stu) return null;
            return (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <Avatar src={stu.avatarUrl} name={stu.fullName} size="lg" />
                  <div>
                    <h3 className="text-base font-semibold text-primary-ink">{stu.fullName}</h3>
                    <p className="text-xs text-secondary-ink">
                      {stu.college} · {stu.degree} ({stu.academicYear})
                    </p>
                    <p className="text-xs text-muted-ink mt-0.5">
                      {stu.weeklyAvailableHours} hrs/wk · {stu.preferredWorkMode}
                      {stu.noProfessionalExperience ? ' · First-time earner' : ''}
                    </p>
                  </div>
                </div>

                <div className="text-xs">
                  <span className="font-semibold text-primary-ink block mb-1">Cover note</span>
                  <p className="text-secondary-ink surface-subtle rounded-lg p-3">{activeApp.coverNote}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-primary-ink">Declared Skills & Proficiency</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {stu.skills.map((s) => (
                      <div key={s.name} className="surface-subtle rounded-lg px-3 py-2 flex justify-between gap-2">
                        <span className="font-medium text-primary-ink">{s.name}</span>
                        <span className="text-muted-ink">{s.proficiency}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-primary-ink">SkillProof Portfolio & Evidence</h4>
                  {proofs.length === 0 ? (
                    <p className="text-xs text-muted-ink">No SkillProof evidence submitted yet.</p>
                  ) : (
                    proofs.map((sp) => (
                      <div key={sp.id} className="surface-subtle rounded-lg p-3 text-xs space-y-1">
                        <div className="flex justify-between gap-2">
                          <span className="font-semibold text-primary-ink">{sp.title}</span>
                          <EvidenceStatusText status={sp.status} />
                        </div>
                        <p className="text-secondary-ink">{sp.description}</p>
                        {sp.rubricTotalScore !== undefined && (
                          <p className="text-[#D71920] dark:text-[#FF3038] font-semibold num-tabular">
                            Rubric score: {sp.rubricTotalScore}/100
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <p className="text-[11px] text-muted-ink">
                  Demo note: uploaded portfolios are self-declared until reviewed. No external background verification has been performed.
                </p>
              </div>
            );
          })()}
      </Modal>

      {/* Reject with reason */}
      <Modal
        open={Boolean(rejectModalApp)}
        onClose={() => setRejectModalApp(null)}
        title="Reject Applicant with Feedback"
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!rejectModalApp || !rejectReason.trim()) return;
            rejectApplication(rejectModalApp.id, rejectReason.trim());
            setRejectModalApp(null);
            setRejectReason('');
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Constructive reason *</span>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Help the student understand what to strengthen for next time."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t divider-hairline">
            <button type="button" onClick={() => setRejectModalApp(null)} className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer">
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>

      {/* Request paid trial */}
      <Modal
        open={Boolean(trialModalApp)}
        onClose={() => setTrialModalApp(null)}
        title="Request a Paid Skill Trial"
        subtitle="Client-specific trial assignments must be clearly paid."
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!trialModalApp || !trialInstructions.trim()) return;
            requestPaidTrial(trialModalApp.id, Number(trialAmount) || 150, trialInstructions.trim());
            setTrialModalApp(null);
            setTrialInstructions('');
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Trial compensation (₹)</span>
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
            <span className="text-xs font-semibold text-primary-ink block mb-1">Brief instructions *</span>
            <textarea
              rows={3}
              required
              value={trialInstructions}
              onChange={(e) => setTrialInstructions(e.target.value)}
              placeholder="Specify a short 30-45 min sample task."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t divider-hairline">
            <button type="button" onClick={() => setTrialModalApp(null)} className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#D71920] text-white text-xs font-semibold cursor-pointer">
              Send Paid Trial
            </button>
          </div>
        </form>
      </Modal>

      {/* Request revision */}
      <Modal
        open={Boolean(revisionModalApp)}
        onClose={() => setRevisionModalApp(null)}
        title="Request Revisions"
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!revisionModalApp || !revisionComment.trim()) return;
            requestRevision(revisionModalApp.id, revisionComment.trim());
            setRevisionModalApp(null);
            setRevisionComment('');
          }}
          className="space-y-4"
        >
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Revision details *</span>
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
            <button type="button" onClick={() => setRevisionModalApp(null)} className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer">
              Request Revision
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
