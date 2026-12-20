import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Link as LinkIcon, Trash2 } from 'lucide-react';
import { SKILL_GROUPS } from '../data/skills';
import { ProficiencyLevel, SkillCategory, StudentSkill } from '../types';

interface SkillSelectorProps {
  selectedSkills: StudentSkill[];
  onChange: (next: StudentSkill[]) => void;
  compact?: boolean;
}

const PROFICIENCIES: ProficiencyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const SkillSelector: React.FC<SkillSelectorProps> = ({
  selectedSkills,
  onChange,
  compact = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('Technical Skills');
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  const selectedMap = new Map(selectedSkills.map((s) => [s.name, s]));

  const toggleSkill = (name: string, category: SkillCategory) => {
    if (selectedMap.has(name)) {
      onChange(selectedSkills.filter((s) => s.name !== name));
      if (expandedSkill === name) setExpandedSkill(null);
    } else {
      onChange([
        ...selectedSkills,
        {
          name,
          category,
          proficiency: 'Beginner',
          experienceDuration: 'Less than 6 months',
        },
      ]);
      setExpandedSkill(name);
    }
  };

  const updateSkill = (name: string, patch: Partial<StudentSkill>) => {
    onChange(
      selectedSkills.map((s) => (s.name === name ? { ...s, ...patch } : s))
    );
  };

  const activeGroup = SKILL_GROUPS.find((g) => g.category === activeCategory) ?? SKILL_GROUPS[0];

  return (
    <div className="space-y-5">
      {/* Category segmented selector */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--bg-subtle)] border divider-hairline">
        {SKILL_GROUPS.map((group) => {
          const count = selectedSkills.filter((s) => s.category === group.category).length;
          const isActive = group.category === activeCategory;
          return (
            <button
              key={group.category}
              type="button"
              onClick={() => setActiveCategory(group.category)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? 'bg-[#D71920] text-white shadow-sm'
                  : 'text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-surface)]'
              }`}
            >
              <span>{group.category.replace(' Skills', '').replace(' and Customer', ' & Customer')}</span>
              {count > 0 && (
                <span className={`num-tabular text-[11px] ${isActive ? 'text-white' : 'text-[#D71920]'}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Skill grid */}
      <div>
        <p className="text-xs text-secondary-ink mb-3">{activeGroup.description}</p>
        <div className={`grid gap-2.5 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
          {activeGroup.skills.map((skillName) => {
            const current = selectedMap.get(skillName);
            const isSelected = Boolean(current);
            return (
              <button
                key={skillName}
                type="button"
                onClick={() => toggleSkill(skillName, activeGroup.category)}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#D71920]/12 border-[#D71920] text-primary-ink'
                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-secondary-ink hover:border-[#FF3038]/60 hover:text-primary-ink'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{skillName}</div>
                  {current && (
                    <div className="text-xs text-[#D71920] dark:text-[#FF3038] mt-0.5">
                      {current.proficiency} · {current.experienceDuration}
                    </div>
                  )}
                </div>
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                    isSelected
                      ? 'bg-[#D71920] border-[#D71920] text-white'
                      : 'border-[var(--border-strong)] bg-transparent'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected skill proficiency & evidence editor */}
      {selectedSkills.length > 0 && !compact && (
        <div className="pt-4 border-t divider-hairline space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-primary-ink">
              Selected Skills ({selectedSkills.length})
            </h4>
            <span className="text-xs text-muted-ink">Set proficiency & optional evidence to boost match scores</span>
          </div>
          <div className="divide-y divider-hairline rounded-xl border divider-hairline overflow-hidden bg-[var(--bg-surface)]">
            {selectedSkills.map((skill) => {
              const isExpanded = expandedSkill === skill.name;
              return (
                <div key={skill.name} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-primary-ink">{skill.name}</span>
                      <span className="text-xs text-muted-ink ml-2">· {skill.category}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-subtle)]">
                        {PROFICIENCIES.map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => updateSkill(skill.name, { proficiency: level })}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              skill.proficiency === level
                                ? 'bg-[#D71920] text-white'
                                : 'text-secondary-ink hover:text-primary-ink'
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedSkill(isExpanded ? null : skill.name)}
                        className="p-1.5 rounded-lg text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
                        aria-label={`Toggle details for ${skill.name}`}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSkill(skill.name, skill.category)}
                        className="p-1.5 rounded-lg text-secondary-ink hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        aria-label={`Remove ${skill.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t divider-hairline grid grid-cols-1 md:grid-cols-3 gap-3">
                      <label className="block">
                        <span className="text-xs text-secondary-ink block mb-1">Experience duration</span>
                        <input
                          type="text"
                          value={skill.experienceDuration}
                          onChange={(e) => updateSkill(skill.name, { experienceDuration: e.target.value })}
                          placeholder="e.g., 6 months (college club)"
                          className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink focus:border-[#D71920]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs text-secondary-ink block mb-1">Supporting note</span>
                        <input
                          type="text"
                          value={skill.evidenceNote ?? ''}
                          onChange={(e) => updateSkill(skill.name, { evidenceNote: e.target.value })}
                          placeholder="Coursework, club project, or trial"
                          className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink focus:border-[#D71920]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs text-secondary-ink flex items-center gap-1 mb-1">
                          <LinkIcon className="w-3 h-3" /> Evidence URL (optional)
                        </span>
                        <input
                          type="url"
                          value={skill.evidenceUrl ?? ''}
                          onChange={(e) => updateSkill(skill.name, { evidenceUrl: e.target.value })}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink focus:border-[#D71920]"
                        />
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
