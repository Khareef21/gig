export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '—';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function genTxnRef(): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return `TXN-STG-${num}`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  const now = new Date().setHours(0, 0, 0, 0);
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
}

export function calculateProfileCompletion(student: {
  fullName: string;
  email: string;
  college: string;
  degree: string;
  location: string;
  bio: string;
  skills: unknown[];
  preferredCategories: unknown[];
  weeklyAvailableHours: number;
  earningTarget: number;
}): number {
  let score = 0;
  if (student.fullName) score += 10;
  if (student.email) score += 10;
  if (student.college) score += 10;
  if (student.degree) score += 10;
  if (student.location) score += 10;
  if (student.bio && student.bio.length > 20) score += 10;
  if (student.skills.length >= 1) score += 10;
  if (student.skills.length >= 3) score += 10;
  if (student.preferredCategories.length >= 1) score += 10;
  if (student.weeklyAvailableHours > 0 && student.earningTarget > 0) score += 10;
  return Math.min(100, score);
}
