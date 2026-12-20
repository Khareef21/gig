import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Loader2,
  ShieldAlert,
  Star,
  XCircle,
} from 'lucide-react';
import { ApplicationStatus, EvidenceStatus, PaymentStatus } from '../types';

export const ApplicationStatusText: React.FC<{ status: ApplicationStatus }> = ({ status }) => {
  const map: Record<ApplicationStatus, { color: string; icon: React.ReactNode }> = {
    Applied: { color: 'text-secondary-ink', icon: <Clock className="w-3.5 h-3.5" /> },
    'Under Review': { color: 'text-[#1D4ED8] dark:text-[#60A5FA]', icon: <Eye className="w-3.5 h-3.5" /> },
    Shortlisted: { color: 'text-brand', icon: <Star className="w-3.5 h-3.5" /> },
    Selected: { color: 'text-[#15803D] dark:text-[#4ADE80]', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    'Work in Progress': { color: 'text-[#1D4ED8] dark:text-[#60A5FA]', icon: <Loader2 className="w-3.5 h-3.5" /> },
    'Submitted for Approval': { color: 'text-[#B45309] dark:text-[#FBBF24]', icon: <FileCheck2 className="w-3.5 h-3.5" /> },
    'Revision Requested': { color: 'text-[#B45309] dark:text-[#FBBF24]', icon: <AlertCircle className="w-3.5 h-3.5" /> },
    Approved: { color: 'text-[#15803D] dark:text-[#4ADE80]', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    'Payment Processing': { color: 'text-[#1D4ED8] dark:text-[#60A5FA]', icon: <Clock className="w-3.5 h-3.5" /> },
    Paid: { color: 'text-[#15803D] dark:text-[#4ADE80]', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    Disputed: { color: 'text-[#B91C1C] dark:text-[#F87171]', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    Rejected: { color: 'text-muted-ink', icon: <XCircle className="w-3.5 h-3.5" /> },
  };
  const cfg = map[status] ?? map.Applied;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.color}`}>
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const PaymentStatusText: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const map: Record<PaymentStatus, { color: string; icon: React.ReactNode }> = {
    Pending: { color: 'text-[#B45309] dark:text-[#FBBF24]', icon: <Clock className="w-3.5 h-3.5" /> },
    'Approved (Unpaid)': { color: 'text-brand', icon: <FileCheck2 className="w-3.5 h-3.5" /> },
    Processing: { color: 'text-[#1D4ED8] dark:text-[#60A5FA]', icon: <Clock className="w-3.5 h-3.5" /> },
    Paid: { color: 'text-[#15803D] dark:text-[#4ADE80]', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    Disputed: { color: 'text-[#B91C1C] dark:text-[#F87171]', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
  };
  const cfg = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.color}`}>
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const EvidenceStatusText: React.FC<{ status: EvidenceStatus }> = ({ status }) => {
  const map: Record<EvidenceStatus, { label: string; color: string; icon: React.ReactNode }> = {
    'self-declared': {
      label: 'Self-declared skill',
      color: 'text-secondary-ink',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    reviewed: {
      label: 'Reviewed skill demonstration',
      color: 'text-brand',
      icon: <Eye className="w-3.5 h-3.5" />,
    },
    'completed-paid': {
      label: 'Completed paid work',
      color: 'text-[#15803D] dark:text-[#4ADE80]',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
  };
  const cfg = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.color}`}>
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};
