import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentStatusText } from '../components/StatusText';
import { formatINR, formatShortDate } from '../utils/format';

export const EarningsPage: React.FC = () => {
  const { state, currentStudent } = useApp();

  const myPayments = useMemo(
    () => state.payments.filter((p) => p.studentId === currentStudent.id),
    [state.payments, currentStudent.id]
  );

  const myDisputes = useMemo(
    () => state.disputes.filter((d) => d.studentId === currentStudent.id),
    [state.disputes, currentStudent.id]
  );

  const totalPaid = myPayments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const approvedUnpaid = myPayments
    .filter((p) => p.status === 'Approved (Unpaid)')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAndProcessing = myPayments
    .filter((p) => p.status === 'Pending' || p.status === 'Processing')
    .reduce((sum, p) => sum + p.amount, 0);

  const completedGigsCount = state.applications.filter(
    (a) => a.studentId === currentStudent.id && a.status === 'Paid'
  ).length;

  const chartData = [
    { label: 'Paid', amount: totalPaid },
    { label: 'Approved', amount: approvedUnpaid },
    { label: 'Pending/Proc.', amount: pendingAndProcessing },
  ];

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-xl p-4 flex items-start gap-3 text-xs text-secondary-ink">
        <Info className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
        <span>
          All transactions shown here are <strong>simulated demo records</strong>. No real money has been transferred or secured. Pending and approved-unpaid amounts are kept separate from paid earnings.
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card rounded-xl p-5">
          <div className="text-xs text-secondary-ink">Total paid</div>
          <div className="text-2xl font-bold num-tabular text-emerald-600 dark:text-emerald-400 mt-1">
            {formatINR(totalPaid)}
          </div>
          <div className="text-[11px] text-muted-ink mt-1">Confirmed simulated payouts</div>
        </div>
        <div className="surface-card rounded-xl p-5">
          <div className="text-xs text-secondary-ink">Approved (unpaid)</div>
          <div className="text-2xl font-bold num-tabular text-[#D71920] dark:text-[#FF3038] mt-1">
            {formatINR(approvedUnpaid)}
          </div>
          <div className="text-[11px] text-muted-ink mt-1">Work approved, queued for payout</div>
        </div>
        <div className="surface-card rounded-xl p-5">
          <div className="text-xs text-secondary-ink">Pending / processing</div>
          <div className="text-2xl font-bold num-tabular text-amber-600 dark:text-amber-400 mt-1">
            {formatINR(pendingAndProcessing)}
          </div>
          <div className="text-[11px] text-muted-ink mt-1">Not counted toward confirmed earnings</div>
        </div>
        <div className="surface-card rounded-xl p-5">
          <div className="text-xs text-secondary-ink">Completed gigs</div>
          <div className="text-2xl font-bold num-tabular text-primary-ink mt-1">
            {completedGigsCount}
          </div>
          <div className="text-[11px] text-muted-ink mt-1">Recorded in Skill Passport</div>
        </div>
      </div>

      {/* Breakdown Chart */}
      <div className="surface-card rounded-xl p-5">
        <h3 className="text-base font-semibold text-primary-ink mb-4">Earnings Status Breakdown</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <Tooltip
                formatter={(val) => formatINR(Number(val))}
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="amount" fill="#D71920" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transaction History */}
      <section className="surface-card rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b divider-hairline">
          <h3 className="text-base font-semibold text-primary-ink">Payment Transaction History (Simulated)</h3>
        </div>
        {myPayments.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-secondary-ink">
            No payment records yet. Submit a deliverable on an active gig to generate a tracking record.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-ink border-b divider-hairline text-left">
                <tr>
                  <th className="py-3 px-5 font-medium">Reference</th>
                  <th className="py-3 px-4 font-medium">Gig</th>
                  <th className="py-3 px-4 font-medium">Employer</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-5 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divider-hairline">
                {myPayments.map((pay) => {
                  const gig = state.gigs.find((g) => g.id === pay.gigId);
                  const emp = state.employers.find((e) => e.id === pay.employerId);
                  return (
                    <tr key={pay.id} className="hover:bg-[var(--bg-subtle)]/40">
                      <td className="py-3.5 px-5 num-tabular text-xs font-semibold text-primary-ink whitespace-nowrap">
                        {pay.reference}
                      </td>
                      <td className="py-3.5 px-4 text-primary-ink">
                        <div className="font-medium">{gig?.title ?? 'Gig'}</div>
                        <div className="text-xs text-muted-ink">{pay.note}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-secondary-ink whitespace-nowrap">
                        {emp?.companyName ?? 'Employer'}
                      </td>
                      <td className="py-3.5 px-4">
                        <PaymentStatusText status={pay.status} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-muted-ink num-tabular whitespace-nowrap">
                        {formatShortDate(pay.date)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold num-tabular text-primary-ink whitespace-nowrap">
                        {formatINR(pay.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Disputes list if any */}
      {myDisputes.length > 0 && (
        <section className="surface-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b divider-hairline">
            <h3 className="text-base font-semibold text-primary-ink">Logged Disputes (Demo)</h3>
          </div>
          <div className="divide-y divider-hairline">
            {myDisputes.map((d) => {
              const gig = state.gigs.find((g) => g.id === d.gigId);
              return (
                <div key={d.id} className="px-5 py-4 text-xs space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-primary-ink">
                      {gig?.title} — {d.reason}
                    </span>
                    <span className="font-semibold text-amber-500">{d.status}</span>
                  </div>
                  <p className="text-secondary-ink">{d.description}</p>
                  {d.employerResponse && (
                    <p className="text-emerald-600 dark:text-emerald-400 pt-1">
                      Response: {d.employerResponse}
                    </p>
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
