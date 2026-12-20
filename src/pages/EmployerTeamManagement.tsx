import React, { useMemo } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR, formatShortDate } from '../utils/format';

export const EmployerTeamManagement: React.FC = () => {
  const { state, currentEmployer, confirmTeam, updateTaskStatus } = useApp();

  const myTeams = useMemo(
    () => state.teams.filter((t) => t.employerId === currentEmployer.id),
    [state.teams, currentEmployer.id]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-primary-ink">Team Management ({myTeams.length})</h2>
        <p className="text-xs text-secondary-ink mt-1">
          Confirm forming teams to lock pre-agreed payout shares, then review individual member deliverables.
        </p>
      </div>

      {myTeams.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center text-sm text-secondary-ink">
          No teams assigned to your gigs yet. Post a team-based gig to invite student crews.
        </div>
      ) : (
        <div className="space-y-5">
          {myTeams.map((team) => {
            const gig = state.gigs.find((g) => g.id === team.gigId);
            const activeMembers = team.members.filter((m) => m.status === 'Active');
            return (
              <div key={team.id} className="surface-card rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-muted-ink">
                      {gig?.title} · {team.status}
                    </div>
                    <h3 className="text-lg font-bold text-primary-ink mt-0.5">{team.name}</h3>
                    <p className="text-xs text-secondary-ink mt-1">{team.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {team.payoutLocked ? (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> Shares Locked
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => confirmTeam(team.id)}
                        className="px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Team & Lock Payouts
                      </button>
                    )}
                  </div>
                </div>

                {/* Members */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeMembers.map((m) => (
                    <div key={m.studentId} className="surface-subtle rounded-lg p-3 flex justify-between items-center text-xs">
                      <div>
                        <div className="font-semibold text-primary-ink">{m.name}</div>
                        <div className="text-muted-ink">{m.roleTitle}</div>
                      </div>
                      <span className="font-bold num-tabular text-primary-ink">
                        {formatINR(m.agreedShare)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Deliverables review */}
                {team.tasks.length > 0 && (
                  <div className="pt-3 border-t divider-hairline divide-y divider-hairline">
                    {team.tasks.map((task) => (
                      <div key={task.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-semibold text-primary-ink">{task.title}</div>
                          <div className="text-muted-ink mt-0.5">
                            {task.roleTitle} · Due {formatShortDate(task.deadline)} · {task.status}
                          </div>
                          {task.deliverableText && (
                            <p className="text-secondary-ink mt-1">{task.deliverableText}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {task.status === 'Submitted' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  updateTaskStatus(team.id, task.id, 'Revision Requested', `Employer requested revision on "${task.title}".`)
                                }
                                className="px-3 py-1.5 rounded-lg border border-amber-500/40 text-amber-600 dark:text-amber-400 text-xs font-semibold cursor-pointer"
                              >
                                Revise
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateTaskStatus(team.id, task.id, 'Accepted', `Employer accepted "${task.title}".`)
                                }
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                              >
                                Accept
                              </button>
                            </>
                          )}
                          {task.status === 'Accepted' && (
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
