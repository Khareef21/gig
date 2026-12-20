import React, { useState } from 'react';
import { Check, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';
import { SkillSelector } from '../components/SkillSelector';
import { SKILL_GROUPS } from '../data/skills';
import { SkillCategory, WorkMode } from '../types';
import { calculateProfileCompletion } from '../utils/format';

export const StudentProfilePage: React.FC = () => {
  const { currentStudent, updateStudentProfile, setStudentSkills } = useApp();

  const [fullName, setFullName] = useState(currentStudent.fullName);
  const [college, setCollege] = useState(currentStudent.college);
  const [degree, setDegree] = useState(currentStudent.degree);
  const [academicYear, setAcademicYear] = useState(currentStudent.academicYear);
  const [location, setLocation] = useState(currentStudent.location);
  const [bio, setBio] = useState(currentStudent.bio);
  const [weeklyAvailableHours, setWeeklyAvailableHours] = useState(currentStudent.weeklyAvailableHours);
  const [preferredWorkMode, setPreferredWorkMode] = useState<WorkMode>(currentStudent.preferredWorkMode);
  const [earningTarget, setEarningTarget] = useState(currentStudent.earningTarget);
  const [minAcceptablePay, setMinAcceptablePay] = useState(currentStudent.minAcceptablePay);
  const [noExp, setNoExp] = useState(currentStudent.noProfessionalExperience);
  const [preferredCategories, setPreferredCategories] = useState<SkillCategory[]>(currentStudent.preferredCategories);

  const completion = calculateProfileCompletion({
    ...currentStudent,
    fullName,
    college,
    degree,
    location,
    bio,
    preferredCategories,
    weeklyAvailableHours,
    earningTarget,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile({
      fullName,
      college,
      degree,
      academicYear,
      location,
      bio,
      weeklyAvailableHours: Number(weeklyAvailableHours),
      preferredWorkMode,
      earningTarget: Number(earningTarget),
      minAcceptablePay: Number(minAcceptablePay),
      noProfessionalExperience: noExp,
      preferredCategories,
    });
  };

  const toggleCat = (cat: SkillCategory) => {
    setPreferredCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar src={currentStudent.avatarUrl} name={currentStudent.fullName} size="xl" />
          <div>
            <h2 className="text-xl font-bold text-primary-ink">{currentStudent.fullName}</h2>
            <p className="text-sm text-secondary-ink">
              {currentStudent.college} · {currentStudent.degree} ({currentStudent.academicYear})
            </p>
            <p className="text-xs text-muted-ink mt-0.5">{currentStudent.email}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-ink">Profile completion</div>
          <div className="text-2xl font-bold num-tabular text-[#D71920] dark:text-[#FF3038]">
            {completion}%
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="surface-card rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-primary-ink">Personal Details & Preferences</h3>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Full name</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">College</span>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Degree</span>
            <input
              type="text"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Academic year</span>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>4th Year</option>
              <option>Postgraduate</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Location</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Preferred work mode</span>
            <select
              value={preferredWorkMode}
              onChange={(e) => setPreferredWorkMode(e.target.value as WorkMode)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Weekly availability (hrs)</span>
            <input
              type="number"
              min={1}
              max={40}
              value={weeklyAvailableHours}
              onChange={(e) => setWeeklyAvailableHours(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Earning target (₹)</span>
            <input
              type="number"
              min={100}
              step={50}
              value={earningTarget}
              onChange={(e) => setEarningTarget(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Minimum acceptable pay (₹)</span>
            <input
              type="number"
              min={50}
              step={50}
              value={minAcceptablePay}
              onChange={(e) => setMinAcceptablePay(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs text-secondary-ink block mb-1">Short bio</span>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>

        <button
          type="button"
          onClick={() => setNoExp((v) => !v)}
          className={`w-full flex items-center justify-between gap-4 p-4 rounded-xl border text-left cursor-pointer ${
            noExp
              ? 'bg-[#D71920]/12 border-[#D71920]'
              : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)]'
          }`}
        >
          <div>
            <div className="text-sm font-semibold text-primary-ink">I have no professional experience</div>
            <p className="text-xs text-secondary-ink mt-0.5">
              Keeps starter gigs prioritized and allows college coursework & practice projects as evidence.
            </p>
          </div>
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
              noExp ? 'bg-[#D71920] border-[#D71920] text-white' : 'border-[var(--border-strong)]'
            }`}
          >
            {noExp && <Check className="w-3.5 h-3.5" />}
          </span>
        </button>

        <div>
          <span className="text-xs font-semibold text-primary-ink block mb-2">Preferred gig categories</span>
          <div className="flex flex-wrap gap-2">
            {SKILL_GROUPS.map((g) => (
              <button
                key={g.category}
                type="button"
                onClick={() => toggleCat(g.category)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  preferredCategories.includes(g.category)
                    ? 'bg-[#D71920] border-[#D71920] text-white'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-secondary-ink'
                }`}
              >
                {g.category}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Structured Skills Picker */}
      <section className="surface-card rounded-xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-primary-ink">Skill Matrix & Proficiency</h3>
          <p className="text-xs text-secondary-ink mt-0.5">
            Changes update your smart gig match scores immediately.
          </p>
        </div>
        <SkillSelector selectedSkills={currentStudent.skills} onChange={setStudentSkills} />
      </section>
    </div>
  );
};
