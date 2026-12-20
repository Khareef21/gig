export type UserRole = 'student' | 'employer';

export type SkillCategory =
  | 'Technical Skills'
  | 'Creative Skills'
  | 'Business and Customer Skills'
  | 'Operational Skills'
  | 'Professional Skills';

export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type WorkMode = 'Remote' | 'On-site' | 'Hybrid';

export type GigLevel = 'starter' | 'skill-based' | 'professional';

export type VerificationStatus =
  | 'Verified (Demo)'
  | 'Pending Review (Demo)'
  | 'Basic Profile (Demo)';

export type EvidenceType =
  | 'portfolio'
  | 'project'
  | 'link'
  | 'trial';

export type EvidenceStatus =
  | 'self-declared'
  | 'reviewed'
  | 'completed-paid';

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Selected'
  | 'Work in Progress'
  | 'Submitted for Approval'
  | 'Revision Requested'
  | 'Approved'
  | 'Payment Processing'
  | 'Paid'
  | 'Disputed'
  | 'Rejected';

export type PaymentStatus =
  | 'Pending'
  | 'Approved (Unpaid)'
  | 'Processing'
  | 'Paid'
  | 'Disputed';

export interface SkillProject {
  id: string;
  name: string;
  description: string;
  role: string;
  link?: string;
}

export interface SkillPortfolioLinks {
  portfolioUrl?: string;
  githubUrl?: string;
  behanceUrl?: string;
  dribbbleUrl?: string;
  driveUrl?: string;
  otherUrl?: string;
}

export interface StudentSkill {
  name: string;
  category: SkillCategory;
  proficiency: ProficiencyLevel;
  experienceDuration: string;
  description?: string;
  hasPreviousProjects?: boolean;
  projects?: SkillProject[];
  portfolioLinks?: SkillPortfolioLinks;
  evidenceNote?: string;
  evidenceUrl?: string;
}

export type StudentGender = 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say';

export interface StudentProfile {
  id: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: StudentGender;
  college: string;
  degree: string;
  academicYear: string;
  department?: string;
  location: string;
  avatarUrl: string;
  bio: string;
  noProfessionalExperience: boolean;
  skills: StudentSkill[];
  preferredCategories: SkillCategory[];
  weeklyAvailableHours: number;
  preferredWorkMode: WorkMode;
  earningTarget: number;
  minAcceptablePay: number;
  joinedDate: string;
}

export interface EmployerProfile {
  id: string;
  companyName: string;
  employerName: string;
  email: string;
  industry: string;
  organisationType?: string;
  websiteUrl?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  location: string;
  description: string;
  contactInfo: string;
  avatarUrl: string;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  completedGigsCount: number;
  paymentTerms: string;
  reviews: EmployerReview[];
  joinedDate: string;
}

export interface EmployerReview {
  id: string;
  reviewerName: string;
  gigTitle: string;
  rating: number;
  comment: string;
  date: string;
  isDemo: boolean;
}

export interface TeamRoleSpec {
  id: string;
  roleTitle: string;
  requiredSkill: string;
  responsibility: string;
  payoutShare: number;
  openings: number;
}

export interface Gig {
  id: string;
  employerId: string;
  title: string;
  description: string;
  category: SkillCategory;
  requiredSkills: string[];
  minProficiency: ProficiencyLevel;
  level: GigLevel;
  beginnerFriendly: boolean;
  payment: number;
  estimatedExpenses: number;
  openings: number;
  isTeamGig: boolean;
  teamSize?: number;
  teamRoles?: TeamRoleSpec[];
  location: string;
  workMode: 'Remote' | 'On-site';
  estimatedHours: number;
  deadline: string;
  deliverables: string[];
  acceptanceCriteria: string[];
  paymentTerms: string;
  status: 'Open' | 'In Progress' | 'Closed' | 'Cancelled';
  createdAt: string;
  isPaidTrialAvailable?: boolean;
}

export interface StatusTimelineEntry {
  status: ApplicationStatus;
  date: string;
  note: string;
  actor: 'student' | 'employer' | 'system';
}

export interface Application {
  id: string;
  gigId: string;
  studentId: string;
  appliedDate: string;
  agreedPayment: number;
  status: ApplicationStatus;
  coverNote: string;
  attachedSkillProofIds: string[];
  submissionText?: string;
  submissionLink?: string;
  submissionFileName?: string;
  employerComment?: string;
  rejectionReason?: string;
  paidTrialRequested?: boolean;
  paidTrialAmount?: number;
  timeline: StatusTimelineEntry[];
}

