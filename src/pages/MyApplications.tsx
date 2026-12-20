import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  FileUp,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { ApplicationStatusText, PaymentStatusText } from '../components/StatusText';
import { Application, ApplicationStatus, DisputeRecord } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

const LIFECYCLE_STAGES: ApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Selected',
  'Work in Progress',
  'Submitted for Approval',
  'Revision Requested',
  'Approved',
  'Payment Processing',
  'Paid',
];

export const MyApplications: React.FC = () => {
  const { state, currentStudent, submitDeliverable, updateApplicationStatus, submitDispute } = useApp();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [deliverableModalApp, setDeliverableModalApp] = useState<Application | null>(null);
  const [delivText, setDelivText] = useState('');
  const [delivLink, setDelivLink] = useState('');
  const [delivFileName, setDelivFileName] = useState('');

  const [disputeModalApp, setDisputeModalApp] = useState<Application | null>(null);
  const [disputeReason, setDisputeReason] = useState<DisputeRecord['reason']>('Delayed payment');
  const [disputeDesc, setDisputeDesc] = useState('');

  const myApps = useMemo(() => {
    const list = state.applications.filter((a) => a.studentId === currentStudent.id);
    if (statusFilter === 'active') return list.filter((a) => !['Paid', 'Rejected'].includes(a.status));
    if (statusFilter === 'completed') return list.filter((a) => a.status === 'Paid');
    return list;
  }, [state.applications, currentStudent.id, statusFilter]);

  const selectedApp = myApps.find((a) => a.id === selectedAppId) ?? myApps[0];
  const selectedGig = selectedApp ? state.gigs.find((g) => g.id === selectedApp.gigId) : undefined;
  const selectedEmployer = selectedGig
    ? state.employers.find((e) => e.id === selectedGig.employerId)
    : undefined;
  const selectedPayment = selectedApp
    ? state.payments.find((p) => p.applicationId === selectedApp.id)
    : undefined;

  const handleSubmitDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverableModalApp || !delivText.trim()) return;
    submitDeliverable(deliverableModalApp.id, delivText.trim(), delivLink.trim(), delivFileName || undefined);
    setDeliverableModalApp(null);
    setDelivText('');
    setDelivLink('');
    setDelivFileName('');
  };

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeModalApp || !disputeDesc.trim()) return;
    submitDispute(disputeModalApp.id, disputeReason, disputeDesc.trim());
    setDisputeModalApp(null);
    setDisputeDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border divider-hairline">
          {[
            { id: 'all', label: 'All Applications' },
            { id: 'active', label: 'Active' },
            { id: 'completed', label: 'Completed & Paid' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as 'all' | 'active' | 'completed')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id ? 'bg-[#D71920] text-white' : 'text-secondary-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('/discover')}
          className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          Browse More Gigs
        </button>
      </div>

      {myApps.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-primary-ink">No applications in this view</p>
          <p className="text-sm text-secondary-ink">Apply to a beginner-friendly or skill-matched gig to track progress here.</p>
          <button
            type="button"
            onClick={() => navigate('/discover')}
            className="px-4 py-2 rounded-lg bg-[#D71920] text-white text-xs font-semibold cursor-pointer"
          >
            Discover Gigs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Application list */}
          <div className="xl:col-span-5 surface-card rounded-xl overflow-hidden divide-y divider-hairline">
            {myApps.map((app) => {
              const gig = state.gigs.find((g) => g.id === app.gigId);
              const employer = gig ? state.employers.find((e) => e.id === gig.employerId) : undefined;
              const isActive = selectedApp?.id === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedAppId(app.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    isActive ? 'bg-[#D71920]/10' : 'hover:bg-[var(--bg-subtle)]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-primary-ink truncate">
                        {gig?.title ?? 'Gig'}
                      </h3>
                      <p className="text-xs text-muted-ink mt-0.5">
                        {employer?.companyName ?? 'Employer'} · Applied {formatShortDate(app.appliedDate)}
                      </p>
                    </div>
                    <span className="text-sm font-bold num-tabular text-primary-ink shrink-0">
                      {formatINR(app.agreedPayment)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <ApplicationStatusText status={app.status} />
                    {gig && (
                      <span className="text-[11px] text-muted-ink num-tabular">
                        Due {formatShortDate(gig.deadline)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected application timeline & actions */}
          {selectedApp && selectedGig && (
            <div className="xl:col-span-7 surface-card rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b divider-hairline">
                <div>
                  <h2 className="text-xl font-bold text-primary-ink">{selectedGig.title}</h2>
                  <p className="text-xs text-secondary-ink mt-1">
                    {selectedEmployer?.companyName} · Deadline {formatShortDate(selectedGig.deadline)} · {selectedGig.estimatedHours} hrs est.
                  </p>
                  <div className="mt-2">
                    <ApplicationStatusText status={selectedApp.status} />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-ink">Agreed payment</div>
                  <div className="text-2xl font-bold num-tabular text-primary-ink">
                    {formatINR(selectedApp.agreedPayment)}
                  </div>
                  <div className="text-[11px] text-muted-ink">Simulated demo terms</div>
                </div>
              </div>

              {/* Action bar based on stage */}
              <div className="flex flex-wrap items-center gap-2.5">
                {selectedApp.status === 'Selected' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateApplicationStatus(
                        selectedApp.id,
                        'Work in Progress',
                        'Student started working on deliverables.',
                        'student'
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
                  >
                    Start Work
                  </button>
                )}
                {['Selected', 'Work in Progress', 'Revision Requested'].includes(selectedApp.status) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDeliverableModalApp(selectedApp);
                      setDelivText(selectedApp.submissionText ?? '');
                      setDelivLink(selectedApp.submissionLink ?? '');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" /> Submit Deliverable
                  </button>
                )}
                {selectedApp.paidTrialRequested && (
                  <button
                    type="button"
                    onClick={() => navigate('/skillproof')}
                    className="px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
                  >
                    Complete Paid Trial (₹{selectedApp.paidTrialAmount ?? 150})
                  </button>
                )}
                {!['Applied', 'Rejected', 'Disputed'].includes(selectedApp.status) && (
                  <button
                    type="button"
                    onClick={() => setDisputeModalApp(selectedApp)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/35 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" /> Raise Dispute
                  </button>
                )}
              </div>

              {/* Employer comments & submission details */}
              {(selectedApp.employerComment || selectedApp.rejectionReason) && (
                <div className="surface-subtle rounded-lg p-4 text-xs space-y-1">
                  <div className="font-semibold text-primary-ink inline-flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#D71920]" /> Employer Feedback
                  </div>
                  <p className="text-secondary-ink leading-relaxed">
                    {selectedApp.employerComment ?? selectedApp.rejectionReason}
                  </p>
                </div>
              )}

              {selectedApp.submissionText && (
                <div className="surface-subtle rounded-lg p-4 text-xs space-y-2">
                  <div className="font-semibold text-primary-ink">Submitted Deliverable</div>
                  <p className="text-secondary-ink">{selectedApp.submissionText}</p>
                  <div className="flex flex-wrap items-center gap-4 text-muted-ink">
                    {selectedApp.submissionFileName && <span>File: {selectedApp.submissionFileName}</span>}
                    {selectedApp.submissionLink && (
                      <a
                        href={selectedApp.submissionLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#D71920] dark:text-[#FF3038] hover:underline inline-flex items-center gap-1"
                      >
                        Open link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Payment record if created */}
              {selectedPayment && (
                <div className="pt-3 border-t divider-hairline flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-primary-ink">
                      Payment Reference: <span className="num-tabular">{selectedPayment.reference}</span>
                    </div>
                    <p className="text-muted-ink mt-0.5">{selectedPayment.note}</p>
                  </div>
                  <PaymentStatusText status={selectedPayment.status} />
                </div>
              )}

              {/* Compact stage progress indicator */}
              <div className="pt-4 border-t divider-hairline">
                <h4 className="text-xs font-semibold text-primary-ink mb-3">Application Lifecycle</h4>
                <div className="flex flex-wrap gap-1.5">
                  {LIFECYCLE_STAGES.map((stage) => {
                    const reached = selectedApp.timeline.some((t) => t.status === stage);
                    const isCurrent = selectedApp.status === stage;
                    return (
                      <span
                        key={stage}
                        className={`text-[11px] px-2 py-1 rounded-md border ${
                          isCurrent
                            ? 'border-[#D71920] bg-[#D71920]/15 text-[#D71920] dark:text-[#FF3038] font-semibold'
                            : reached
                              ? 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                              : 'border-[var(--border-hairline)] text-muted-ink'
                        }`}
                      >
                        {stage}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Timeline entries */}
              <div className="pt-4 border-t divider-hairline space-y-3">
                <h4 className="text-xs font-semibold text-primary-ink">Activity Timeline</h4>
                <ol className="space-y-3">
                  {[...selectedApp.timeline].reverse().map((entry, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-xs">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          idx === 0 ? 'text-[#D71920]' : 'text-emerald-500/70'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-primary-ink">{entry.status}</span>
                          <span className="text-muted-ink num-tabular">{formatShortDate(entry.date)}</span>
                        </div>
                        <p className="text-secondary-ink mt-0.5">{entry.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Submit Deliverable Modal */}
      <Modal
        open={Boolean(deliverableModalApp)}
        onClose={() => setDeliverableModalApp(null)}
        title="Submit Deliverable"
        subtitle="Attach summary notes, a cloud link, and an optional file name."
        maxWidth="md"
      >
        <form onSubmit={handleSubmitDeliverable} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">Work summary *</span>
            <textarea
              rows={3}
              required
              value={delivText}
              onChange={(e) => setDelivText(e.target.value)}
              placeholder="Briefly describe what you completed against the acceptance criteria."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">External link (Drive, Figma, GitHub)</span>
            <input
              type="url"
              value={delivLink}
              onChange={(e) => setDelivLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">Attach file (metadata recorded locally)</span>
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setDelivFileName(file.name);
              }}
              className="w-full text-xs text-secondary-ink file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#D71920] file:text-white file:text-xs file:font-semibold"
            />
            {delivFileName && (
              <p className="text-[11px] text-muted-ink mt-1">Selected: {delivFileName}</p>
            )}
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t divider-hairline">
            <button
              type="button"
              onClick={() => setDeliverableModalApp(null)}
              className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              Send for Approval
            </button>
          </div>
        </form>
      </Modal>

      {/* Dispute Modal */}
      <Modal
        open={Boolean(disputeModalApp)}
        onClose={() => setDisputeModalApp(null)}
        title="Raise a Dispute (Demo)"
        subtitle="Log an issue regarding payment delays, scope changes, or unfair rejections."
        maxWidth="md"
      >
        <form onSubmit={handleSubmitDispute} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">Dispute reason</span>
            <select
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value as DisputeRecord['reason'])}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              <option>Unfair work rejection</option>
              <option>Unapproved scope changes</option>
              <option>Delayed payment</option>
              <option>Missing payment</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">Details *</span>
            <textarea
              rows={4}
              required
              value={disputeDesc}
              onChange={(e) => setDisputeDesc(e.target.value)}
              placeholder="Include dates, deliverables submitted, and what needs resolution."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <p className="text-[11px] text-muted-ink">
            Demo environment note: disputes are stored locally and simulated for workflow testing.
          </p>
          <div className="flex justify-end gap-2 pt-3 border-t divider-hairline">
            <button
              type="button"
              onClick={() => setDisputeModalApp(null)}
              className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
            >
              Log Dispute
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
