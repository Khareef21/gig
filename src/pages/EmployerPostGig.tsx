import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_SKILLS, SKILL_GROUPS } from '../data/skills';
import { GigLevel, ProficiencyLevel, SkillCategory, TeamRoleSpec } from '../types';
import { genId } from '../utils/format';

export const EmployerPostGig: React.FC = () => {
  const { createGig } = useApp();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Creative Skills');
  const [requiredSkills, setRequiredSkills] = useState<string[]>(['Video Editing']);
  const [minProficiency, setMinProficiency] = useState<ProficiencyLevel>('Beginner');
  const [level, setLevel] = useState<GigLevel>('starter');
  const [beginnerFriendly, setBeginnerFriendly] = useState(true);
  const [payment, setPayment] = useState(500);
  const [estimatedExpenses, setEstimatedExpenses] = useState(0);
  const [openings, setOpenings] = useState(1);
  const [isTeamGig, setIsTeamGig] = useState(false);
  const [location, setLocation] = useState('Remote');
  const [workMode, setWorkMode] = useState<'Remote' | 'On-site'>('Remote');
  const [estimatedHours, setEstimatedHours] = useState(3);
  const [deadline, setDeadline] = useState('2026-12-30');
  const [deliverablesText, setDeliverablesText] = useState('Final source files\nShort summary note');
  const [criteriaText, setCriteriaText] = useState('Matches brief guidelines\nDelivered before deadline');
  const [paymentTerms, setPaymentTerms] = useState('Simulated payout within 48 hours of approval.');
  const [teamRoles, setTeamRoles] = useState<TeamRoleSpec[]>([
    {
      id: genId('role'),
      roleTitle: 'Coordinator',
      requiredSkill: 'Teamwork',
      responsibility: 'Track progress and final submission.',
      payoutShare: 600,
      openings: 1,
    },
    {
      id: genId('role'),
      roleTitle: 'Contributor',
      requiredSkill: 'Content Creation',
      responsibility: 'Deliver assigned core outputs.',
      payoutShare: 400,
      openings: 1,
    },
  ]);

  const toggleSkill = (s: string) => {
    setRequiredSkills((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || requiredSkills.length === 0) return;
    const effectivePayment = isTeamGig
      ? teamRoles.reduce((sum, r) => sum + Number(r.payoutShare || 0), 0)
      : Number(payment);
    createGig({
      title: title.trim(),
      description: description.trim(),
      category,
      requiredSkills,
      minProficiency,
      level,
      beginnerFriendly,
      payment: effectivePayment,
      estimatedExpenses: Number(estimatedExpenses) || 0,
      openings: Number(openings) || 1,
      isTeamGig,
      teamSize: isTeamGig ? teamRoles.length : undefined,
      teamRoles: isTeamGig ? teamRoles : undefined,
      location: workMode === 'Remote' ? 'Remote' : location.trim() || 'On-site',
      workMode,
      estimatedHours: Number(estimatedHours) || 2,
      deadline,
      deliverables: deliverablesText.split('\n').map((s) => s.trim()).filter(Boolean),
      acceptanceCriteria: criteriaText.split('\n').map((s) => s.trim()).filter(Boolean),
      paymentTerms,
    });
    navigate('/employer/gigs');
  };

  return (
    <form onSubmit={handleSubmit} className="surface-card rounded-xl p-6 sm:p-8 space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-primary-ink">Post a Student Gig</h2>
        <p className="text-xs text-secondary-ink mt-1">
          Published gigs appear immediately in Student Discover Gigs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block sm:col-span-2">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Gig title *</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Campus Reel Editor"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Description *</span>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe scope, tools, and what success looks like for a student."
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          >
            {SKILL_GROUPS.map((g) => (
              <option key={g.category}>{g.category}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Opportunity level</span>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as GigLevel)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          >
            <option value="starter">Starter Gig (Zero experience)</option>
            <option value="skill-based">Skill-Based Gig</option>
            <option value="professional">Professional Gig</option>
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Minimum proficiency</span>
          <select
            value={minProficiency}
            onChange={(e) => setMinProficiency(e.target.value as ProficiencyLevel)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Work mode</span>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value as 'Remote' | 'On-site')}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          >
            <option value="Remote">Remote</option>
            <option value="On-site">On-site</option>
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Location</span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Deadline</span>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>

        {!isTeamGig && (
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Payment (₹)</span>
            <input
              type="number"
              min={100}
              step={50}
              value={payment}
              onChange={(e) => setPayment(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
            />
          </label>
        )}

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Estimated expenses (₹)</span>
          <input
            type="number"
            min={0}
            step={50}
            value={estimatedExpenses}
            onChange={(e) => setEstimatedExpenses(Number(e.target.value))}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Estimated working hours</span>
          <input
            type="number"
            min={1}
            step={0.5}
            value={estimatedHours}
            onChange={(e) => setEstimatedHours(Number(e.target.value))}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Openings</span>
          <input
            type="number"
            min={1}
            value={openings}
            onChange={(e) => setOpenings(Number(e.target.value))}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-6 text-xs">
        <label className="flex items-center gap-2 text-primary-ink cursor-pointer">
          <input
            type="checkbox"
            checked={beginnerFriendly}
            onChange={(e) => setBeginnerFriendly(e.target.checked)}
            className="accent-[#D71920]"
          />
          Accepts beginners with zero professional experience
        </label>
        <label className="flex items-center gap-2 text-primary-ink cursor-pointer">
          <input
            type="checkbox"
            checked={isTeamGig}
            onChange={(e) => setIsTeamGig(e.target.checked)}
            className="accent-[#D71920]"
          />
          Team-based gig (Crew Mission)
        </label>
      </div>

      {isTeamGig && (
        <div className="surface-subtle rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-primary-ink">Team Roles & Payout Shares</h3>
            <button
              type="button"
              onClick={() =>
                setTeamRoles((prev) => [
                  ...prev,
                  {
                    id: genId('role'),
                    roleTitle: 'Specialist',
                    requiredSkill: requiredSkills[0] ?? 'Teamwork',
                    responsibility: 'Role responsibility',
                    payoutShare: 300,
                    openings: 1,
                  },
                ])
              }
              className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Role
            </button>
          </div>
          {teamRoles.map((role, idx) => (
            <div key={role.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={role.roleTitle}
                onChange={(e) =>
                  setTeamRoles((prev) => prev.map((r, i) => (i === idx ? { ...r, roleTitle: e.target.value } : r)))
                }
                placeholder="Role title"
                className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-lg bg-[var(--bg-surface)] border divider-hairline"
              />
              <input
                type="text"
                value={role.responsibility}
                onChange={(e) =>
                  setTeamRoles((prev) => prev.map((r, i) => (i === idx ? { ...r, responsibility: e.target.value } : r)))
                }
                placeholder="Responsibility"
                className="sm:col-span-5 px-2.5 py-1.5 text-xs rounded-lg bg-[var(--bg-surface)] border divider-hairline"
              />
              <input
                type="number"
                value={role.payoutShare}
                onChange={(e) =>
                  setTeamRoles((prev) => prev.map((r, i) => (i === idx ? { ...r, payoutShare: Number(e.target.value) } : r)))
                }
                className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-lg bg-[var(--bg-surface)] border divider-hairline num-tabular"
              />
              <button
                type="button"
                onClick={() => setTeamRoles((prev) => prev.filter((_, i) => i !== idx))}
                className="sm:col-span-1 p-1.5 text-secondary-ink hover:text-rose-500 cursor-pointer"
                aria-label="Remove role"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div>
        <span className="text-xs font-semibold text-primary-ink block mb-2">
          Required skills * ({requiredSkills.length} selected)
        </span>
        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 rounded-lg bg-[var(--bg-subtle)] border divider-hairline">
          {ALL_SKILLS.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                requiredSkills.includes(skill)
                  ? 'bg-[#D71920] border-[#D71920] text-white'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-secondary-ink'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Deliverables (one per line)</span>
          <textarea
            rows={3}
            value={deliverablesText}
            onChange={(e) => setDeliverablesText(e.target.value)}
            className="w-full px-3.5 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-primary-ink block mb-1">Acceptance criteria (one per line)</span>
          <textarea
            rows={3}
            value={criteriaText}
            onChange={(e) => setCriteriaText(e.target.value)}
            className="w-full px-3.5 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-semibold text-primary-ink block mb-1">Payment terms</span>
        <input
          type="text"
          value={paymentTerms}
          onChange={(e) => setPaymentTerms(e.target.value)}
          className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
        />
      </label>

      <div className="flex justify-end gap-3 pt-4 border-t divider-hairline">
        <button
          type="button"
          onClick={() => navigate('/employer/gigs')}
          className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-semibold cursor-pointer"
        >
          Publish Gig
        </button>
      </div>
    </form>
  );
};