export interface RubricCriterion {
  id: string;
  label: string;
  weight: number;
  score?: number;
}

export interface SkillProofSubmission {
  id: string;
  studentId: string;
  title: string;
  description: string;
  evidenceType: EvidenceType;
  skillsDemonstrated: string[];
  externalLink?: string;
  fileName?: string;
  fileType?: 'image' | 'pdf' | 'video' | 'none';
  filePreviewUrl?: string;
  submittedDate: string;
  status: EvidenceStatus;
  reviewDecision?: 'Pending' | 'Accepted' | 'Revision Requested';
  reviewedByEmployerId?: string;
  employerFeedback?: string;
  rubric?: RubricCriterion[];
  rubricTotalScore?: number;
  isPaidTrial?: boolean;
  trialCompensation?: number;
}

export interface TaskComment {
  id: string;
  authorName: string;
  authorRole: 'Student' | 'Employer';
  text: string;
  date: string;
}

export interface TeamTask {
  id: string;
  title: string;
  description: string;
  assignedStudentId: string;
  roleTitle: string;
  deadline: string;
  status: 'To Do' | 'In Progress' | 'Submitted' | 'Revision Requested' | 'Accepted';
  deliverableText?: string;
  deliverableLink?: string;
  revisionsCount: number;
  comments: TaskComment[];
}

export interface TeamMember {
  studentId: string;
  name: string;
  roleId: string;
  roleTitle: string;
  agreedShare: number;
  joinedDate: string;
  isLeader: boolean;
  status: 'Active' | 'Replaced';
}

export interface Team {
  id: string;
  name: string;
  gigId: string;
  employerId: string;
  description: string;
  status: 'Forming' | 'Confirmed' | 'In Progress' | 'Completed';
  payoutLocked: boolean;
  members: TeamMember[];
  tasks: TeamTask[];
  activityLog: { id: string; text: string; date: string }[];
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  reference: string;
  gigId: string;
  applicationId?: string;
  teamId?: string;
  studentId: string;
  employerId: string;
  amount: number;
  status: PaymentStatus;
  date: string;
  note: string;
  isSimulated: true;
}

export interface DisputeRecord {
  id: string;
  applicationId: string;
  gigId: string;
  studentId: string;
  employerId: string;
  reason: 'Unfair work rejection' | 'Unapproved scope changes' | 'Delayed payment' | 'Missing payment';
  description: string;
  status: 'Open (Demo)' | 'Under Review (Demo)' | 'Resolved (Demo)';
  createdAt: string;
  employerResponse?: string;
}

export interface NotificationItem {
  id: string;
  recipientRole: UserRole;
  recipientId: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
}

export interface MatchBreakdown {
  score: number;
  skillScore: number;
  proficiencyScore: number;
  availabilityScore: number;
  preferenceScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  reasons: string[];
  eligible: boolean;
  eligibilityNote: string;
}

export type PracticeArenaCategory =
  | 'Video Editing'
  | 'Graphic Designing'
  | 'Web Development'
  | 'UI/UX Designing'
  | 'Content Writing'
  | 'Data Analysis'
  | 'Digital Marketing'
  | 'Online Tutoring'
  | 'Other';

export type PracticeArenaLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type PracticeSubmissionStatus = 'In Progress' | 'Submitted' | 'Reviewed';

export interface PracticeSubmission {
  id: string;
  challengeId: string;
  studentId: string;
  status: PracticeSubmissionStatus;
  startedDate: string;
  submittedDate?: string;
  reviewedDate?: string;
  summaryNote?: string;
  portfolioLink?: string;
  githubLink?: string;
  supportingDocLink?: string;
  fileName?: string;
  fileType?: 'image' | 'pdf' | 'video' | 'other' | 'none';
  filePreviewUrl?: string;
  reviewerFeedback?: string;
  achievementBadge?: string;
  addedToPassport?: boolean;
}

export interface AppState {
  currentRole: UserRole;
  activeStudentId: string;
  activeEmployerId: string;
  isAuthenticated: boolean;
  theme: 'dark' | 'light';
  students: StudentProfile[];
  employers: EmployerProfile[];
  gigs: Gig[];
  applications: Application[];
  skillProofs: SkillProofSubmission[];
  practiceSubmissions: PracticeSubmission[];
  teams: Team[];
  payments: PaymentRecord[];
  disputes: DisputeRecord[];
  notifications: NotificationItem[];
}
