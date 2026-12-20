import {
  Application,
  Gig,
  ProficiencyLevel,
  SkillProofSubmission,
  StudentProfile,
} from '../types';

export interface RankingFactorScore {
  key: 'skill' | 'experience' | 'skillProof' | 'hiringRecord' | 'reliability';
  label: string;
  weight: number;
  /** 0-100 score when data exists; null when genuinely unavailable (e.g., beginner with no prior history) */
  score: number | null;
  /** Effective 0-100 contribution value used inside the bar/weighting */
  hasData: boolean;
  /** Short honest status note shown next to the bar */
  note: string;
}

export interface ApplicantHiringSummary {
  totalHired: number;
  completedGigs: number;
  activeGigs: number;
  disputedCount: number;
  rejectedCount: number;
  revisionCount: number;
  completionRate: number | null;
  hasHiringHistory: boolean;
  isNewApplicant: boolean;
  previousGigs: Array<{
    applicationId: string;
    gigId: string;
    gigTitle: string;
    category: string;
    status: Application['status'];
    appliedDate: string;
    agreedPayment: number;
    employerComment?: string;
    isRelevantToTarget: boolean;
  }>;
  clientFeedback: Array<{
    applicationId: string;
    gigTitle: string;
    comment: string;
    status: Application['status'];
    date: string;
  }>;
}

export interface RankedApplicantResult {
  application: Application;
  student: StudentProfile;
  gig: Gig;
  overallMatch: number;
  /** True when overall score incorporated alternative SkillProof/skills weighting instead of penalizing missing history */
  usedAlternativeEvidence: boolean;
  isTopRanked?: boolean;
  rank: number;
  primarySkill: string;
  matchedSkills: string[];
  missingSkills: string[];
  skillProofs: SkillProofSubmission[];
  relevantSkillProofs: SkillProofSubmission[];
  avgRubricScore: number | null;
  hiringSummary: ApplicantHiringSummary;
  factors: {
    skill: RankingFactorScore;
    experience: RankingFactorScore;
    skillProof: RankingFactorScore;
    hiringRecord: RankingFactorScore;
    reliability: RankingFactorScore;
  };
  /** Unboxed concise achievement labels derived strictly from real data */
  achievements: string[];
  /** Human-readable fairness/scoring explanation */
  scoringNote: string;
}

export const RANKING_WEIGHTS = {
  skill: 40,
  experience: 20,
  skillProof: 15,
  hiringRecord: 15,
  reliability: 10,
} as const;

const PROFICIENCY_VALUE: Record<ProficiencyLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

const HIRED_STATUSES = new Set<Application['status']>([
  'Selected',
  'Work in Progress',
  'Submitted for Approval',
  'Revision Requested',
  'Approved',
  'Payment Processing',
  'Paid',
]);

const COMPLETED_STATUSES = new Set<Application['status']>([
  'Approved',
  'Payment Processing',
  'Paid',
]);

const ACTIVE_STATUSES = new Set<Application['status']>([
  'Selected',
  'Work in Progress',
  'Submitted for Approval',
  'Revision Requested',
]);

