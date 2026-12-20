import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_STATE } from '../data/seed';
import {
  Application,
  ApplicationStatus,
  AppState,
  DisputeRecord,
  EmployerProfile,
  Gig,
  NotificationItem,
  PaymentRecord,
  PracticeSubmission,
  RubricCriterion,
  SkillProofSubmission,
  StudentProfile,
  StudentSkill,
  Team,
  TeamTask,
  UserRole,
} from '../types';
import { genId, genTxnRef, todayISO } from '../utils/format';

const STORAGE_KEY = 'st_gigs_state_v1';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  state: AppState;
  currentStudent: StudentProfile;
  currentEmployer: EmployerProfile;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
  toggleTheme: () => void;
  setRole: (role: UserRole) => void;
  loginAsStudent: (studentId: string) => void;
  loginAsEmployer: (employerId: string) => void;
  registerStudent: (
    profile: Omit<StudentProfile, 'id' | 'joinedDate' | 'avatarUrl'>,
    initialSkillProofs?: Array<
      Omit<SkillProofSubmission, 'id' | 'studentId' | 'submittedDate' | 'status' | 'reviewDecision'>
    >
  ) => { studentId: string; isUpdate: boolean };
  registerEmployer: (
    profile: Omit<EmployerProfile, 'id' | 'joinedDate' | 'avatarUrl' | 'completedGigsCount' | 'reviews' | 'verificationStatus'>
  ) => { employerId: string | null; error?: string };
  logout: () => void;
  resetDemoData: () => void;

  // Profile & Skills
  updateStudentProfile: (updates: Partial<StudentProfile>) => void;
  updateEmployerProfile: (updates: Partial<EmployerProfile>) => void;
  setStudentSkills: (skills: StudentSkill[]) => void;

  // Gigs
  createGig: (gig: Omit<Gig, 'id' | 'employerId' | 'createdAt' | 'status'>) => Gig;
  updateGig: (gigId: string, updates: Partial<Omit<Gig, 'id' | 'employerId' | 'createdAt'>>) => void;
  updateGigStatus: (gigId: string, status: Gig['status']) => void;

  // Applications & Workflow
  applyToGig: (gigId: string, coverNote: string, attachedSkillProofIds: string[]) => boolean;
  updateApplicationStatus: (appId: string, status: ApplicationStatus, note: string, actor: 'student' | 'employer') => void;
  submitDeliverable: (appId: string, text: string, link: string, fileName?: string) => void;
  requestRevision: (appId: string, comment: string) => void;
  approveDeliverable: (appId: string, comment: string) => void;
  rejectApplication: (appId: string, reason: string) => void;
  requestPaidTrial: (appId: string, trialAmount: number, instructions: string) => void;
  submitDispute: (appId: string, reason: DisputeRecord['reason'], description: string) => void;
  resolveDispute: (disputeId: string, response: string) => void;

  // Payments
  markPaymentProcessing: (paymentId: string) => void;
  markPaymentPaid: (paymentId: string) => void;

  // SkillProof
  submitSkillProof: (
    data: Omit<SkillProofSubmission, 'id' | 'studentId' | 'submittedDate' | 'status' | 'reviewDecision'>
  ) => SkillProofSubmission;
  reviewSkillProof: (
    proofId: string,
    decision: 'Accepted' | 'Revision Requested',
    feedback: string,
    rubric: RubricCriterion[]
  ) => void;

  // Practice Arena (independent from paid client gigs)
  startPracticeChallenge: (challengeId: string) => void;
  submitPracticeChallenge: (
    challengeId: string,
    payload: {
      summaryNote: string;
      portfolioLink?: string;
      githubLink?: string;
      supportingDocLink?: string;
      fileName?: string;
      fileType?: PracticeSubmission['fileType'];
      filePreviewUrl?: string;
      achievementBadge?: string;
    }
  ) => void;
  addPracticeProofToPassport: (
    challengeId: string,
    title: string,
    skills: string[],
    submission: PracticeSubmission
  ) => void;

  // Teams
  createTeam: (name: string, gigId: string, description: string, leaderRoleId?: string) => Team | null;
  joinTeamRole: (teamId: string, roleId: string, roleTitle: string, agreedShare: number) => boolean;
  inviteMemberToTeam: (teamId: string, studentId: string, roleId: string, roleTitle: string, agreedShare: number) => boolean;
  confirmTeam: (teamId: string) => void;
  addTeamTask: (teamId: string, task: Omit<TeamTask, 'id' | 'revisionsCount' | 'comments'>) => void;
  updateTaskStatus: (teamId: string, taskId: string, status: TeamTask['status'], note?: string) => void;
  submitTaskDeliverable: (teamId: string, taskId: string, text: string, link?: string) => void;
  addTaskComment: (teamId: string, taskId: string, text: string) => void;
  replaceTeamMember: (teamId: string, oldStudentId: string, newStudentId: string) => void;

  // Notifications
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function mergeMissingById<T extends { id: string }>(existing: T[], seeded: T[]): T[] {
  const existingIds = new Set(existing.map((item) => item.id));
  const missing = seeded.filter((item) => !existingIds.has(item.id));
  return missing.length > 0 ? [...existing, ...missing] : existing;
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.gigs) || !Array.isArray(parsed.students)) {
      return SEED_STATE;
    }
    return {
      ...SEED_STATE,
      ...parsed,
      students: mergeMissingById(parsed.students, SEED_STATE.students),
      employers: mergeMissingById(parsed.employers ?? [], SEED_STATE.employers),
      gigs: mergeMissingById(parsed.gigs, SEED_STATE.gigs),
      skillProofs: mergeMissingById(parsed.skillProofs ?? [], SEED_STATE.skillProofs),
      applications: mergeMissingById(parsed.applications ?? [], SEED_STATE.applications),
      payments: mergeMissingById(parsed.payments ?? [], SEED_STATE.payments),
      notifications: mergeMissingById(parsed.notifications ?? [], SEED_STATE.notifications),
      practiceSubmissions: Array.isArray(parsed.practiceSubmissions)
        ? parsed.practiceSubmissions
        : [],
    };
  } catch {
    return SEED_STATE;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = genId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist to localStorage without blowing quota on huge object/data URLs
  useEffect(() => {
    try {
      const serializable: AppState = {
        ...state,
        skillProofs: state.skillProofs.map((sp) => ({
          ...sp,
          filePreviewUrl: sp.filePreviewUrl?.startsWith('blob:') ? undefined : sp.filePreviewUrl,
        })),
        practiceSubmissions: (state.practiceSubmissions ?? []).map((ps) => ({
          ...ps,
          filePreviewUrl: ps.filePreviewUrl?.startsWith('blob:') ? undefined : ps.filePreviewUrl,
        })),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const currentStudent = useMemo(
    () => state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0],
    [state.students, state.activeStudentId]
  );

  const currentEmployer = useMemo(
    () => state.employers.find((e) => e.id === state.activeEmployerId) ?? state.employers[0],
    [state.employers, state.activeEmployerId]
  );

  const addNotification = (
    prev: AppState,
    recipientRole: UserRole,
    recipientId: string,
    title: string,
    message: string,
    link?: string
  ): NotificationItem[] => [
    {
      id: genId('notif'),
      recipientRole,
      recipientId,
      title,
      message,
      date: todayISO(),
      read: false,
      link,
    },
    ...prev.notifications,
  ];

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, currentRole: role, isAuthenticated: true }));
    pushToast(`Switched to ${role === 'student' ? 'Student' : 'Employer'} workspace`, 'info');
  }, [pushToast]);

  const loginAsStudent = useCallback((studentId: string) => {
    setState((prev) => ({
      ...prev,
      currentRole: 'student',
      activeStudentId: studentId,
      isAuthenticated: true,
    }));
    const s = state.students.find((x) => x.id === studentId);
    pushToast(`Signed in as ${s?.fullName ?? 'Student'}`);
  }, [pushToast, state.students]);

  const loginAsEmployer = useCallback((employerId: string) => {
    setState((prev) => ({
      ...prev,
      currentRole: 'employer',
      activeEmployerId: employerId,
      isAuthenticated: true,
    }));
    const e = state.employers.find((x) => x.id === employerId);
    pushToast(`Signed in as ${e?.companyName ?? 'Employer'}`);
  }, [pushToast, state.employers]);

  const registerStudent = useCallback(
    (
      profile: Omit<StudentProfile, 'id' | 'joinedDate' | 'avatarUrl'>,
      initialSkillProofs: Array<
        Omit<SkillProofSubmission, 'id' | 'studentId' | 'submittedDate' | 'status' | 'reviewDecision'>
      > = []
    ): { studentId: string; isUpdate: boolean } => {
      const normalizedEmail = profile.email.trim().toLowerCase();
      const existing = state.students.find((s) => s.email.toLowerCase() === normalizedEmail);
      const studentId = existing ? existing.id : genId('stu');
      const isUpdate = Boolean(existing);

      const savedStudent: StudentProfile = {
        ...profile,
        id: studentId,
        email: profile.email.trim(),
        avatarUrl: existing?.avatarUrl ?? '',
        joinedDate: existing?.joinedDate ?? todayISO(),
      };

      const newProofs: SkillProofSubmission[] = initialSkillProofs.map((proof) => ({
        ...proof,
        id: genId('sp'),
        studentId,
        submittedDate: todayISO(),
        status: 'self-declared',
        reviewDecision: 'Pending',
      }));

      setState((prev) => {
        const existsNow = prev.students.some((s) => s.id === studentId);
        const nextStudents = existsNow
          ? prev.students.map((s) => (s.id === studentId ? savedStudent : s))
          : [savedStudent, ...prev.students];

        return {
          ...prev,
          students: nextStudents,
          skillProofs: newProofs.length > 0 ? [...newProofs, ...prev.skillProofs] : prev.skillProofs,
          activeStudentId: studentId,
          currentRole: 'student',
          isAuthenticated: true,
          notifications: addNotification(
            prev,
            'student',
            studentId,
            isUpdate ? 'Student profile updated' : 'Welcome to st. Gigs',
            profile.noProfessionalExperience
              ? 'Beginner profile ready — explore opportunities and build your portfolio with st. Gigs.'
              : 'Your skills and capability profile are ready inside your student workspace.',
            '/discover'
          ),
        };
      });

      pushToast(
        isUpdate
          ? `Profile updated for ${savedStudent.fullName}`
          : `Welcome to st. Gigs, ${savedStudent.fullName}`
      );
      return { studentId, isUpdate };
    },
    [pushToast, state.students]
  );

  const registerEmployer = useCallback(
    (
      profile: Omit<
        EmployerProfile,
        'id' | 'joinedDate' | 'avatarUrl' | 'completedGigsCount' | 'reviews' | 'verificationStatus'
      >
    ): { employerId: string | null; error?: string } => {
      const normalizedEmail = profile.email.trim().toLowerCase();
      const duplicate = state.employers.find((e) => e.email.toLowerCase() === normalizedEmail);
      if (duplicate) {
        return {
          employerId: null,
          error: 'A client account with this work email already exists. Please sign in instead.',
        };
      }
      const newEmployer: EmployerProfile = {
        ...profile,
        id: genId('emp'),
        email: profile.email.trim(),
        avatarUrl: '',
        verificationStatus: 'Pending Review (Demo)',
        completedGigsCount: 0,
        reviews: [],
        joinedDate: todayISO(),
      };
      setState((prev) => ({
        ...prev,
        employers: [newEmployer, ...prev.employers],
        activeEmployerId: newEmployer.id,
        currentRole: 'employer',
        isAuthenticated: true,
        notifications: addNotification(
          prev,
          'employer',
          newEmployer.id,
          'Client account created',
          'Your organisation profile is in Pending Review. You can post student gigs while verification is pending.',
          '/employer/post'
        ),
      }));
      pushToast(`Client account created for ${newEmployer.companyName}`);
      return { employerId: newEmployer.id };
    },
    [pushToast, state.employers]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(SEED_STATE);
    pushToast('Demo workspace reset to initial sample data', 'info');
  }, [pushToast]);

  const updateStudentProfile = useCallback(
    (updates: Partial<StudentProfile>) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === prev.activeStudentId ? { ...s, ...updates } : s
        ),
      }));
      pushToast('Profile updated');
    },
    [pushToast]
  );

  const updateEmployerProfile = useCallback(
    (updates: Partial<EmployerProfile>) => {
      setState((prev) => ({
        ...prev,
        employers: prev.employers.map((e) =>
          e.id === prev.activeEmployerId ? { ...e, ...updates } : e
        ),
      }));
      pushToast('Company profile updated');
    },
    [pushToast]
  );

  const setStudentSkills = useCallback((skills: StudentSkill[]) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === prev.activeStudentId ? { ...s, skills } : s
      ),
    }));
  }, []);

  const createGig = useCallback(
    (gigData: Omit<Gig, 'id' | 'employerId' | 'createdAt' | 'status'>): Gig => {
      const newGig: Gig = {
        ...gigData,
        id: genId('gig'),
        employerId: state.activeEmployerId,
        createdAt: todayISO(),
        status: 'Open',
      };
      setState((prev) => ({
        ...prev,
        gigs: [newGig, ...prev.gigs],
        notifications: addNotification(
          prev,
          'student',
          prev.activeStudentId,
          'New gig matches your feed',
          `${newGig.title} (₹${newGig.payment}) was just posted.`,
          '/discover'
        ),
      }));
      pushToast(`Published "${newGig.title}" to the student feed`);
      return newGig;
    },
    [pushToast, state.activeEmployerId]
  );

  const updateGig = useCallback(
    (gigId: string, updates: Partial<Omit<Gig, 'id' | 'employerId' | 'createdAt'>>) => {
      setState((prev) => ({
        ...prev,
        gigs: prev.gigs.map((g) => (g.id === gigId ? { ...g, ...updates } : g)),
      }));
      pushToast('Gig details updated');
    },
    [pushToast]
  );

  const updateGigStatus = useCallback(
    (gigId: string, status: Gig['status']) => {
      setState((prev) => ({
        ...prev,
        gigs: prev.gigs.map((g) => (g.id === gigId ? { ...g, status } : g)),
      }));
      pushToast(`Gig marked as ${status}`);
    },
    [pushToast]
  );

  const applyToGig = useCallback(
    (gigId: string, coverNote: string, attachedSkillProofIds: string[]): boolean => {
      const exists = state.applications.some(
        (a) => a.gigId === gigId && a.studentId === state.activeStudentId
      );
      if (exists) {
        pushToast('You have already applied to this gig', 'error');
        return false;
      }
      const gig = state.gigs.find((g) => g.id === gigId);
      if (!gig) return false;
      const newApp: Application = {
        id: genId('app'),
        gigId,
        studentId: state.activeStudentId,
        appliedDate: todayISO(),
        agreedPayment: gig.payment,
        status: 'Applied',
        coverNote,
        attachedSkillProofIds,
        timeline: [
          {
            status: 'Applied',
            date: todayISO(),
            note:
              attachedSkillProofIds.length > 0
                ? `Applied with ${attachedSkillProofIds.length} SkillProof item(s).`
                : 'Application submitted.',
            actor: 'student',
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
        notifications: addNotification(
          prev,
          'employer',
          gig.employerId,
          'New application received',
          `${currentStudent.fullName} applied for ${gig.title}.`,
          '/employer'
        ),
      }));
      pushToast(`Applied to ${gig.title}`);
      return true;
    },
    [currentStudent.fullName, pushToast, state.activeStudentId, state.applications, state.gigs]
  );

  const updateApplicationStatus = useCallback(
    (appId: string, status: ApplicationStatus, note: string, actor: 'student' | 'employer') => {
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === appId);
        if (!app) return prev;
        const gig = prev.gigs.find((g) => g.id === app.gigId);
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === appId
              ? {
                  ...a,
                  status,
                  employerComment: actor === 'employer' ? note : a.employerComment,
                  timeline: [...a.timeline, { status, date: todayISO(), note, actor }],
                }
              : a
          ),
          notifications: addNotification(
            prev,
            actor === 'employer' ? 'student' : 'employer',
            actor === 'employer' ? app.studentId : gig?.employerId ?? prev.activeEmployerId,
            `Application ${status.toLowerCase()}`,
            `${gig?.title ?? 'Gig'}: ${note}`,
            actor === 'employer' ? '/applications' : '/employer'
          ),
        };
      });
      pushToast(`Status updated to ${status}`);
    },
    [pushToast]
  );

  const submitDeliverable = useCallback(
    (appId: string, text: string, link: string, fileName?: string) => {
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === appId);
        if (!app) return prev;
        const gig = prev.gigs.find((g) => g.id === app.gigId);
        const existingPayment = prev.payments.find((p) => p.applicationId === appId);
        const nextPayments: PaymentRecord[] = existingPayment
          ? prev.payments.map((p) =>
              p.applicationId === appId ? { ...p, status: 'Pending', note: 'Deliverable submitted — awaiting employer review.' } : p
            )
          : [
              {
                id: genId('pay'),
                reference: genTxnRef(),
                gigId: app.gigId,
                applicationId: appId,
                studentId: app.studentId,
                employerId: gig?.employerId ?? prev.activeEmployerId,
                amount: app.agreedPayment,
                status: 'Pending',
                date: todayISO(),
                note: 'Awaiting employer approval (simulated).',
                isSimulated: true,
              },
              ...prev.payments,
            ];
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === appId
              ? {
                  ...a,
                  status: 'Submitted for Approval',
                  submissionText: text,
                  submissionLink: link,
                  submissionFileName: fileName ?? a.submissionFileName,
                  timeline: [
                    ...a.timeline,
                    {
                      status: 'Submitted for Approval',
                      date: todayISO(),
                      note: fileName ? `Submitted deliverable (${fileName}).` : 'Deliverable submitted for approval.',
                      actor: 'student',
                    },
                  ],
                }
              : a
          ),
          payments: nextPayments,
          notifications: addNotification(
            prev,
            'employer',
            gig?.employerId ?? prev.activeEmployerId,
            'Deliverable submitted',
            `Ready to review for ${gig?.title ?? 'gig'}.`,
            '/employer'
          ),
        };
      });
      pushToast('Deliverable submitted for employer approval');
    },
    [pushToast]
  );

  const requestRevision = useCallback(
    (appId: string, comment: string) => {
      updateApplicationStatus(appId, 'Revision Requested', comment || 'Please revise and resubmit.', 'employer');
    },
    [updateApplicationStatus]
  );

  const approveDeliverable = useCallback(
    (appId: string, comment: string) => {
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === appId);
        if (!app) return prev;
        const gig = prev.gigs.find((g) => g.id === app.gigId);
        const existingPay = prev.payments.find((p) => p.applicationId === appId);
        const payments: PaymentRecord[] = existingPay
          ? prev.payments.map((p) =>
              p.applicationId === appId
                ? {
                    ...p,
                    status: 'Approved (Unpaid)',
                    note: 'Deliverable approved — ready for simulated payout.',
                    date: todayISO(),
                  }
                : p
            )
          : [
              {
                id: genId('pay'),
                reference: genTxnRef(),
                gigId: app.gigId,
                applicationId: appId,
                studentId: app.studentId,
                employerId: gig?.employerId ?? prev.activeEmployerId,
                amount: app.agreedPayment,
                status: 'Approved (Unpaid)',
                date: todayISO(),
                note: 'Deliverable approved — ready for simulated payout.',
                isSimulated: true,
              },
              ...prev.payments,
            ];

        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === appId
              ? {
                  ...a,
                  status: 'Approved',
                  employerComment: comment || 'Deliverable approved.',
                  timeline: [
                    ...a.timeline,
                    {
                      status: 'Approved',
                      date: todayISO(),
                      note: comment || 'Deliverable approved by employer.',
                      actor: 'employer',
                    },
                  ],
                }
              : a
          ),
          payments,
          notifications: addNotification(
            prev,
            'student',
            app.studentId,
            'Project approved',
            `${gig?.title ?? 'Your gig'} was approved. Payment is queued for processing.`,
            '/earnings'
          ),
        };
      });
      pushToast('Deliverable approved and moved to payout queue');
    },
    [pushToast]
  );

  const rejectApplication = useCallback(
    (appId: string, reason: string) => {
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === appId);
        if (!app) return prev;
        const gig = prev.gigs.find((g) => g.id === app.gigId);
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === appId
              ? {
                  ...a,
                  status: 'Rejected',
                  rejectionReason: reason,
                  employerComment: reason,
                  timeline: [
                    ...a.timeline,
                    { status: 'Rejected', date: todayISO(), note: `Reason: ${reason}`, actor: 'employer' },
                  ],
                }
              : a
          ),
          notifications: addNotification(
            prev,
            'student',
            app.studentId,
            'Application update',
            `${gig?.title ?? 'Gig'}: ${reason}`,
            '/applications'
          ),
        };
      });
      pushToast('Applicant rejected with feedback reason', 'info');
    },
    [pushToast]
  );

  const requestPaidTrial = useCallback(
    (appId: string, trialAmount: number, instructions: string) => {
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === appId);
        if (!app) return prev;
        const gig = prev.gigs.find((g) => g.id === app.gigId);
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === appId
              ? {
                  ...a,
                  status: 'Shortlisted',
                  paidTrialRequested: true,
                  paidTrialAmount: trialAmount,
                  employerComment: `Paid trial requested (₹${trialAmount}): ${instructions}`,
                  timeline: [
                    ...a.timeline,
                    {
                      status: 'Shortlisted',
                      date: todayISO(),
                      note: `Employer requested a paid skill trial (₹${trialAmount}).`,
                      actor: 'employer',
                    },
                  ],
                }
              : a
          ),
          notifications: addNotification(
            prev,
            'student',
            app.studentId,
            'Paid trial invited',
            `${gig?.title ?? 'Gig'}: Submit a short paid trial (₹${trialAmount}) via SkillProof.`,
            '/skillproof'
          ),
        };
      });
      pushToast(`Paid trial request sent (₹${trialAmount})`);
    },
    [pushToast]
  );

  const submitDispute = useCallback(
    (appId: string, reason: DisputeRecord['reason'], description: string) => {
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === appId);
        if (!app) return prev;
        const gig = prev.gigs.find((g) => g.id === app.gigId);
        const dispute: DisputeRecord = {
          id: genId('disp'),
          applicationId: appId,
          gigId: app.gigId,
          studentId: app.studentId,
          employerId: gig?.employerId ?? prev.activeEmployerId,
          reason,
          description,
          status: 'Open (Demo)',
          createdAt: todayISO(),
        };
        return {
          ...prev,
          disputes: [dispute, ...prev.disputes],
          applications: prev.applications.map((a) =>
            a.id === appId
              ? {
                  ...a,
                  status: 'Disputed',
                  timeline: [
                    ...a.timeline,
                    { status: 'Disputed', date: todayISO(), note: `Dispute opened: ${reason}`, actor: 'student' },
                  ],
                }
              : a
          ),
          payments: prev.payments.map((p) =>
            p.applicationId === appId ? { ...p, status: 'Disputed' } : p
          ),
          notifications: addNotification(
            prev,
            'employer',
            gig?.employerId ?? prev.activeEmployerId,
            'Payment/work dispute logged',
            `${gig?.title ?? 'Gig'} — ${reason} (demo dispute workflow).`,
            '/employer/payments'
          ),
        };
      });
      pushToast('Dispute recorded in demo review queue', 'info');
    },
    [pushToast]
  );

  const resolveDispute = useCallback(
    (disputeId: string, response: string) => {
      setState((prev) => {
        const disp = prev.disputes.find((d) => d.id === disputeId);
        if (!disp) return prev;
        return {
          ...prev,
          disputes: prev.disputes.map((d) =>
            d.id === disputeId
              ? { ...d, status: 'Resolved (Demo)', employerResponse: response }
              : d
          ),
          notifications: addNotification(
            prev,
            'student',
            disp.studentId,
            'Dispute response received',
            response,
            '/earnings'
          ),
        };
      });
      pushToast('Dispute marked resolved (demo)');
    },
    [pushToast]
  );

  const markPaymentProcessing = useCallback(
    (paymentId: string) => {
      setState((prev) => {
        const pay = prev.payments.find((p) => p.id === paymentId);
        if (!pay) return prev;
        return {
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId ? { ...p, status: 'Processing', date: todayISO() } : p
          ),
          applications: pay.applicationId
            ? prev.applications.map((a) =>
                a.id === pay.applicationId
                  ? {
                      ...a,
                      status: 'Payment Processing',
                      timeline: [
                        ...a.timeline,
                        {
                          status: 'Payment Processing',
                          date: todayISO(),
                          note: `Simulated payout ${pay.reference} is processing.`,
                          actor: 'employer',
                        },
                      ],
                    }
                  : a
              )
            : prev.applications,
          notifications: addNotification(
            prev,
            'student',
            pay.studentId,
            'Payment processing',
            `Simulated payout of ₹${pay.amount} (${pay.reference}) is processing.`,
            '/earnings'
          ),
        };
      });
      pushToast('Payment moved to Processing');
    },
    [pushToast]
  );

  const markPaymentPaid = useCallback(
    (paymentId: string) => {
      setState((prev) => {
        const pay = prev.payments.find((p) => p.id === paymentId);
        if (!pay) return prev;
        const gig = prev.gigs.find((g) => g.id === pay.gigId);
        // Promote matching skill proofs or add completed-paid record to Skill Passport
        const nextEmployers = prev.employers.map((e) =>
          e.id === pay.employerId
            ? { ...e, completedGigsCount: e.completedGigsCount + 1 }
            : e
        );
        return {
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  status: 'Paid',
                  date: todayISO(),
                  note: `Simulated payout confirmed (${p.reference}). Demo record only.`,
                }
              : p
          ),
          applications: pay.applicationId
            ? prev.applications.map((a) =>
                a.id === pay.applicationId
                  ? {
                      ...a,
                      status: 'Paid',
                      timeline: [
                        ...a.timeline,
                        {
                          status: 'Paid',
                          date: todayISO(),
                          note: `Simulated payment ${pay.reference} completed.`,
                          actor: 'employer',
                        },
                      ],
                    }
                  : a
              )
            : prev.applications,
          employers: nextEmployers,
          notifications: addNotification(
            prev,
            'student',
            pay.studentId,
            'Payment marked Paid (Demo)',
            `₹${pay.amount} for ${gig?.title ?? 'your gig'} is now recorded in your Earnings & Skill Passport.`,
            '/earnings'
          ),
        };
      });
      pushToast('Payment marked Paid (simulated demo transaction)');
    },
    [pushToast]
  );

  const submitSkillProof = useCallback(
    (
      data: Omit<SkillProofSubmission, 'id' | 'studentId' | 'submittedDate' | 'status' | 'reviewDecision'>
    ): SkillProofSubmission => {
      const proof: SkillProofSubmission = {
        ...data,
        id: genId('sp'),
        studentId: state.activeStudentId,
        submittedDate: todayISO(),
        status: 'self-declared',
        reviewDecision: 'Pending',
      };
      setState((prev) => ({
        ...prev,
        skillProofs: [proof, ...prev.skillProofs],
        notifications: addNotification(
          prev,
          'employer',
          prev.activeEmployerId,
          'New SkillProof submission',
          `${currentStudent.fullName} submitted "${proof.title}" for review.`,
          '/employer/skillproof'
        ),
      }));
      pushToast('SkillProof evidence added to your passport');
      return proof;
    },
    [currentStudent.fullName, pushToast, state.activeStudentId]
  );

  const reviewSkillProof = useCallback(
    (
      proofId: string,
      decision: 'Accepted' | 'Revision Requested',
      feedback: string,
      rubric: RubricCriterion[]
    ) => {
      const totalWeight = rubric.reduce((acc, r) => acc + r.weight, 0) || 100;
      const weighted = rubric.reduce(
        (acc, r) => acc + ((r.score ?? 0) * r.weight) / totalWeight,
        0
      );
      const totalScore = Math.round(weighted);
      setState((prev) => {
        const sp = prev.skillProofs.find((x) => x.id === proofId);
        if (!sp) return prev;
        return {
          ...prev,
          skillProofs: prev.skillProofs.map((x) =>
            x.id === proofId
              ? {
                  ...x,
                  status: decision === 'Accepted' ? 'reviewed' : 'self-declared',
                  reviewDecision: decision,
                  reviewedByEmployerId: prev.activeEmployerId,
                  employerFeedback: feedback,
                  rubric,
                  rubricTotalScore: totalScore,
                }
              : x
          ),
          notifications: addNotification(
            prev,
            'student',
            sp.studentId,
            'SkillProof reviewed',
            `"${sp.title}" was marked ${decision} (${totalScore}/100 rubric score).`,
            '/skillproof'
          ),
        };
      });
      pushToast(`SkillProof review saved (${totalScore}/100)`);
    },
    [pushToast]
  );

  const startPracticeChallenge = useCallback(
    (challengeId: string) => {
      setState((prev) => {
        const list = prev.practiceSubmissions ?? [];
        const existing = list.find(
          (ps) => ps.challengeId === challengeId && ps.studentId === prev.activeStudentId
        );
        if (existing) return prev;
        const entry: PracticeSubmission = {
          id: genId('ps'),
          challengeId,
          studentId: prev.activeStudentId,
          status: 'In Progress',
          startedDate: todayISO(),
        };
        return {
          ...prev,
          practiceSubmissions: [entry, ...list],
        };
      });
      pushToast('Challenge added to your Practice Arena progress', 'info');
    },
    [pushToast]
  );

  const submitPracticeChallenge = useCallback(
    (
      challengeId: string,
      payload: {
        summaryNote: string;
        portfolioLink?: string;
        githubLink?: string;
        supportingDocLink?: string;
        fileName?: string;
        fileType?: PracticeSubmission['fileType'];
        filePreviewUrl?: string;
        achievementBadge?: string;
      }
    ) => {
      setState((prev) => {
        const list = prev.practiceSubmissions ?? [];
        const existing = list.find(
          (ps) => ps.challengeId === challengeId && ps.studentId === prev.activeStudentId
        );
        const now = todayISO();
        const updated: PracticeSubmission = existing
          ? {
              ...existing,
              ...payload,
              status: 'Submitted',
              submittedDate: now,
            }
          : {
              id: genId('ps'),
              challengeId,
              studentId: prev.activeStudentId,
              status: 'Submitted',
              startedDate: now,
              submittedDate: now,
              ...payload,
            };

        return {
          ...prev,
          practiceSubmissions: existing
            ? list.map((item) => (item.id === existing.id ? updated : item))
            : [updated, ...list],
          notifications: addNotification(
            prev,
            'student',
            prev.activeStudentId,
            'Practice challenge submitted',
            'Saved in your Practice Arena progress. This does not count as paid client work.',
            '/practice'
          ),
        };
      });
      pushToast('Practice submission saved in Practice Arena');
    },
    [pushToast]
  );

  const addPracticeProofToPassport = useCallback(
    (challengeId: string, title: string, skills: string[], submission: PracticeSubmission) => {
      const link = submission.portfolioLink || submission.githubLink || submission.supportingDocLink;
      const proof: SkillProofSubmission = {
        id: genId('sp'),
        studentId: state.activeStudentId,
        title: `[Practice Arena] ${title}`,
        description:
          submission.summaryNote ||
          'Practice Arena exercise completed independently (supporting evidence only, not paid client work).',
        evidenceType: 'project',
        skillsDemonstrated: skills,
        externalLink: link,
        fileName: submission.fileName,
        fileType:
          submission.fileType === 'image' ||
          submission.fileType === 'pdf' ||
          submission.fileType === 'video'
            ? submission.fileType
            : 'none',
        filePreviewUrl: submission.filePreviewUrl,
        submittedDate: todayISO(),
        status: 'self-declared',
        reviewDecision: 'Pending',
        isPaidTrial: false,
      };
      setState((prev) => ({
        ...prev,
        skillProofs: [proof, ...prev.skillProofs],
        practiceSubmissions: (prev.practiceSubmissions ?? []).map((ps) =>
          ps.challengeId === challengeId && ps.studentId === prev.activeStudentId
            ? { ...ps, addedToPassport: true }
            : ps
        ),
      }));
      pushToast('Added as supporting practice evidence to Skill Passport');
    },
    [pushToast, state.activeStudentId]
  );

  const createTeam = useCallback(
    (name: string, gigId: string, description: string, leaderRoleId?: string): Team | null => {
      const gig = state.gigs.find((g) => g.id === gigId);
      if (!gig) return null;
      const role =
        gig.teamRoles?.find((r) => r.id === leaderRoleId) ??
        gig.teamRoles?.[0] ?? {
          id: genId('role'),
          roleTitle: 'Team Lead',
          requiredSkill: gig.requiredSkills[0] ?? 'Teamwork',
          responsibility: 'Coordinate deliverables',
          payoutShare: Math.round(gig.payment / Math.max(1, gig.teamSize ?? 2)),
          openings: 1,
        };
      const team: Team = {
        id: genId('team'),
        name,
        gigId,
        employerId: gig.employerId,
        description,
        status: 'Forming',
        payoutLocked: false,
        members: [
          {
            studentId: currentStudent.id,
            name: currentStudent.fullName,
            roleId: role.id,
            roleTitle: role.roleTitle,
            agreedShare: role.payoutShare,
            joinedDate: todayISO(),
            isLeader: true,
            status: 'Active',
          },
        ],
        tasks: [],
        activityLog: [
          {
            id: genId('act'),
            text: `${currentStudent.fullName} created ${name} as ${role.roleTitle} (₹${role.payoutShare} pre-agreed share).`,
            date: todayISO(),
          },
        ],
        createdAt: todayISO(),
      };
      setState((prev) => ({
        ...prev,
        teams: [team, ...prev.teams],
      }));
      pushToast(`Created team "${name}"`);
      return team;
    },
    [currentStudent.fullName, currentStudent.id, pushToast, state.gigs]
  );

  const joinTeamRole = useCallback(
    (teamId: string, roleId: string, roleTitle: string, agreedShare: number): boolean => {
      const team = state.teams.find((t) => t.id === teamId);
      if (!team) return false;
      if (team.members.some((m) => m.studentId === currentStudent.id && m.status === 'Active')) {
        pushToast('You are already an active member of this team', 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                members: [
                  ...t.members,
                  {
                    studentId: currentStudent.id,
                    name: currentStudent.fullName,
                    roleId,
                    roleTitle,
                    agreedShare,
                    joinedDate: todayISO(),
                    isLeader: false,
                    status: 'Active',
                  },
                ],
                activityLog: [
                  {
                    id: genId('act'),
                    text: `${currentStudent.fullName} joined as ${roleTitle} (₹${agreedShare} share).`,
                    date: todayISO(),
                  },
                  ...t.activityLog,
                ],
              }
            : t
        ),
        notifications: addNotification(
          prev,
          'employer',
          team.employerId,
          'Teammate joined project',
          `${currentStudent.fullName} joined ${team.name} as ${roleTitle}.`,
          '/employer'
        ),
      }));
      pushToast(`Joined ${team.name} as ${roleTitle}`);
      return true;
    },
    [currentStudent.fullName, currentStudent.id, pushToast, state.teams]
  );

  const inviteMemberToTeam = useCallback(
    (teamId: string, studentId: string, roleId: string, roleTitle: string, agreedShare: number): boolean => {
      const student = state.students.find((s) => s.id === studentId);
      const team = state.teams.find((t) => t.id === teamId);
      if (!student || !team) return false;
      if (team.members.some((m) => m.studentId === studentId && m.status === 'Active')) {
        pushToast('Student is already in this team', 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                members: [
                  ...t.members,
                  {
                    studentId: student.id,
                    name: student.fullName,
                    roleId,
                    roleTitle,
                    agreedShare,
                    joinedDate: todayISO(),
                    isLeader: false,
                    status: 'Active',
                  },
                ],
                activityLog: [
                  {
                    id: genId('act'),
                    text: `${student.fullName} added as ${roleTitle} (₹${agreedShare} share).`,
                    date: todayISO(),
                  },
                  ...t.activityLog,
                ],
              }
            : t
        ),
        notifications: addNotification(
          prev,
          'student',
          student.id,
          'Invited to a team mission',
          `You joined ${team.name} as ${roleTitle}.`,
          '/teams'
        ),
      }));
      pushToast(`Added ${student.fullName} to ${team.name}`);
      return true;
    },
    [pushToast, state.students, state.teams]
  );

  const confirmTeam = useCallback(
    (teamId: string) => {
      setState((prev) => {
        const team = prev.teams.find((t) => t.id === teamId);
        if (!team) return prev;
        return {
          ...prev,
          teams: prev.teams.map((t) =>
            t.id === teamId
              ? {
                  ...t,
                  status: 'In Progress',
                  payoutLocked: true,
                  activityLog: [
                    {
                      id: genId('act'),
                      text: 'Team confirmed by employer. Pre-agreed payout shares are now locked.',
                      date: todayISO(),
                    },
                    ...t.activityLog,
                  ],
                }
              : t
          ),
          notifications: team.members
            .filter((m) => m.status === 'Active')
            .reduce(
              (notifs, member) => [
                {
                  id: genId('notif'),
                  recipientRole: 'student' as UserRole,
                  recipientId: member.studentId,
                  title: 'Team confirmed & payout locked',
                  message: `${team.name} is active. Your agreed share of ₹${member.agreedShare} is locked.`,
                  date: todayISO(),
                  read: false,
                  link: '/teams',
                },
                ...notifs,
              ],
              prev.notifications
            ),
        };
      });
      pushToast('Team confirmed and payout allocations locked');
    },
    [pushToast]
  );

  const addTeamTask = useCallback(
    (teamId: string, task: Omit<TeamTask, 'id' | 'revisionsCount' | 'comments'>) => {
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                tasks: [
                  ...t.tasks,
                  { ...task, id: genId('task'), revisionsCount: 0, comments: [] },
                ],
                activityLog: [
                  {
                    id: genId('act'),
                    text: `Task added: "${task.title}" assigned to ${task.roleTitle}.`,
                    date: todayISO(),
                  },
                  ...t.activityLog,
                ],
              }
            : t
        ),
      }));
      pushToast('Task added to team board');
    },
    [pushToast]
  );

  const updateTaskStatus = useCallback(
    (teamId: string, taskId: string, status: TeamTask['status'], note?: string) => {
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                tasks: t.tasks.map((task) =>
                  task.id === taskId
                    ? {
                        ...task,
                        status,
                        revisionsCount:
                          status === 'Revision Requested'
                            ? task.revisionsCount + 1
                            : task.revisionsCount,
                      }
                    : task
                ),
                activityLog: [
                  {
                    id: genId('act'),
                    text: note ?? `Task status updated to ${status}.`,
                    date: todayISO(),
                  },
                  ...t.activityLog,
                ],
              }
            : t
        ),
      }));
      pushToast(`Task marked ${status}`);
    },
    [pushToast]
  );

  const submitTaskDeliverable = useCallback(
    (teamId: string, taskId: string, text: string, link?: string) => {
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                tasks: t.tasks.map((task) =>
                  task.id === taskId
                    ? {
                        ...task,
                        status: 'Submitted',
                        deliverableText: text,
                        deliverableLink: link,
                      }
                    : task
                ),
                activityLog: [
                  {
                    id: genId('act'),
                    text: 'Member submitted deliverable for task review.',
                    date: todayISO(),
                  },
                  ...t.activityLog,
                ],
              }
            : t
        ),
      }));
      pushToast('Task deliverable submitted');
    },
    [pushToast]
  );

  const addTaskComment = useCallback(
    (teamId: string, taskId: string, text: string) => {
      const authorName =
        state.currentRole === 'student'
          ? currentStudent.fullName
          : currentEmployer.employerName;
      const authorRole: 'Student' | 'Employer' =
        state.currentRole === 'student' ? 'Student' : 'Employer';
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                tasks: t.tasks.map((task) =>
                  task.id === taskId
                    ? {
                        ...task,
                        comments: [
                          ...task.comments,
                          {
                            id: genId('c'),
                            authorName,
                            authorRole,
                            text,
                            date: todayISO(),
                          },
                        ],
                      }
                    : task
                ),
              }
            : t
        ),
      }));
    },
    [currentEmployer.employerName, currentStudent.fullName, state.currentRole]
  );

  const replaceTeamMember = useCallback(
    (teamId: string, oldStudentId: string, newStudentId: string) => {
      const newStudent = state.students.find((s) => s.id === newStudentId);
      if (!newStudent) return;
      setState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) => {
          if (t.id !== teamId) return t;
          const oldMember = t.members.find((m) => m.studentId === oldStudentId && m.status === 'Active');
          if (!oldMember) return t;
          return {
            ...t,
            members: [
              ...t.members.map((m) =>
                m.studentId === oldStudentId ? { ...m, status: 'Replaced' as const } : m
              ),
              {
                studentId: newStudent.id,
                name: newStudent.fullName,
                roleId: oldMember.roleId,
                roleTitle: oldMember.roleTitle,
                agreedShare: oldMember.agreedShare,
                joinedDate: todayISO(),
                isLeader: oldMember.isLeader,
                status: 'Active' as const,
              },
            ],
            tasks: t.tasks.map((task) =>
              task.assignedStudentId === oldStudentId && task.status !== 'Accepted'
                ? { ...task, assignedStudentId: newStudent.id }
                : task
            ),
            activityLog: [
              {
                id: genId('act'),
                text: `Backup workflow: ${newStudent.fullName} stepped into ${oldMember.roleTitle} (₹${oldMember.agreedShare} preserved share).`,
                date: todayISO(),
              },
              ...t.activityLog,
            ],
          };
        }),
      }));
      pushToast(`Backup member ${newStudent.fullName} assigned`);
    },
    [pushToast, state.students]
  );

  const markNotificationRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientRole === prev.currentRole &&
        n.recipientId ===
          (prev.currentRole === 'student' ? prev.activeStudentId : prev.activeEmployerId)
          ? { ...n, read: true }
          : n
      ),
    }));
  }, []);

  const value: AppContextValue = {
    state,
    currentStudent,
    currentEmployer,
    toasts,
    dismissToast,
    pushToast,
    toggleTheme,
    setRole,
    loginAsStudent,
    loginAsEmployer,
    registerStudent,
    registerEmployer,
    logout,
    resetDemoData,
    updateStudentProfile,
    updateEmployerProfile,
    setStudentSkills,
    createGig,
    updateGig,
    updateGigStatus,
    applyToGig,
    updateApplicationStatus,
    submitDeliverable,
    requestRevision,
    approveDeliverable,
    rejectApplication,
    requestPaidTrial,
    submitDispute,
    resolveDispute,
    markPaymentProcessing,
    markPaymentPaid,
    submitSkillProof,
    reviewSkillProof,
    startPracticeChallenge,
    submitPracticeChallenge,
    addPracticeProofToPassport,
    createTeam,
    joinTeamRole,
    inviteMemberToTeam,
    confirmTeam,
    addTeamTask,
    updateTaskStatus,
    submitTaskDeliverable,
    addTaskComment,
    replaceTeamMember,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
