import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { Application, EmployerProfile, Gig, PaymentRecord } from '../types';
import { computeClientHiringHistory } from '../utils/clientStats';
import { formatINR, formatShortDate } from '../utils/format';
import { Avatar } from './Avatar';

interface ClientHiringHistorySectionProps {
  employer: EmployerProfile;
  gigs: Gig[];
  applications: Application[];
  payments: PaymentRecord[];
  compact?: boolean;
}

type HistoryTab = 'overview' | 'records' | 'reviews';

export const ClientHiringHistorySection: React.FC<ClientHiringHistorySectionProps> = ({
  employer,
  gigs,
  applications,
  payments,
  compact = false,
}) => {
  const [activeTab, setActiveTab] = useState<HistoryTab>('overview');

  const history = useMemo(
    () => computeClientHiringHistory(employer, gigs, applications, payments),
    [employer, gigs, applications, payments]
  );

  const trustIndicators = useMemo(() => {
    const items: Array<{ label: string; value: string; tone: 'positive' | 'neutral' }> = [];

    if (history.isVerified) {
      items.push({
        label: 'Identity Verification',
        value: 'Verified Client',
        tone: 'positive',
      });
    } else {
      items.push({
        label: 'Identity Verification',
        value: employer.verificationStatus.replace(' (Demo)', ''),
        tone: 'neutral',
      });
    }

    if (history.totalPaidProcessed > 0) {
      items.push({
        label: 'Payment History',
        value: `${formatINR(history.totalPaidProcessed)} processed`,
        tone: 'positive',
      });
    }

    if (history.completionRate !== null) {
      items.push({
        label: 'Gig Completion',
        value: `${history.completionRate}% completion rate`,
        tone: history.completionRate >= 70 ? 'positive' : 'neutral',
      });
    }

    if (history.averageRating !== null && history.reviewCount > 0) {
      items.push({
        label: 'Student Feedback',
        value: `${history.averageRating.toFixed(1)} / 5 (${history.reviewCount})`,
        tone: 'positive',
      });
    }

    if (history.activeGigs > 0 || history.totalPosted > 0) {
      items.push({
        label: 'Hiring Activity',
        value: `${history.totalPosted} posted · ${history.activeGigs} active`,
        tone: 'neutral',
      });
    }

    return items;
  }, [employer.verificationStatus, history]);

  const statusPillClass = (status: string) => {
    if (status === 'Completed' || status === 'Paid') {
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
    }
    if (status === 'Cancelled' || status === 'Disputed') {
      return 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20';
    }
    if (status === 'In Progress' || status === 'Processing' || status === 'Approved (Unpaid)') {
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    }
    return 'bg-[var(--bg-subtle)] text-secondary-ink divider-hairline';
  };

  return (
    <div className="rounded-xl border divider-hairline bg-[var(--bg-surface)] overflow-hidden">
      {/* Header Identity Block */}
      <div className="p-4 sm:p-5 border-b divider-hairline bg-[var(--bg-subtle)]/40">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#D71920] dark:text-[#FF3038]">
            Client Profile & Hiring History
          </p>
          {history.isVerified ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
              <BadgeCheck className="w-3.5 h-3.5" /> Verified Client
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25">
              <Clock className="w-3.5 h-3.5" /> {employer.verificationStatus.replace(' (Demo)', '')}
            </span>
          )}
        </div>

        <div className="flex items-start gap-3.5">
          <Avatar src={employer.avatarUrl} name={employer.companyName} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-bold text-primary-ink">{employer.companyName}</h4>
              {employer.organisationType && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border divider-hairline text-secondary-ink">
                  {employer.organisationType}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-ink">
              <span className="inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> {employer.industry}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {employer.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Joined {formatShortDate(employer.joinedDate)}
              </span>
            </div>
            <p className="text-xs text-secondary-ink leading-relaxed mt-2">{employer.description}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
              <span className="text-muted-ink">
                Contact: <span className="text-primary-ink font-medium">{employer.employerName}</span>
              </span>
              {employer.websiteUrl && (
                <a
                  href={employer.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#D71920] dark:text-[#FF3038] font-medium hover:underline"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Website
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="px-4 sm:px-5 border-b divider-hairline flex items-center gap-1 overflow-x-auto bg-[var(--bg-surface)]">
        {[
          { id: 'overview' as const, label: 'Hiring Stats & Trust' },
          { id: 'records' as const, label: `Previously Hired For (${history.previousGigs.length})` },
          { id: 'reviews' as const, label: `Client Feedback (${employer.reviews.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#D71920] text-[#D71920] dark:text-[#FF3038]'
                : 'border-transparent text-muted-ink hover:text-primary-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={compact ? 'p-4' : 'p-4 sm:p-5'}>
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {history.isNewClient ? (
              <div className="rounded-xl border border-dashed divider-hairline bg-[var(--bg-subtle)]/50 p-4 text-center space-y-1.5">
                <p className="text-xs font-bold tracking-[0.08em] uppercase text-[#D71920] dark:text-[#FF3038]">
                  New to st. Gigs
                </p>
                <p className="text-xs text-secondary-ink max-w-md mx-auto leading-relaxed">
                  This client is starting their hiring journey on st. Gigs. Explore the gig details and requirements before applying.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-lg border divider-hairline bg-[var(--bg-subtle)]/40 p-3">
                    <div className="text-[11px] text-muted-ink">Gigs Posted</div>
                    <div className="text-lg font-bold num-tabular text-primary-ink mt-0.5">
                      {history.totalPosted}
                    </div>
                  </div>
                  <div className="rounded-lg border divider-hairline bg-[var(--bg-subtle)]/40 p-3">
                    <div className="text-[11px] text-muted-ink">Students Hired</div>
                    <div className="text-lg font-bold num-tabular text-primary-ink mt-0.5">
                      {history.studentsHired}
                    </div>
                  </div>
                  <div className="rounded-lg border divider-hairline bg-[var(--bg-subtle)]/40 p-3">
                    <div className="text-[11px] text-muted-ink">Completed Gigs</div>
                    <div className="text-lg font-bold num-tabular text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {history.completedGigs}
                    </div>
                  </div>
                  <div className="rounded-lg border divider-hairline bg-[var(--bg-subtle)]/40 p-3">
                    <div className="text-[11px] text-muted-ink">Active Gigs</div>
                    <div className="text-lg font-bold num-tabular text-primary-ink mt-0.5">
                      {history.activeGigs}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-lg border divider-hairline px-3 py-2.5 flex items-center justify-between text-xs">
                    <span className="text-muted-ink">Cancelled / Closed</span>
                    <span className="font-semibold num-tabular text-primary-ink">
                      {history.cancelledOrClosedGigs}
                    </span>
                  </div>
                  <div className="rounded-lg border divider-hairline px-3 py-2.5 flex items-center justify-between text-xs">
                    <span className="text-muted-ink inline-flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5" /> Payments Processed
                    </span>
                    <span className="font-semibold num-tabular text-primary-ink">
                      {formatINR(history.totalPaidProcessed)}
                    </span>
                  </div>
                  <div className="rounded-lg border divider-hairline px-3 py-2.5 flex items-center justify-between text-xs">
                    <span className="text-muted-ink">Completion Rate</span>
                    <span className="font-semibold num-tabular text-primary-ink">
                      {history.completionRate !== null ? `${history.completionRate}%` : '—'}
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* Trust Indicators */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary-ink">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D71920] dark:text-[#FF3038]" />
                Client Trust Indicators
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {trustIndicators.map((ind) => (
                  <div
                    key={ind.label}
                    className="flex items-center justify-between gap-2 rounded-lg border divider-hairline px-3 py-2 text-xs"
                  >
                    <span className="text-muted-ink">{ind.label}</span>
                    <span
                      className={`font-semibold inline-flex items-center gap-1 ${
                        ind.tone === 'positive'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-primary-ink'
                      }`}
                    >
                      {ind.tone === 'positive' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {ind.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'records' && (
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-muted-ink">
              Previously Hired For
            </div>
            {history.previousGigs.length === 0 ? (
              <div className="rounded-xl border border-dashed divider-hairline p-5 text-center text-xs text-muted-ink">
                No previous hiring records yet on st. Gigs.
              </div>
            ) : (
              <div className="divide-y divider-hairline rounded-lg border divider-hairline overflow-hidden">
                {history.previousGigs.map((rec) => (
                  <div key={rec.gigId} className="p-3.5 bg-[var(--bg-surface)] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-primary-ink flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-[#D71920] shrink-0" />
                          <span className="truncate">{rec.title}</span>
                        </div>
                        <div className="text-[11px] text-muted-ink mt-0.5">
                          {rec.skillCategory} · {rec.studentsHired} student{rec.studentsHired === 1 ? '' : 's'} hired
                          {rec.completionDate ? ` · Completed ${formatShortDate(rec.completionDate)}` : ''}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold num-tabular text-primary-ink">
                          {formatINR(rec.budget)}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${statusPillClass(
                          rec.completionStatus
                        )}`}
                      >
                        {rec.completionStatus}
                      </span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${statusPillClass(
                          rec.paymentStatus
                        )}`}
                      >
                        Payment: {rec.paymentStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-2.5">
            {employer.reviews.length === 0 ? (
              <div className="rounded-xl border border-dashed divider-hairline p-5 text-center text-xs text-muted-ink">
                No student feedback submitted yet for this client.
              </div>
            ) : (
              employer.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-lg border divider-hairline bg-[var(--bg-subtle)]/35 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-primary-ink">
                      {rev.reviewerName}
                      <span className="text-muted-ink font-normal"> · {rev.gigTitle}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 num-tabular">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-secondary-ink leading-relaxed">{rev.comment}</p>
                  <div className="text-[11px] text-muted-ink">{formatShortDate(rev.date)}</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