export function calculateApplicantRanking(
  application: Application,
  student: StudentProfile,
  gig: Gig,
  allApplications: Application[],
  allGigs: Gig[],
  allSkillProofs: SkillProofSubmission[]
): Omit<RankedApplicantResult, 'rank' | 'isTopRanked'> {
  const gigMap = new Map(allGigs.map((g) => [g.id, g]));
  const studentSkillMap = new Map(
    student.skills.map((s) => [s.name.trim().toLowerCase(), s])
  );
  const reqSkillsLower = gig.requiredSkills.map((s) => s.trim().toLowerCase());

  const studentProofs = allSkillProofs.filter((sp) => sp.studentId === student.id);
  const relevantSkillProofs = studentProofs.filter((sp) => {
    const proofSkills = sp.skillsDemonstrated.map((x) => x.trim().toLowerCase());
    const skillOverlap = proofSkills.some((ps) => reqSkillsLower.includes(ps));
    const attachedToApp = application.attachedSkillProofIds.includes(sp.id);
    return skillOverlap || attachedToApp;
  });

  // ---------------------------------------------------
  // 1. Skill compatibility with the gig (40%)
  // ---------------------------------------------------
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  const requiredRank = PROFICIENCY_VALUE[gig.minProficiency];
  let skillDetailSum = 0;

  gig.requiredSkills.forEach((reqSkill) => {
    const key = reqSkill.trim().toLowerCase();
    const stuSkill = studentSkillMap.get(key);
    if (stuSkill) {
      matchedSkills.push(reqSkill);
      const stuRank = PROFICIENCY_VALUE[stuSkill.proficiency];
      // Base credit for matching skill + proficiency alignment
      const profMultiplier =
        stuRank >= requiredRank ? 1 : stuRank === requiredRank - 1 ? 0.8 : 0.65;
      // Verified / reviewed proof boosts confidence in this matched skill
      const hasReviewedProof = studentProofs.some(
        (sp) =>
          sp.status !== 'self-declared' &&
          sp.skillsDemonstrated.some((d) => d.trim().toLowerCase() === key)
      );
      const hasInlineEvidence = Boolean(
        stuSkill.evidenceNote ||
          stuSkill.evidenceUrl ||
          (stuSkill.projects && stuSkill.projects.length > 0)
      );
      const evidenceBonus = hasReviewedProof ? 0.1 : hasInlineEvidence ? 0.05 : 0;
      skillDetailSum += Math.min(1, profMultiplier * 0.9 + evidenceBonus);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const hasCategoryMatch =
    student.preferredCategories.includes(gig.category) ||
    student.skills.some((s) => s.category === gig.category);

  let rawSkillScore = 0;
  if (gig.requiredSkills.length > 0) {
    rawSkillScore = Math.round((skillDetailSum / gig.requiredSkills.length) * 100);
    // Small transferable category familiarity bonus when partial/zero exact match
    if (matchedSkills.length < gig.requiredSkills.length && hasCategoryMatch) {
      rawSkillScore = Math.min(100, rawSkillScore + 8);
    }
  } else {
    rawSkillScore = hasCategoryMatch ? 75 : 50;
  }

  const skillFactor: RankingFactorScore = {
    key: 'skill',
    label: 'Skill Compatibility',
    weight: RANKING_WEIGHTS.skill,
    score: rawSkillScore,
    hasData: true,
    note: `${matchedSkills.length}/${gig.requiredSkills.length} required skills matched`,
  };

  // ---------------------------------------------------
  // Gather actual hiring / application history (no fabrication)
  // ---------------------------------------------------
  const otherApps = allApplications.filter(
    (a) => a.studentId === student.id && a.id !== application.id
  );
  const hiredApps = otherApps.filter((a) => HIRED_STATUSES.has(a.status));
  const completedApps = hiredApps.filter((a) => COMPLETED_STATUSES.has(a.status));
  const activeApps = hiredApps.filter((a) => ACTIVE_STATUSES.has(a.status));
  const disputedApps = hiredApps.filter((a) => a.status === 'Disputed');
  const rejectedApps = otherApps.filter((a) => a.status === 'Rejected');
  const revisionCount = hiredApps.filter(
    (a) =>
      a.status === 'Revision Requested' ||
      a.timeline.some((t) => t.status === 'Revision Requested')
  ).length;

  const isRelevantGig = (otherGig?: Gig): boolean => {
    if (!otherGig) return false;
    if (otherGig.category === gig.category) return true;
    return otherGig.requiredSkills.some((rs) =>
      reqSkillsLower.includes(rs.trim().toLowerCase())
    );
  };

  const previousGigs = hiredApps
    .map((a) => {
      const otherGig = gigMap.get(a.gigId);
      return {
        applicationId: a.id,
        gigId: a.gigId,
        gigTitle: otherGig?.title ?? 'Previous Gig',
        category: otherGig?.category ?? 'General',
        status: a.status,
        appliedDate: a.appliedDate,
        agreedPayment: a.agreedPayment,
        employerComment: a.employerComment,
        isRelevantToTarget: isRelevantGig(otherGig),
      };
    })
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate));

  const clientFeedback = otherApps
    .filter((a) => Boolean(a.employerComment && a.employerComment.trim()))
    .map((a) => {
      const otherGig = gigMap.get(a.gigId);
      const lastEmployerEntry = [...a.timeline]
        .reverse()
        .find((t) => t.actor === 'employer');
      return {
        applicationId: a.id,
        gigTitle: otherGig?.title ?? 'Gig',
        comment: a.employerComment ?? '',
        status: a.status,
        date: lastEmployerEntry?.date ?? a.appliedDate,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const resolvedCount = completedApps.length + disputedApps.length;
  const completionRate =
    hiredApps.length > 0 && resolvedCount > 0
      ? Math.round((completedApps.length / resolvedCount) * 100)
      : hiredApps.length > 0 && activeApps.length > 0
      ? null
      : null;

  const hasHiringHistory = hiredApps.length > 0;
  const isNewApplicant =
    completedApps.length === 0 &&
    hiredApps.length === 0 &&
    student.noProfessionalExperience;

  const hiringSummary: ApplicantHiringSummary = {
    totalHired: hiredApps.length,
    completedGigs: completedApps.length,
    activeGigs: activeApps.length,
    disputedCount: disputedApps.length,
    rejectedCount: rejectedApps.length,
    revisionCount,
    completionRate,
    hasHiringHistory,
    isNewApplicant,
    previousGigs,
    clientFeedback,
  };

  // ---------------------------------------------------
  // 2. Relevant previous gig experience (20%)
  // ---------------------------------------------------
  const relevantCompleted = previousGigs.filter(
    (g) => g.isRelevantToTarget && COMPLETED_STATUSES.has(g.status)
  ).length;
  const relevantInProgress = previousGigs.filter(
    (g) => g.isRelevantToTarget && ACTIVE_STATUSES.has(g.status)
  ).length;

  const hasInlineProjectsOrNotes = student.skills.some(
    (s) =>
      reqSkillsLower.includes(s.name.trim().toLowerCase()) &&
      Boolean(
        s.evidenceNote ||
          s.evidenceUrl ||
          (s.projects && s.projects.length > 0)
      )
  );
  const reviewedRelevantProofs = relevantSkillProofs.filter(
    (sp) => sp.status !== 'self-declared'
  );

  let expScore: number | null = null;
  let expHasData = false;
  let expNote = 'No previous gig history yet';

  if (completedApps.length > 0 || activeApps.length > 0) {
    expHasData = true;
    const base =
      relevantCompleted * 45 +
      relevantInProgress * 22 +
      (completedApps.length - relevantCompleted) * 28 +
      (activeApps.length - relevantInProgress) * 14;
    const proofBoost = reviewedRelevantProofs.length > 0 ? 18 : hasInlineProjectsOrNotes ? 10 : 0;
    expScore = Math.min(100, Math.max(40, Math.round(base + proofBoost)));
    if (relevantCompleted > 0) {
      expNote = `${relevantCompleted} relevant completed gig${relevantCompleted === 1 ? '' : 's'}`;
    } else if (completedApps.length > 0) {
      expNote = `${completedApps.length} completed gig${completedApps.length === 1 ? '' : 's'} (other categories)`;
    } else {
      expNote = `${activeApps.length} active gig${activeApps.length === 1 ? '' : 's'} in progress`;
    }
  } else if (reviewedRelevantProofs.length > 0 || hasInlineProjectsOrNotes) {
    // Alternative evidence for beginners — do NOT penalize as 0
    expHasData = true;
    expScore = reviewedRelevantProofs.length > 0 ? 78 : 65;
    expNote =
      reviewedRelevantProofs.length > 0
        ? 'Beginner · SkillProof used as evidence'
        : 'Beginner · Project notes used as evidence';
  } else {
    expScore = null;
    expHasData = false;
    expNote = isNewApplicant
      ? 'New Applicant · No prior gigs'
      : 'No previous gig experience recorded';
  }

  const experienceFactor: RankingFactorScore = {
    key: 'experience',
    label: 'Relevant Experience',
    weight: RANKING_WEIGHTS.experience,
    score: expScore,
    hasData: expHasData,
    note: expNote,
  };

  // ---------------------------------------------------
  // 3. Work quality / SkillProof score (15%)
  // ---------------------------------------------------
  const scoredProofs = (relevantSkillProofs.length > 0 ? relevantSkillProofs : studentProofs).filter(
    (sp) => typeof sp.rubricTotalScore === 'number'
  );
  const avgRubricScore =
    scoredProofs.length > 0
      ? Math.round(
          scoredProofs.reduce((sum, sp) => sum + (sp.rubricTotalScore ?? 0), 0) /
            scoredProofs.length
        )
      : null;

  let proofScore: number | null = null;
  let proofHasData = false;
  let proofNote = 'No SkillProof submitted yet';

  if (relevantSkillProofs.length > 0) {
    proofHasData = true;
    const relevantScored = relevantSkillProofs.filter(
      (sp) => typeof sp.rubricTotalScore === 'number'
    );
    const hasCompletedPaidProof = relevantSkillProofs.some(
      (sp) => sp.status === 'completed-paid'
    );
    const hasReviewedProof = relevantSkillProofs.some(
      (sp) => sp.status === 'reviewed' && sp.reviewDecision === 'Accepted'
    );

    if (relevantScored.length > 0) {
      const avg = Math.round(
        relevantScored.reduce((sum, sp) => sum + (sp.rubricTotalScore ?? 0), 0) /
          relevantScored.length
      );
      proofScore = Math.min(100, avg + (hasCompletedPaidProof ? 5 : 0));
      proofNote = `Avg ${avg}/100 rubric across ${relevantScored.length} matching proof${
        relevantScored.length === 1 ? '' : 's'
      }`;
    } else if (hasCompletedPaidProof) {
      proofScore = 90;
      proofNote = 'Backed by completed paid work evidence';
    } else if (hasReviewedProof) {
      proofScore = 82;
      proofNote = 'Accepted SkillProof demonstration';
    } else {
      proofScore = 62;
      proofNote = 'Self-declared SkillProof awaiting review';
    }
  } else if (studentProofs.length > 0) {
    proofHasData = true;
    if (avgRubricScore !== null) {
      // Other-skill verified proofs show work quality, slightly discounted vs direct match
      proofScore = Math.max(55, Math.round(avgRubricScore * 0.85));
      proofNote = `${avgRubricScore}/100 rubric in other skill areas`;
    } else {
      proofScore = 58;
      proofNote = `${studentProofs.length} SkillProof item${
        studentProofs.length === 1 ? '' : 's'
      } in other skills`;
    }
  }

  const skillProofFactor: RankingFactorScore = {
    key: 'skillProof',
    label: 'SkillProof Quality',
    weight: RANKING_WEIGHTS.skillProof,
    score: proofScore,
    hasData: proofHasData,
    note: proofNote,
  };

  // ---------------------------------------------------
  // 4. Previous hiring and completion record (15%)
  // ---------------------------------------------------
  let hiringScore: number | null = null;
  let hiringHasData = false;
  let hiringNote = 'No Previous Hiring History';

  if (hiredApps.length > 0) {
    hiringHasData = true;
    if (resolvedCount > 0) {
      const rate = Math.round((completedApps.length / resolvedCount) * 100);
      hiringScore = Math.max(0, Math.min(100, rate - revisionCount * 5));
      hiringNote = `${completedApps.length}/${resolvedCount} resolved gigs completed`;
    } else {
      hiringScore = 80;
      hiringNote = `${activeApps.length} active hire${activeApps.length === 1 ? '' : 's'} (in progress)`;
    }
  }

  const hiringRecordFactor: RankingFactorScore = {
    key: 'hiringRecord',
    label: 'Hiring & Completion',
    weight: RANKING_WEIGHTS.hiringRecord,
    score: hiringScore,
    hasData: hiringHasData,
    note: hiringNote,
  };

  // ---------------------------------------------------
  // 5. Client ratings and reliability (10%)
  // ---------------------------------------------------
  // Note: Student profiles in st. Gigs do not fabricate numerical client star ratings.
  // Reliability uses verified delivery outcomes (no disputes, accepted proofs) and availability fit.
  const hasRealReliabilityEvidence =
    completedApps.length > 0 || disputedApps.length > 0 || reviewedRelevantProofs.length > 0;
  const fitsHours = student.weeklyAvailableHours >= gig.estimatedHours;

  let reliabilityScore: number | null = null;
  let reliabilityHasData = false;
  let reliabilityNote = 'No client reviews yet';

  if (hasRealReliabilityEvidence) {
    reliabilityHasData = true;
    let score = 78;
    if (completedApps.length > 0) score += 12;
    if (disputedApps.length === 0 && completedApps.length > 0) score += 5;
    if (disputedApps.length > 0) score -= disputedApps.length * 25;
    if (fitsHours) score += 5;
    reliabilityScore = Math.max(20, Math.min(100, score));
    reliabilityNote =
      disputedApps.length === 0
        ? completedApps.length > 0
          ? `Zero disputes · ${fitsHours ? 'Hours match' : 'Tight hours'}`
          : 'Reviewed proof · No disputes'
        : `${disputedApps.length} dispute record${disputedApps.length === 1 ? '' : 's'}`;
  } else {
    reliabilityScore = null;
    reliabilityHasData = false;
    reliabilityNote = 'No client ratings yet';
  }

  const reliabilityFactor: RankingFactorScore = {
    key: 'reliability',
    label: 'Reliability & Ratings',
    weight: RANKING_WEIGHTS.reliability,
    score: reliabilityScore,
    hasData: reliabilityHasData,
    note: reliabilityNote,
  };

  // ---------------------------------------------------
  // Weighted Overall Score with Fair Beginner Normalization
  // ---------------------------------------------------
  // Missing history factors (null) are excluded from the denominator so beginners
  // are evaluated fairly on their verified skills & SkillProof evidence rather
  // than being penalized with artificial zeros.
  const allFactors = [
    skillFactor,
    experienceFactor,
    skillProofFactor,
    hiringRecordFactor,
    reliabilityFactor,
  ];
  const scoredFactors = allFactors.filter(
    (f): f is RankingFactorScore & { score: number } => f.score !== null
  );
  const totalAvailableWeight = scoredFactors.reduce((sum, f) => sum + f.weight, 0);
  const weightedSum = scoredFactors.reduce((sum, f) => sum + f.score * f.weight, 0);

  const overallMatch =
    totalAvailableWeight > 0 ? Math.round(weightedSum / totalAvailableWeight) : rawSkillScore;

  const missingHistoryFactors = allFactors.filter((f) => f.score === null);
  const usedAlternativeEvidence =
    !hasHiringHistory && (reviewedRelevantProofs.length > 0 || hasInlineProjectsOrNotes);

  let scoringNote = 'Calculated across all 5 weighted ranking factors.';
  if (missingHistoryFactors.length > 0) {
    scoringNote = usedAlternativeEvidence
      ? `Re-weighted fairly using SkillProof & verified skills (no penalty for missing history).`
      : `Calculated from ${scoredFactors.length}/5 available factors; missing history is shown honestly, not scored as 0.`;
  }

  // Primary skill display: prefer top matched skill for this gig, otherwise highest-proficiency student skill
  const primarySkill =
    matchedSkills[0] ??
    [...student.skills].sort(
      (a, b) => PROFICIENCY_VALUE[b.proficiency] - PROFICIENCY_VALUE[a.proficiency]
    )[0]?.name ??
    'Generalist';

  // Concise achievement indicators (strictly from real records)
  const achievements: string[] = [];
  if (reviewedRelevantProofs.length > 0) {
    achievements.push('Reviewed SkillProof');
  } else if (studentProofs.some((sp) => sp.status !== 'self-declared')) {
    achievements.push('SkillProof on File');
  }
  if (completedApps.length > 0) {
    achievements.push(
      `${completedApps.length} Completed Gig${completedApps.length === 1 ? '' : 's'}`
    );
  } else if (isNewApplicant) {
    achievements.push('New Applicant');
  }
  if (gig.beginnerFriendly && isNewApplicant) {
    achievements.push('Beginner Eligible');
  }
  if (application.attachedSkillProofIds.length > 0) {
    achievements.push('Evidence Attached');
  }
  if (matchedSkills.length === gig.requiredSkills.length && gig.requiredSkills.length > 0) {
    achievements.push('All Skills Matched');
  }

  return {
    application,
    student,
    gig,
    overallMatch,
    usedAlternativeEvidence,
    primarySkill,
    matchedSkills,
    missingSkills,
    skillProofs: studentProofs,
    relevantSkillProofs,
    avgRubricScore,
    hiringSummary,
    factors: {
      skill: skillFactor,
      experience: experienceFactor,
      skillProof: skillProofFactor,
      hiringRecord: hiringRecordFactor,
      reliability: reliabilityFactor,
    },
    achievements: achievements.slice(0, 3),
    scoringNote,
  };
}

export function rankApplicantsForGig(
  gig: Gig,
  applications: Application[],
  students: StudentProfile[],
  allApplications: Application[],
  allGigs: Gig[],
  allSkillProofs: SkillProofSubmission[]
): RankedApplicantResult[] {
  const gigApps = applications.filter((a) => a.gigId === gig.id);
  const scored = gigApps
    .map((app) => {
      const student = students.find((s) => s.id === app.studentId);
      if (!student) return null;
      return calculateApplicantRanking(
        app,
        student,
        gig,
        allApplications,
        allGigs,
        allSkillProofs
      );
    })
    .filter((item): item is Omit<RankedApplicantResult, 'rank' | 'isTopRanked'> => item !== null);

  scored.sort((a, b) => {
    if (b.overallMatch !== a.overallMatch) return b.overallMatch - a.overallMatch;
    if ((b.factors.skill.score ?? 0) !== (a.factors.skill.score ?? 0)) {
      return (b.factors.skill.score ?? 0) - (a.factors.skill.score ?? 0);
    }
    return b.application.appliedDate.localeCompare(a.application.appliedDate);
  });

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    isTopRanked: idx === 0 && scored.length > 0,
  }));
}

export function rankAllEmployerApplicants(
  employerGigs: Gig[],
  applications: Application[],
  students: StudentProfile[],
  allApplications: Application[],
  allGigs: Gig[],
  allSkillProofs: SkillProofSubmission[]
): RankedApplicantResult[] {
  const gigMap = new Map(employerGigs.map((g) => [g.id, g]));
  const scored = applications
    .map((app) => {
      const gig = gigMap.get(app.gigId);
      const student = students.find((s) => s.id === app.studentId);
      if (!gig || !student) return null;
      return calculateApplicantRanking(
        app,
        student,
        gig,
        allApplications,
        allGigs,
        allSkillProofs
      );
    })
    .filter((item): item is Omit<RankedApplicantResult, 'rank' | 'isTopRanked'> => item !== null);

  scored.sort((a, b) => {
    if (b.overallMatch !== a.overallMatch) return b.overallMatch - a.overallMatch;
    return b.application.appliedDate.localeCompare(a.application.appliedDate);
  });

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    isTopRanked: idx === 0 && scored.length > 0,
  }));
}
