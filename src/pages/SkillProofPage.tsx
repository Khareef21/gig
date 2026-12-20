import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Plus,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { EvidenceStatusText } from '../components/StatusText';
import { ALL_SKILLS } from '../data/skills';
import { EvidenceType } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

export const SkillProofPage: React.FC = () => {
  const { state, currentStudent, submitSkillProof } = useApp();
  const [activeTab, setActiveTab] = useState<'passport' | 'submit'>('passport');
  const [previewProofId, setPreviewProofId] = useState<string | null>(null);

  // Submission form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('portfolio');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    currentStudent.skills.slice(0, 2).map((s) => s.name)
  );
  const [externalLink, setExternalLink] = useState('');
  const [isPaidTrial, setIsPaidTrial] = useState(false);
  const [trialCompensation, setTrialCompensation] = useState(150);

  // File preview state
  const [fileName, setFileName] = useState<string | undefined>();
  const [fileType, setFileType] = useState<'image' | 'pdf' | 'video' | 'none'>('none');
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | undefined>();

  const myProofs = useMemo(
    () => state.skillProofs.filter((sp) => sp.studentId === currentStudent.id),
    [state.skillProofs, currentStudent.id]
  );

  const completedPaidApps = useMemo(
    () => state.applications.filter((a) => a.studentId === currentStudent.id && a.status === 'Paid'),
    [state.applications, currentStudent.id]
  );

  const previewProof = myProofs.find((sp) => sp.id === previewProofId);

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
      setFileType('none');
      setFilePreviewUrl(undefined);
    }
  };

  const toggleSkill = (name: string) => {
    setSelectedSkills((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || selectedSkills.length === 0) return;
    submitSkillProof({
      title: title.trim(),
      description: description.trim(),
      evidenceType,
      skillsDemonstrated: selectedSkills,
      externalLink: externalLink.trim() || undefined,
      fileName,
      fileType,
      filePreviewUrl,
      isPaidTrial,
      trialCompensation: isPaidTrial ? trialCompensation : undefined,
    });
    setTitle('');
    setDescription('');
    setExternalLink('');
    setFileName(undefined);
    setFileType('none');
    setFilePreviewUrl(undefined);
    setIsPaidTrial(false);
    setActiveTab('passport');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038]">
            SkillProof — Show What You Can Do
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-primary-ink mt-0.5">
            Skill Passport & Evidence
          </h2>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border divider-hairline">
          {[
            { id: 'passport', label: 'Skill Passport' },
            { id: 'submit', label: 'Submit Evidence' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as 'passport' | 'submit')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                activeTab === t.id ? 'bg-[#D71920] text-white' : 'text-secondary-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Three evidence status legend */}
      <div className="surface-card rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <EvidenceStatusText status="self-declared" />
          <p className="text-muted-ink mt-1">Uploaded portfolio or project awaiting review. Never treated as verified experience.</p>
        </div>
        <div>
          <EvidenceStatusText status="reviewed" />
          <p className="text-muted-ink mt-1">Scored by an employer using a weighted SkillProof rubric.</p>
        </div>
        <div>
          <EvidenceStatusText status="completed-paid" />
          <p className="text-muted-ink mt-1">Real completed gig with simulated payment confirmed in st. Gigs.</p>
        </div>
      </div>

      {activeTab === 'passport' && (
        <div className="space-y-6">
          {/* Completed paid gigs in Skill Passport */}
          <section className="surface-card rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b divider-hairline flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-primary-ink">Completed Paid Work History</h3>
                <p className="text-xs text-secondary-ink mt-0.5">Automatically populated when an employer marks your simulated payout as Paid.</p>
              </div>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 num-tabular">
                {completedPaidApps.length} completed
              </span>
            </div>
            {completedPaidApps.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-secondary-ink">
                No completed paid gigs yet. Finish a starter gig to unlock your first verified history entry.
              </div>
            ) : (
              <div className="divide-y divider-hairline">
                {completedPaidApps.map((app) => {
                  const gig = state.gigs.find((g) => g.id === app.gigId);
                  const employer = gig ? state.employers.find((e) => e.id === gig.employerId) : undefined;
                  return (
                    <div key={app.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-primary-ink">{gig?.title ?? 'Completed Gig'}</div>
                        <div className="text-xs text-muted-ink mt-0.5">
                          {employer?.companyName} · {gig?.requiredSkills.join(' · ')}
                        </div>
                        {app.employerComment && (
                          <p className="text-xs text-secondary-ink mt-1">“{app.employerComment}”</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-base font-bold num-tabular text-emerald-600 dark:text-emerald-400">
                          {formatINR(app.agreedPayment)}
                        </div>
                        <EvidenceStatusText status="completed-paid" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* SkillProof Submissions */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-primary-ink">Submitted Evidence ({myProofs.length})</h3>
              <button
                type="button"
                onClick={() => setActiveTab('submit')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Evidence
              </button>
            </div>

            {myProofs.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center text-sm text-secondary-ink">
                No evidence uploaded yet. Submit a college project, portfolio file, or GitHub link.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {myProofs.map((sp) => (
                  <article key={sp.id} className="surface-card rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                        <span className="capitalize">
                          {sp.evidenceType === 'link' ? 'External Link' : sp.evidenceType === 'trial' ? 'Practical Trial' : sp.evidenceType}
                          {sp.isPaidTrial && ` · Paid trial (${formatINR(sp.trialCompensation ?? 0)})`}
                        </span>
                        <span className="num-tabular">{formatShortDate(sp.submittedDate)}</span>
                      </div>
                      <h4 className="text-base font-semibold text-primary-ink">{sp.title}</h4>
                      <p className="text-xs text-secondary-ink leading-relaxed">{sp.description}</p>
                      <div className="text-xs text-muted-ink">
                        <span className="font-medium text-primary-ink">Skills:</span>{' '}
                        {sp.skillsDemonstrated.join(' · ')}
                      </div>
                      {sp.employerFeedback && (
                        <div className="surface-subtle rounded-lg p-3 text-xs text-secondary-ink">
                          <span className="font-semibold text-primary-ink">Employer feedback:</span>{' '}
                          {sp.employerFeedback}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t divider-hairline flex items-center justify-between gap-3">
                      <div>
                        <EvidenceStatusText status={sp.status} />
                        {sp.rubricTotalScore !== undefined && (
                          <div className="text-[11px] text-[#D71920] dark:text-[#FF3038] font-semibold num-tabular mt-0.5">
                            Rubric score: {sp.rubricTotalScore}/100
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {sp.externalLink && (
                          <a
                            href={sp.externalLink}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg border divider-hairline text-secondary-ink hover:text-primary-ink"
                            aria-label="Open external link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setPreviewProofId(sp.id)}
                          className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          Preview
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'submit' && (
        <form onSubmit={handleSubmit} className="surface-card rounded-xl p-6 space-y-5 max-w-3xl">
          <h3 className="text-lg font-semibold text-primary-ink">Add SkillProof Evidence</h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'portfolio', label: 'Portfolio upload' },
              { id: 'project', label: 'College project' },
              { id: 'link', label: 'GitHub / URL' },
              { id: 'trial', label: 'Practical trial' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEvidenceType(opt.id as EvidenceType)}
                className={`py-2.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                  evidenceType === opt.id
                    ? 'bg-[#D71920] border-[#D71920] text-white'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-secondary-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">Evidence title *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 60s Campus Event Recap Edit"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">Project description *</span>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, your exact contribution, and tools used."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1.5">External link (GitHub, Drive, Figma, YouTube)</span>
            <input
              type="url"
              value={externalLink}
              onChange={(e) => setExternalLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>

          {/* Browser file upload & live preview */}
          <div className="space-y-3">
            <span className="text-xs font-semibold text-primary-ink block">
              Upload preview file (Image, PDF, or short Video)
            </span>
            <label className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:border-[#D71920] transition-colors cursor-pointer text-center">
              <Upload className="w-5 h-5 text-[#D71920] mb-2" />
              <span className="text-xs font-semibold text-primary-ink">
                {fileName ? `Selected: ${fileName}` : 'Click to pick an image, PDF, or video file'}
              </span>
              <span className="text-[11px] text-muted-ink mt-1">
                Previews run directly in your browser without heavy server processing.
              </span>
              <input
                type="file"
                accept="image/*,video/*,application/pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {filePreviewUrl && (
              <div className="rounded-xl overflow-hidden border divider-hairline bg-slate-950/30 p-3">
                {fileType === 'image' && (
                  <img src={filePreviewUrl} alt={fileName ?? 'Preview'} className="max-h-64 mx-auto rounded-lg object-contain" />
                )}
                {fileType === 'video' && (
                  <video src={filePreviewUrl} controls className="max-h-64 w-full rounded-lg" />
                )}
                {fileType === 'pdf' && (
                  <iframe src={filePreviewUrl} title="PDF preview" className="w-full h-64 rounded-lg bg-white" />
                )}
              </div>
            )}
          </div>

          {/* Skills demonstrated */}
          <div>
            <span className="text-xs font-semibold text-primary-ink block mb-2">
              Skills demonstrated * ({selectedSkills.length} selected)
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 rounded-lg bg-[var(--bg-subtle)] border divider-hairline">
              {ALL_SKILLS.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                    selectedSkills.includes(skill)
                      ? 'bg-[#D71920] border-[#D71920] text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-secondary-ink'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          {evidenceType === 'trial' && (
            <div className="surface-subtle rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-primary-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPaidTrial}
                  onChange={(e) => setIsPaidTrial(e.target.checked)}
                  className="accent-[#D71920]"
                />
                This is a client-specific paid trial assignment
              </label>
              {isPaidTrial && (
                <input
                  type="number"
                  min={50}
                  step={25}
                  value={trialCompensation}
                  onChange={(e) => setTrialCompensation(Number(e.target.value))}
                  className="w-28 px-3 py-1.5 text-xs rounded-lg bg-[var(--bg-surface)] border divider-hairline num-tabular"
                />
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t divider-hairline">
            <button
              type="button"
              onClick={() => setActiveTab('passport')}
              className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Submit to SkillProof
            </button>
          </div>
        </form>
      )}

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewProof)}
        onClose={() => setPreviewProofId(null)}
        title={previewProof?.title ?? ''}
        subtitle={previewProof ? `${previewProof.evidenceType} · Submitted ${formatShortDate(previewProof.submittedDate)}` : undefined}
        maxWidth="lg"
      >
        {previewProof && (
          <div className="space-y-4">
            <EvidenceStatusText status={previewProof.status} />
            <p className="text-sm text-secondary-ink leading-relaxed">{previewProof.description}</p>

            {previewProof.filePreviewUrl ? (
              <div className="rounded-xl overflow-hidden border divider-hairline bg-slate-950/30 p-3">
                {previewProof.fileType === 'image' && (
                  <img src={previewProof.filePreviewUrl} alt={previewProof.fileName ?? 'Evidence'} className="max-h-72 mx-auto rounded-lg" />
                )}
                {previewProof.fileType === 'video' && (
                  <video src={previewProof.filePreviewUrl} controls className="max-h-72 w-full rounded-lg" />
                )}
                {previewProof.fileType === 'pdf' && (
                  <iframe src={previewProof.filePreviewUrl} title="PDF preview" className="w-full h-72 rounded-lg bg-white" />
                )}
              </div>
            ) : (
              <div className="surface-subtle rounded-xl p-6 text-center text-xs text-muted-ink flex flex-col items-center gap-2">
                {previewProof.fileType === 'video' ? (
                  <Film className="w-6 h-6 text-[#D71920]" />
                ) : previewProof.fileType === 'image' ? (
                  <ImageIcon className="w-6 h-6 text-[#D71920]" />
                ) : (
                  <FileText className="w-6 h-6 text-[#D71920]" />
                )}
                <span>
                  {previewProof.fileName
                    ? `Demo file recorded: ${previewProof.fileName} (upload a local file to see live browser preview).`
                    : 'No binary preview attached.'}
                </span>
              </div>
            )}

            {previewProof.rubric && previewProof.rubric.length > 0 && (
              <div className="pt-3 border-t divider-hairline space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-primary-ink">Evaluation Rubric</span>
                  <span className="font-bold num-tabular text-[#D71920] dark:text-[#FF3038]">
                    Total: {previewProof.rubricTotalScore}/100
                  </span>
                </div>
                <div className="divide-y divider-hairline rounded-lg border divider-hairline overflow-hidden">
                  {previewProof.rubric.map((r) => (
                    <div key={r.id} className="px-3.5 py-2 flex justify-between text-xs">
                      <span className="text-secondary-ink">{r.label} ({r.weight}%)</span>
                      <span className="num-tabular font-semibold text-primary-ink">{r.score ?? '—'}/100</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {previewProof.employerFeedback && (
              <div className="surface-subtle rounded-lg p-3.5 text-xs">
                <span className="font-semibold text-primary-ink block mb-1">Employer Feedback</span>
                <p className="text-secondary-ink">{previewProof.employerFeedback}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
