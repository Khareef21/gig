import { SkillProofSubmission, StudentProfile } from '../types';

export interface SkillPassportMetrics {
  skillsCount: number;
  skillsTarget: number;
  projectsCount: number;
  projectsTarget: number;
  linksCount: number;
  linksTarget: number;
  percentage: number;
  nextMilestoneText: string;
}

export function computeSkillPassportMetrics(
  student: StudentProfile,
  skillProofs: SkillProofSubmission[]
): SkillPassportMetrics {
  const myProofs = skillProofs.filter((sp) => sp.studentId === student.id);

  const skillsTarget = 8;
  const projectsTarget = 3;
  const linksTarget = 3;

  const skillsCount = student.skills.length;

  const skillProjectsCount = student.skills.reduce(
    (sum, s) => sum + (s.projects?.length ?? 0),
    0
  );
  const projectsCount = myProofs.length + skillProjectsCount;

  const skillLinks = new Set<string>();
  student.skills.forEach((s) => {
    if (s.evidenceUrl) skillLinks.add(s.evidenceUrl);
    const pl = s.portfolioLinks;
    if (pl?.portfolioUrl) skillLinks.add(pl.portfolioUrl);
    if (pl?.githubUrl) skillLinks.add(pl.githubUrl);
    if (pl?.behanceUrl) skillLinks.add(pl.behanceUrl);
    if (pl?.dribbbleUrl) skillLinks.add(pl.dribbbleUrl);
    if (pl?.driveUrl) skillLinks.add(pl.driveUrl);
    if (pl?.otherUrl) skillLinks.add(pl.otherUrl);
  });
  myProofs.forEach((sp) => {
    if (sp.externalLink) skillLinks.add(sp.externalLink);
  });
  const linksCount = skillLinks.size;

  const skillsRatio = Math.min(1, skillsCount / skillsTarget);
  const projectsRatio = Math.min(1, projectsCount / projectsTarget);
  const linksRatio = Math.min(1, linksCount / linksTarget);

  // Weighted completion matching clean dashboard ring
  const percentage = Math.min(
    100,
    Math.round(skillsRatio * 40 + projectsRatio * 35 + linksRatio * 25)
  );

  let nextMilestoneText = 'Your Skill Passport is complete and ready for clients.';
  if (projectsCount < projectsTarget) {
    const targetPct = Math.min(100, percentage + 10);
    nextMilestoneText = `Add one more project to reach ${targetPct}%.`;
  } else if (linksCount < linksTarget) {
    const targetPct = Math.min(100, percentage + 8);
    nextMilestoneText = `Add a portfolio link to reach ${targetPct}%.`;
  } else if (skillsCount < skillsTarget) {
    const targetPct = Math.min(100, percentage + 5);
    nextMilestoneText = `Add another skill to reach ${targetPct}%.`;
  }

  return {
    skillsCount,
    skillsTarget,
    projectsCount,
    projectsTarget,
    linksCount,
    linksTarget,
    percentage,
    nextMilestoneText,
  };
}
