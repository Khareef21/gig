import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentStatusText } from '../components/StatusText';
import { formatINR, formatShortDate } from '../utils/format';

export const EmployerPayments: React.FC = () => {
  const {
    state,
    currentEmployer,
    markPaymentProcessing,
    markPaymentPaid,
    resolveDispute,
  } = useApp();
  const [responses, setResponses] = useState<Record<string, string>>({});

  const myPayments = useMemo(
    () => state.payments.filter((p) => p.employerId === currentEmployer.id),
    [state.payments, currentEmployer.id]
  );

  const myDisputes = useMemo(
    () => state.disputes.filter((d) => d.employerId === currentEmployer.id),
    [state.disputes, currentEmployer.id]
  );

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-xl p-4 flex items-start gap-3 text-xs text-secondary-ink">
        <Info className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
        <span>
          Simulated payouts update Student Earnings, goal progress, and the student’s Skill Passport automatically. No actual money moves.
        </span>
      </div>

      <section className="surface-card rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b divider-hairline">
          <h2 className="text-base font-semibold text-primary-ink">Simulated Payouts Ledger</h2>
        </div>
        {myPayments.length === 0 ? (
          <div className="p-10 text-center text-sm text-secondary-ink">No payment records yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-ink border-b divider-hairline text-left">
                <tr>
                  <th className="py-3 px-5 font-medium">Reference</th>
                  <th className="py-3 px-4 font-medium">Student</th>
                  <th className="py-3 px-4 font-medium">Gig</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divider-hairline">
                {myPayments.map((pay) => {
                  const stu = state.students.find((s) => s.id === pay.studentId);
                  const gig = state.gigs.find((g) => g.id === pay.gigId);
                  return (
                    <tr key={pay.id} className="hover:bg-[var(--bg-subtle)]/40">
                      <td className="py-3.5 px-5 num-tabular text-xs font-semibold text-primary-ink whitespace-nowrap">
                        {pay.reference}
                        <div className="text-[11px] font-normal text-muted-ink">{formatShortDate(pay.date)}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-primary-ink">{stu?.fullName ?? 'Student'}</td>
                      <td className="py-3.5 px-4 text-xs text-secondary-ink">{gig?.title ?? 'Gig'}</td>
                      <td className="py-3.5 px-4"><PaymentStatusText status={pay.status} /></td>
                      <td className="py-3.5 px-4 text-right font-bold num-tabular text-primary-ink">
                        {formatINR(pay.amount)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {pay.status === 'Approved (Unpaid)' && (
                          <button
                            type="button"
                            onClick={() => markPaymentProcessing(pay.id)}
                            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer mr-2"
                          >
                            Process
                          </button>
                        )}
                        {['Approved (Unpaid)', 'Processing', 'Pending'].includes(pay.status) && (
                          <button
                            type="button"
                            onClick={() => markPaymentPaid(pay.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            Mark Paid (Demo)
                          </button>
                        )}
                        {pay.status === 'Paid' && (
                          <span className="text-xs text-muted-ink">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {myDisputes.length > 0 && (
        <section className="surface-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b divider-hairline">
            <h3 className="text-base font-semibold text-primary-ink">Open Disputes (Demo)</h3>
          </div>
          <div className="divide-y divider-hairline">
            {myDisputes.map((d) => {
              const gig = state.gigs.find((g) => g.id === d.gigId);
              const stu = state.students.find((s) => s.id === d.studentId);
              return (
                <div key={d.id} className="p-5 space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-primary-ink">
                      {gig?.title} · {stu?.fullName} — {d.reason}
                    </span>
                    <span className="font-semibold text-amber-500">{d.status}</span>
                  </div>
                  <p className="text-secondary-ink">{d.description}</p>
                  {d.status !== 'Resolved (Demo)' && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={responses[d.id] ?? ''}
                        onChange={(e) => setResponses((p) => ({ ...p, [d.id]: e.target.value }))}
                        placeholder="Write resolution note..."
                        className="flex-1 px-3 py-2 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          resolveDispute(
                            d.id,
                            responses[d.id]?.trim() || 'Reviewed and resolved in demo workspace.'
                          )
                        }
                        className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Resolve
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
