import React from 'react';
import { Modal } from '../Modal';
import { Avatar } from '../Avatar';
import { ApplicationStatusText } from '../StatusText';
import { RankedApplicantResult } from '../../utils/applicantRanking';
import { formatShortDate } from '../../utils/format';

interface ApplicantCompareModalProps {
  open: boolean;
  onClose: () => void;
  allApplicants: RankedApplicantResult[];
  selectedIds: string[];
  onToggleId: (appId: string) => void;
  onViewProfile: (appId: string) => void;
  onShortlist: (appId: string) => void;
  onHire: (appId: string) => void;
}

export const ApplicantCompareModal: React.FC<ApplicantCompareModalProps> = ({
  open,
  onClose,
  allApplicants,
  selectedIds,
  onToggleId,
  onViewProfile,
  onShortlist,
  onHire,
}) => {
  const compared = selectedIds
    .map((id) => allApplicants.find((a) => a.application.id === id))
    .filter((x): x is RankedApplicantResult => Boolean(x));

  const highestMatch =
    compared.length > 0 ? Math.max(...compared.map((c) => c.overallMatch)) : 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Compare Applicants"
      subtitle="Side-by-side comparison using verified skills, SkillProof evidence, and actual platform history."
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* Applicant selector strip */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-secondary-ink">
            Select two or more applicants to compare ({compared.length} selected)
          </div>
          <div className="flex flex-wrap gap-2">
            {allApplicants.map((item) => {
              const active = selectedIds.includes(item.application.id);
              return (
                <button
                  key={item.application.id}
                  type="button"
                  onClick={() => onToggleId(item.application.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-subtle)] text-primary-ink border-[var(--border-hairline)] hover:border-[var(--accent-border)]'
                  }`}
                >
                  <span className="truncate max-w-[140px]">{item.student.fullName}</span>
                  <span
                    className={`num-tabular ${
                      active ? 'text-white/90' : 'text-muted-ink'
                    }`}
                  >
                    {item.overallMatch}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {compared.length < 2 ? (
          <div className="surface-subtle rounded-xl p-10 text-center text-sm text-secondary-ink">
            Select at least two applicants above to view a side-by-side comparison.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b divider-hairline align-top">
                  <th className="py-4 pr-4 w-44 text-muted-ink font-semibold">
                    Evaluation Criteria
                  </th>
                  {compared.map((item) => {
                    const isBest =
                      item.overallMatch === highestMatch && compared.length > 1;
                    return (
                      <th key={item.application.id} className="py-4 px-4 min-w-[200px]">
                        <div className="flex items-start gap-3">
                          <Avatar
                            src={item.student.avatarUrl}
                            name={item.student.fullName}
                            size="md"
                          />
                          <div className="min-w-0 font-normal">
                            <div className="text-sm font-bold text-primary-ink truncate">
                              {item.student.fullName}
                            </div>
                            <div className="text-[11px] text-muted-ink truncate mt-0.5">
                              {item.student.college}
                            </div>
                            <div className="text-[11px] text-secondary-ink truncate mt-0.5">
                              For {item.gig.title}
                            </div>
                            {isBest && (
                              <div className="text-[11px] font-semibold text-brand mt-1">
                                Highest Overall Match
                              </div>
                            )}
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divider-hairline">
                {/* Overall Match */}
                <tr>
                  <td className="py-4 pr-4 font-semibold text-primary-ink">
                    Overall Match
                  </td>
                  {compared.map((item) => {
                    const isBest = item.overallMatch === highestMatch;
                    return (
                      <td key={item.application.id} className="py-4 px-4">
                        <div
                          className={`text-2xl font-bold num-tabular ${
                            isBest ? 'text-brand' : 'text-primary-ink'
                          }`}
                        >
                          {item.overallMatch}%
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] mt-2 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${item.overallMatch}%`,
                              backgroundColor: isBest
                                ? 'var(--accent-primary)'
                                : 'var(--text-primary)',
                            }}
                          />
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Skill Compatibility */}
                <tr>
                  <td className="py-4 pr-4 font-semibold text-primary-ink">
                    Skill Compatibility
                    <div className="text-[11px] font-normal text-muted-ink">Weight 40%</div>
                  </td>
                  {compared.map((item) => (
                    <td key={item.application.id} className="py-4 px-4 align-top space-y-1">
                      <div className="text-sm font-bold num-tabular text-primary-ink">
                        {item.factors.skill.score ?? 0}%
                      </div>
                      <div className="text-secondary-ink leading-snug">
                        {item.matchedSkills.length > 0
                          ? `Matched: ${item.matchedSkills.join(', ')}`
                          : 'No direct required skill match'}
                      </div>
                      {item.missingSkills.length > 0 && (
                        <div className="text-[11px] text-muted-ink">
                          Missing: {item.missingSkills.join(', ')}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>

                {/* SkillProof Evidence */}
                <tr>
                  <td className="py-4 pr-4 font-semibold text-primary-ink">
                    SkillProof Evidence
                    <div className="text-[11px] font-normal text-muted-ink">Weight 15%</div>
                  </td>
                  {compared.map((item) => (
                    <td key={item.application.id} className="py-4 px-4 align-top space-y-1">
                      <div className="text-sm font-bold num-tabular text-primary-ink">
                        {item.factors.skillProof.score !== null
                          ? `${item.factors.skillProof.score}%`
                          : 'No SkillProof yet'}
                      </div>
                      <div className="text-secondary-ink leading-snug">
                        {item.skillProofs.length > 0
                          ? `${item.skillProofs.length} proof${
                              item.skillProofs.length === 1 ? '' : 's'
                            }${
                              item.avgRubricScore !== null
                                ? ` · Avg rubric ${item.avgRubricScore}/100`
                                : ''
                            }`
                          : 'No portfolio evidence uploaded'}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Previous Gig Experience */}
                <tr>
                  <td className="py-4 pr-4 font-semibold text-primary-ink">
                    Previous Experience
                    <div className="text-[11px] font-normal text-muted-ink">Weight 20%</div>
                  </td>
                  {compared.map((item) => (
                    <td key={item.application.id} className="py-4 px-4 align-top space-y-1">
                      <div className="text-sm font-bold num-tabular text-primary-ink">
                        {item.factors.experience.score !== null
                          ? `${item.factors.experience.score}%`
                          : 'New Applicant'}
                      </div>
                      <div className="text-secondary-ink">
                        {item.factors.experience.note}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Completion Record */}
                <tr>
                  <td className="py-4 pr-4 font-semibold text-primary-ink">
                    Completion Record
                    <div className="text-[11px] font-normal text-muted-ink">Weight 15%</div>
                  </td>
                  {compared.map((item) => (
                    <td key={item.application.id} className="py-4 px-4 align-top space-y-1">
                      <div className="text-sm font-bold num-tabular text-primary-ink">
                        {item.hiringSummary.hasHiringHistory
                          ? item.factors.hiringRecord.score !== null
                            ? `${item.factors.hiringRecord.score}%`
                            : 'In progress'
                          : 'No history'}
                      </div>
                      <div className="text-secondary-ink">
                        {item.hiringSummary.hasHiringHistory
                          ? `${item.hiringSummary.completedGigs} completed / ${item.hiringSummary.totalHired} hired`
                          : 'No Previous Hiring History'}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Client Feedback & Reliability */}
                <tr>
                  <td className="py-4 pr-4 font-semibold text-primary-ink">
                    Client Feedback
                    <div className="text-[11px] font-normal text-muted-ink">Weight 10%</div>
                  </td>
                  {compared.map((item) => (
                    <td key={item.application.id} className="py-4 px-4 align-top space-y-1">
                      <div className="text-secondary-ink leading-snug">
                        {item.hiringSummary.clientFeedback.length > 0
                          ? `"${item.hiringSummary.clientFeedback[0].comment}"`
                          : 'No client reviews yet'}
                      </div>
                      <div className="text-[11px] text-muted-ink">
                        {item.hiringSummary.clientFeedback.length > 0
                          ? formatShortDate(item.hiringSummary.clientFeedback[0].date)
                          : item.factors.reliability.note}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Current Status & Quick Actions */}
                <tr>
                  <td className="py-4 pr-4 font-semibold text-primary-ink">
                    Status & Actions
                  </td>
                  {compared.map((item) => {
                    const canShortlist = ['Applied', 'Under Review'].includes(
                      item.application.status
                    );
                    const canHire = [
                      'Applied',
                      'Under Review',
                      'Shortlisted',
                    ].includes(item.application.status);
                    return (
                      <td key={item.application.id} className="py-4 px-4 align-top space-y-3">
                        <ApplicationStatusText status={item.application.status} />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onViewProfile(item.application.id);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border divider-hairline text-[11px] font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                          >
                            View Profile
                          </button>
                          {canShortlist && (
                            <button
                              type="button"
                              onClick={() => onShortlist(item.application.id)}
                              className="px-2.5 py-1.5 rounded-lg btn-brand text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Shortlist
                            </button>
                          )}
                          {canHire && !canShortlist && (
                            <button
                              type="button"
                              onClick={() => onHire(item.application.id)}
                              className="px-2.5 py-1.5 rounded-lg btn-brand text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Hire
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};
