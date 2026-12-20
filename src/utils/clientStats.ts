import { Application, EmployerProfile, Gig, PaymentRecord } from '../types';

export interface ClientPreviousGigRecord {
  gigId: string;
  title: string;
  skillCategory: string;
  studentsHired: number;
  budget: number;
  completionStatus: 'Completed' | 'In Progress' | 'Closed' | 'Cancelled' | 'Open';
  paymentStatus: 'Paid' | 'Processing' | 'Approved (Unpaid)' | 'Pending' | 'Disputed' | 'No payouts yet';
  completionDate?: string;
}

export interface ClientHiringHistory {
  totalPosted: number;
  studentsHired: number;
  completedGigs: number;
  activeGigs: number;
  cancelledOrClosedGigs: number;
  totalPaidProcessed: number;
  completionRate: number | null;
  averageRating: number | null;
  reviewCount: number;
  isNewClient: boolean;
  isVerified: boolean;
  previousGigs: ClientPreviousGigRecord[];
}

const HIRED_STATUSES = new Set([
  'Selected',
  'Work in Progress',
  'Submitted for Approval',
  'Revision Requested',
  'Approved',
  'Payment Processing',
  'Paid',
]);

export function computeClientHiringHistory(
  employer: EmployerProfile,
  gigs: Gig[],
  applications: Application[],
  payments: PaymentRecord[]
): ClientHiringHistory {
  const employerGigs = gigs.filter((g) => g.employerId === employer.id);
  const employerGigIds = new Set(employerGigs.map((g) => g.id));
  const employerApps = applications.filter((a) => employerGigIds.has(a.gigId));
  const employerPayments = payments.filter((p) => p.employerId === employer.id);

  const hiredApps = employerApps.filter((a) => HIRED_STATUSES.has(a.status));
  const uniqueHiredStudents = new Set(hiredApps.map((a) => a.studentId)).size;

  const paidPayments = employerPayments.filter((p) => p.status === 'Paid');
  const totalPaidProcessed = paidPayments.reduce((sum, p) => sum + p.amount, 0);

  const previousGigs: ClientPreviousGigRecord[] = [];
  let completedGigsCount = 0;
  let activeGigsCount = 0;
  let cancelledOrClosedCount = 0;

  for (const gig of employerGigs) {
    const gigApps = employerApps.filter((a) => a.gigId === gig.id);
    const gigHired = gigApps.filter((a) => HIRED_STATUSES.has(a.status));
    const gigPayments = employerPayments.filter((p) => p.gigId === gig.id);
    const hasPaid = gigPayments.some((p) => p.status === 'Paid');
    const hasDisputed = gigPayments.some((p) => p.status === 'Disputed');
    const hasProcessing = gigPayments.some((p) => p.status === 'Processing');
    const hasApproved = gigPayments.some((p) => p.status === 'Approved (Unpaid)');
    const hasPending = gigPayments.some((p) => p.status === 'Pending');

    let completionStatus: ClientPreviousGigRecord['completionStatus'] = 'Open';
    if (gig.status === 'Cancelled') {
      completionStatus = 'Cancelled';
      cancelledOrClosedCount += 1;
    } else if (hasPaid || gigApps.some((a) => a.status === 'Paid')) {
      completionStatus = 'Completed';
      completedGigsCount += 1;
    } else if (gig.status === 'Closed') {
      completionStatus = 'Closed';
      cancelledOrClosedCount += 1;
    } else if (gig.status === 'In Progress' || gigHired.length > 0) {
      completionStatus = 'In Progress';
      activeGigsCount += 1;
    } else {
      activeGigsCount += 1;
    }

    let paymentStatus: ClientPreviousGigRecord['paymentStatus'] = 'No payouts yet';
    if (hasDisputed) paymentStatus = 'Disputed';
    else if (hasPaid) paymentStatus = 'Paid';
    else if (hasProcessing) paymentStatus = 'Processing';
    else if (hasApproved) paymentStatus = 'Approved (Unpaid)';
    else if (hasPending) paymentStatus = 'Pending';

    const paidDates = gigPayments
      .filter((p) => p.status === 'Paid')
      .map((p) => p.date)
      .sort()
      .reverse();

    if (gigHired.length > 0 || gig.status === 'Closed' || gig.status === 'Cancelled' || gigPayments.length > 0) {
      previousGigs.push({
        gigId: gig.id,
        title: gig.title,
        skillCategory: gig.category,
        studentsHired: gigHired.length,
        budget: gig.payment,
        completionStatus,
        paymentStatus,
        completionDate: paidDates[0],
      });
    }
  }

  // Sort completed & newest first
  previousGigs.sort((a, b) => {
    if (a.completionDate && b.completionDate) return b.completionDate.localeCompare(a.completionDate);
    if (a.completionDate) return -1;
    if (b.completionDate) return 1;
    return 0;
  });

  const resolvedDenominator = completedGigsCount + cancelledOrClosedCount;
  const completionRate =
    resolvedDenominator > 0 ? Math.round((completedGigsCount / resolvedDenominator) * 100) : null;

  const reviews = employer.reviews ?? [];
  const averageRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : null;

  const isNewClient =
    uniqueHiredStudents === 0 &&
    completedGigsCount === 0 &&
    totalPaidProcessed === 0 &&
    reviews.length === 0;

  return {
    totalPosted: employerGigs.length,
    studentsHired: uniqueHiredStudents,
    completedGigs: completedGigsCount,
    activeGigs: activeGigsCount,
    cancelledOrClosedGigs: cancelledOrClosedCount,
    totalPaidProcessed,
    completionRate,
    averageRating,
    reviewCount: reviews.length,
    isNewClient,
    isVerified: employer.verificationStatus === 'Verified (Demo)',
    previousGigs,
  };
}
