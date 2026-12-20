import {
  Gig,
  MatchBreakdown,
  ProficiencyLevel,
  SkillProofSubmission,
  StudentProfile,
} from '../types';

const PROFICIENCY_RANK: Record<ProficiencyLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

export function calculateGigMatch(
  student: StudentProfile,
  gig: Gig,
  skillProofs: SkillProofSubmission[],
  completedGigIds: string[]
): MatchBreakdown {
  const studentSkillMap = new Map(
    student.skills.map((s) => [s.name.toLowerCase(), s])
  );

  const studentProofSkills = new Set(
    skillProofs
      .filter((sp) => sp.studentId === student.id && sp.status !== 'self-declared')
      .flatMap((sp) => sp.skillsDemonstrated.map((s) => s.toLowerCase()))
  );

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  gig.requiredSkills.forEach((req) => {
    if (studentSkillMap.has(req.toLowerCase())) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  });

  // 1. Required skill match (40%)
  const skillRatio =
    gig.requiredSkills.length > 0
      ? matchedSkills.length / gig.requiredSkills.length
      : 0.5;
  const skillScore = Math.round(skillRatio * 40);

  // 2. Proficiency & supporting evidence (25%)
  let profAccum = 0;
  const requiredRank = PROFICIENCY_RANK[gig.minProficiency];
  if (matchedSkills.length > 0) {
    matchedSkills.forEach((skillName) => {
      const s = studentSkillMap.get(skillName.toLowerCase());
      if (!s) return;
      const rank = PROFICIENCY_RANK[s.proficiency];
      const base = rank >= requiredRank ? 0.65 : 0.4;
      const hasInlineEvidence = Boolean(s.evidenceNote || s.evidenceUrl);
      const hasVerifiedProof = studentProofSkills.has(skillName.toLowerCase());
      const evidenceBonus = hasVerifiedProof ? 0.35 : hasInlineEvidence ? 0.2 : 0;
      profAccum += Math.min(1, base + evidenceBonus);
    });
    profAccum = profAccum / matchedSkills.length;
  }
  const proficiencyScore = Math.round(profAccum * 25);

  // 3. Availability & deadline compatibility (15%)
  const hoursRatio =
    student.weeklyAvailableHours >= gig.estimatedHours
      ? 1
      : student.weeklyAvailableHours / Math.max(1, gig.estimatedHours);
  const availabilityScore = Math.round(Math.min(1, hoursRatio) * 15);

  // 4. Student interests and preferences (20%)
  let prefPoints = 0;
  if (student.preferredCategories.includes(gig.category)) {
    prefPoints += 10;
  }
  if (
    student.preferredWorkMode === 'Hybrid' ||
    student.preferredWorkMode === gig.workMode
  ) {
    prefPoints += 6;
  }
  if (gig.payment >= student.minAcceptablePay) {
    prefPoints += 4;
  }
  const preferenceScore = Math.min(20, prefPoints);

  const score = Math.min(
    100,
    skillScore + proficiencyScore + availabilityScore + preferenceScore
  );

  // Build explainable reasons
  const reasons: string[] = [];
  if (matchedSkills.length > 0) {
    reasons.push(
      `Matches ${matchedSkills.length}/${gig.requiredSkills.length} required skills (${matchedSkills.join(', ')})`
    );
  } else {
    reasons.push('No direct skill overlap yet — consider adding matching skills');
  }

  const provenMatched = matchedSkills.filter((m) =>
    studentProofSkills.has(m.toLowerCase())
  );
  if (provenMatched.length > 0) {
    reasons.push(`Reviewed SkillProof backs up ${provenMatched.join(', ')}`);
  } else if (
    matchedSkills.some((m) => {
      const s = studentSkillMap.get(m.toLowerCase());
      return Boolean(s?.evidenceNote || s?.evidenceUrl);
    })
  ) {
    reasons.push('Inline project note strengthens your self-declared skills');
  }

  if (student.weeklyAvailableHours >= gig.estimatedHours) {
    reasons.push(
      `Fits within your ${student.weeklyAvailableHours}h/week availability (~${gig.estimatedHours}h needed)`
    );
  } else {
    reasons.push(
      `Needs ~${gig.estimatedHours}h, above your ${student.weeklyAvailableHours}h/week setting`
    );
  }

  if (gig.beginnerFriendly && student.noProfessionalExperience) {
    reasons.push('Accepts beginners with zero professional experience');
  } else if (student.preferredWorkMode === gig.workMode) {
    reasons.push(`Matches your preferred ${gig.workMode} work mode`);
  }

  let eligible = true;
  let eligibilityNote = 'Open to apply';
  if (student.noProfessionalExperience && !gig.beginnerFriendly) {
    if (completedGigIds.length === 0 && provenMatched.length === 0) {
      eligible = false;
      eligibilityNote = 'Prefers reviewed SkillProof or completed starter gig';
    } else {
      eligibilityNote = 'Eligible via SkillProof / prior gig';
    }
  } else if (gig.beginnerFriendly) {
    eligibilityNote = 'Beginner eligible — no work history needed';
  }

  return {
    score,
    skillScore,
    proficiencyScore,
    availabilityScore,
    preferenceScore,
    matchedSkills,
    missingSkills,
    reasons,
    eligible,
    eligibilityNote,
  };
}
