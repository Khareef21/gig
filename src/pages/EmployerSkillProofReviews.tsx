import React, { useState } from 'react';
import { ExternalLink, FileText, Film, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EvidenceStatusText } from '../components/StatusText';
import { RUBRIC_TEMPLATES } from '../data/skills';
import { RubricCriterion } from '../types';
import { formatShortDate } from '../utils/format';

export const EmployerSkillProofReviews: React.FC = () => {
  const { state, reviewSkillProof } = useApp();
  const [selectedId, setSelectedId] = useState<string>(state.skillProofs[0]?.id ?? '');
  const [templateKey, setTemplateKey] = useState<string>('Video Editing');
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState('');

  const selected = state.skillProofs.find((sp) => sp.id === selectedId) ?? state.skillProofs[0];
  const student = selected ? state.students.find((s) => s.id === selected.studentId) : undefined;
  const template: RubricCriterion[] = RUBRIC_TEMPLATES[templateKey] ?? RUBRIC_TEMPLATES['Video Editing'];

  const totalScore = Math.round(
    template.reduce((acc, r) => acc + ((rubricScores[r.id] ?? 80) * r.weight) / 100, 0)
  );

  const handleDecision = (decision: 'Accepted' | 'Revision Requested') => {
    if (!selected) return;
    const scored = template.map((r) => ({ ...r, score: rubricScores[r.id] ?? 80 }));
    reviewSkillProof(
      selected.id,
      decision,
      feedback.trim() ||
        (decision === 'Accepted'
          ? 'Solid demonstration meeting the rubric criteria.'
          : 'Please tighten the deliverable based on the rubric feedback.'),
      scored
    );
    setFeedback('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-primary-ink">SkillProof Reviews</h2>
        <p className="text-xs text-secondary-ink mt-1">
          Score student work demonstrations with weighted rubrics. Accepted reviews promote the submission from self-declared to reviewed demonstration.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 surface-card rounded-xl overflow-hidden divide-y divider-hairline">
          {state.skillProofs.map((sp) => {
            const stu = state.students.find((s) => s.id === sp.studentId);
            const active = selected?.id === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  setSelectedId(sp.id);
                  setFeedback(sp.employerFeedback ?? '');
                }}
                className={`w-full text-left p-4 cursor-pointer transition-colors ${
                  active ? 'bg-[#D71920]/10' : 'hover:bg-[var(--bg-subtle)]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-primary-ink truncate">{sp.title}</div>
                    <div className="text-xs text-muted-ink mt-0.5">
                      {stu?.fullName} · {formatShortDate(sp.submittedDate)}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] shrink-0">
                    {sp.rubricTotalScore !== undefined ? `${sp.rubricTotalScore}/100` : sp.reviewDecision}
                  </span>
                </div>
                <div className="mt-2">
                  <EvidenceStatusText status={sp.status} />
                </div>
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="xl:col-span-7 surface-card rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b divider-hairline">
              <div>
                <h3 className="text-lg font-bold text-primary-ink">{selected.title}</h3>
                <p className="text-xs text-secondary-ink mt-1">
                  Submitted by {student?.fullName} · {selected.skillsDemonstrated.join(' · ')}
                </p>
              </div>
              <EvidenceStatusText status={selected.status} />
            </div>

            <p className="text-sm text-secondary-ink leading-relaxed">{selected.description}</p>

            {/* Preview area */}
            {selected.filePreviewUrl ? (
              <div className="rounded-xl overflow-hidden border divider-hairline bg-slate-950/30 p-3">
                {selected.fileType === 'image' && (
                  <img src={selected.filePreviewUrl} alt={selected.fileName ?? 'Evidence'} className="max-h-64 mx-auto rounded-lg" />
                )}
                {selected.fileType === 'video' && (
                  <video src={selected.filePreviewUrl} controls className="max-h-64 w-full rounded-lg" />
                )}
                {selected.fileType === 'pdf' && (
                  <iframe src={selected.filePreviewUrl} title="PDF preview" className="w-full h-64 rounded-lg bg-white" />
                )}
              </div>
            ) : (
              <div className="surface-subtle rounded-lg p-4 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-secondary-ink">
                  {selected.fileType === 'video' ? (
                    <Film className="w-4 h-4 text-[#D71920]" />
                  ) : selected.fileType === 'image' ? (
                    <ImageIcon className="w-4 h-4 text-[#D71920]" />
                  ) : (
                    <FileText className="w-4 h-4 text-[#D71920]" />
                  )}
                  <span>{selected.fileName ?? 'External project submission'}</span>
                </div>
                {selected.externalLink && (
                  <a
                    href={selected.externalLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#D71920] dark:text-[#FF3038] hover:underline inline-flex items-center gap-1"
                  >
                    Open link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {/* Rubric selector & sliders */}
            <div className="space-y-4 pt-3 border-t divider-hairline">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-primary-ink">Evaluation Rubric</h4>
                <select
                  value={templateKey}
                  onChange={(e) => {
                    setTemplateKey(e.target.value);
                    setRubricScores({});
                  }}
                  className="px-3 py-1.5 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                >
                  {Object.keys(RUBRIC_TEMPLATES).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                {template.map((r) => {
                  const val = rubricScores[r.id] ?? 80;
                  return (
                    <div key={r.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-primary-ink font-medium">
                          {r.label} <span className="text-muted-ink">({r.weight}%)</span>
                        </span>
                        <span className="num-tabular font-semibold text-[#D71920] dark:text-[#FF3038]">
                          {val}/100
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={val}
                        onChange={(e) =>
                          setRubricScores((prev) => ({ ...prev, [r.id]: Number(e.target.value) }))
                        }
                        className="w-full accent-[#D71920]"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-2 border-t divider-hairline">
                <span className="text-xs text-secondary-ink">Weighted rubric score</span>
                <span className="text-xl font-bold num-tabular text-[#D71920] dark:text-[#FF3038]">
                  {totalScore}/100
                </span>
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-primary-ink block mb-1">Written feedback</span>
              <textarea
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Highlight strengths and actionable next steps."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
            </label>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDecision('Revision Requested')}
                className="px-4 py-2 rounded-lg border border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 text-xs font-semibold cursor-pointer"
              >
                Request Revisions
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Accepted')}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Accept & Mark Reviewed
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
