import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { Avatar } from '../components/Avatar';
import { TeamTask } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

export const MyTeams: React.FC = () => {
  const {
    state,
    currentStudent,
    createTeam,
    joinTeamRole,
    inviteMemberToTeam,
    addTeamTask,
    updateTaskStatus,
    submitTaskDeliverable,
    addTaskComment,
    replaceTeamMember,
  } = useApp();

  const [selectedTeamId, setSelectedTeamId] = useState<string>(state.teams[0]?.id ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamGigId, setNewTeamGigId] = useState(
    state.gigs.find((g) => g.isTeamGig)?.id ?? state.gigs[0]?.id ?? ''
  );
  const [newTeamDesc, setNewTeamDesc] = useState('');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('2026-12-28');
  const [taskAssigneeId, setTaskAssigneeId] = useState(currentStudent.id);

  const [deliverTask, setDeliverTask] = useState<TeamTask | null>(null);
  const [delivText, setDelivText] = useState('');
  const [delivLink, setDelivLink] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteStudentId, setInviteStudentId] = useState(
    state.students.find((s) => s.id !== currentStudent.id)?.id ?? ''
  );
  const [inviteRoleTitle, setInviteRoleTitle] = useState('Support Specialist');
  const [inviteShare, setInviteShare] = useState(500);

  const teamGigs = useMemo(() => state.gigs.filter((g) => g.isTeamGig), [state.gigs]);
  const selectedTeam = state.teams.find((t) => t.id === selectedTeamId) ?? state.teams[0];
  const selectedGig = selectedTeam ? state.gigs.find((g) => g.id === selectedTeam.gigId) : undefined;

  const activeMembers = selectedTeam
    ? selectedTeam.members.filter((m) => m.status === 'Active')
    : [];
  const totalTasks = selectedTeam?.tasks.length ?? 0;
  const acceptedTasks = selectedTeam?.tasks.filter((t) => t.status === 'Accepted').length ?? 0;
  const teamProgressPct = totalTasks > 0 ? Math.round((acceptedTasks / totalTasks) * 100) : 0;

  const openRolesForTeam = useMemo(() => {
    if (!selectedTeam || !selectedGig?.teamRoles) return [];
    const filledRoleIds = new Set(activeMembers.map((m) => m.roleId));
    return selectedGig.teamRoles.filter((r) => !filledRoleIds.has(r.id));
  }, [selectedTeam, selectedGig, activeMembers]);

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    const created = createTeam(newTeamName.trim(), newTeamGigId, newTeamDesc.trim() || 'Student crew collaborating on deliverables.');
    if (created) {
      setSelectedTeamId(created.id);
      setCreateOpen(false);
      setNewTeamName('');
      setNewTeamDesc('');
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam || !taskTitle.trim()) return;
    const member = activeMembers.find((m) => m.studentId === taskAssigneeId) ?? activeMembers[0];
    addTeamTask(selectedTeam.id, {
      title: taskTitle.trim(),
      description: taskDesc.trim() || 'Complete assigned deliverable.',
      assignedStudentId: member?.studentId ?? currentStudent.id,
      roleTitle: member?.roleTitle ?? 'Member',
      deadline: taskDeadline,
      status: 'To Do',
    });
    setTaskTitle('');
    setTaskDesc('');
    setTaskModalOpen(false);
  };

  const handleDeliverTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam || !deliverTask || !delivText.trim()) return;
    submitTaskDeliverable(selectedTeam.id, deliverTask.id, delivText.trim(), delivLink.trim() || undefined);
    setDeliverTask(null);
    setDelivText('');
    setDelivLink('');
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam || !inviteStudentId) return;
    inviteMemberToTeam(
      selectedTeam.id,
      inviteStudentId,
      `custom-${Date.now()}`,
      inviteRoleTitle.trim() || 'Collaborator',
      Number(inviteShare) || 500
    );
    setInviteOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038]">
            Crew Missions — Team Collaboration
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-primary-ink mt-0.5">
            My Teams & Contribution Ledger
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Create Team
        </button>
      </div>

      {/* Team selector tabs */}
      <div className="flex flex-wrap gap-2">
        {state.teams.map((team) => {
          const active = selectedTeam?.id === team.id;
          return (
            <button
              key={team.id}
              type="button"
              onClick={() => setSelectedTeamId(team.id)}
              className={`px-4 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D71920] border-[#D71920] text-white'
                  : 'surface-card text-primary-ink hover:border-[#D71920]/60'
              }`}
            >
              <div className="text-xs font-semibold">{team.name}</div>
              <div className={`text-[11px] mt-0.5 ${active ? 'text-white' : 'text-muted-ink'}`}>
                {team.status} · {team.members.filter((m) => m.status === 'Active').length} members
              </div>
            </button>
          );
        })}
      </div>

      {!selectedTeam ? (
        <div className="surface-card rounded-xl p-12 text-center">
          <p className="text-sm text-secondary-ink">No teams created yet. Create a team for any team-based gig.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Workspace header, task board, comments */}
          <div className="xl:col-span-8 space-y-6">
            <div className="surface-card rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-muted-ink">
                    {selectedGig?.title ?? 'Team Mission'} · {selectedTeam.status}
                  </div>
                  <h3 className="text-xl font-bold text-primary-ink mt-0.5">{selectedTeam.name}</h3>
                  <p className="text-xs text-secondary-ink mt-1 max-w-2xl">{selectedTeam.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-ink">Total team budget</div>
                  <div className="text-2xl font-bold num-tabular text-primary-ink">
                    {formatINR(selectedGig?.payment ?? 0)}
                  </div>
                  {selectedTeam.payoutLocked && (
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 mt-0.5 font-semibold">
                      <Lock className="w-3 h-3" /> Payout shares locked
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-secondary-ink">Overall team progress</span>
                  <span className="num-tabular font-semibold text-primary-ink">
                    {acceptedTasks}/{totalTasks} tasks accepted ({teamProgressPct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${teamProgressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Open roles banner if available */}
            {openRolesForTeam.length > 0 && (
              <div className="surface-card rounded-xl p-5 space-y-3">
                <h4 className="text-sm font-semibold text-primary-ink">Open Roles to Join</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {openRolesForTeam.map((role) => (
                    <div key={role.id} className="surface-subtle rounded-lg p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-primary-ink">{role.roleTitle}</div>
                        <div className="text-[11px] text-muted-ink mt-0.5">{role.requiredSkill}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold num-tabular text-primary-ink">{formatINR(role.payoutShare)}</div>
                        <button
                          type="button"
                          onClick={() => joinTeamRole(selectedTeam.id, role.id, role.roleTitle, role.payoutShare)}
                          className="text-[11px] font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
                        >
                          Join role
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Task Board */}
            <section className="surface-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b divider-hairline flex items-center justify-between">
                <h4 className="text-base font-semibold text-primary-ink">Task Board</h4>
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Task
                </button>
              </div>
              {selectedTeam.tasks.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-secondary-ink">
                  No tasks assigned yet. Add the first milestone task for your team.
                </div>
              ) : (
                <div className="divide-y divider-hairline">
                  {selectedTeam.tasks.map((task) => {
                    const assignee = state.students.find((s) => s.id === task.assignedStudentId);
                    return (
                      <div key={task.id} className="p-5 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-ink">
                              <span className="font-semibold text-[#D71920] dark:text-[#FF3038]">{task.status}</span>
                              <span>·</span>
                              <span>{task.roleTitle}</span>
                              <span>·</span>
                              <span className="num-tabular">Due {formatShortDate(task.deadline)}</span>
                              {task.revisionsCount > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="text-amber-500">{task.revisionsCount} rev.</span>
                                </>
                              )}
                            </div>
                            <h5 className="text-sm font-semibold text-primary-ink mt-1">{task.title}</h5>
                            <p className="text-xs text-secondary-ink mt-1">{task.description}</p>
                            <div className="text-xs text-muted-ink mt-1.5">
                              Assigned to: <span className="text-primary-ink font-medium">{assignee?.fullName ?? 'Teammate'}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {task.status === 'To Do' && (
                              <button
                                type="button"
                                onClick={() => updateTaskStatus(selectedTeam.id, task.id, 'In Progress')}
                                className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
                              >
                                Start
                              </button>
                            )}
                            {['To Do', 'In Progress', 'Revision Requested'].includes(task.status) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDeliverTask(task);
                                  setDelivText(task.deliverableText ?? '');
                                  setDelivLink(task.deliverableLink ?? '');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
                              >
                                Submit Deliverable
                              </button>
                            )}
                            {task.status === 'Accepted' && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                              </span>
                            )}
                          </div>
                        </div>

                        {task.deliverableText && (
                          <div className="surface-subtle rounded-lg p-3 text-xs text-secondary-ink">
                            <span className="font-semibold text-primary-ink">Deliverable:</span> {task.deliverableText}
                          </div>
                        )}

                        {/* Task-based comment system */}
                        <div className="pt-2 space-y-2">
                          {task.comments.map((c) => (
                            <div key={c.id} className="text-xs flex items-start gap-2 text-secondary-ink">
                              <MessageSquare className="w-3.5 h-3.5 text-muted-ink shrink-0 mt-0.5" />
                              <div>
                                <span className="font-semibold text-primary-ink">{c.authorName}</span>
                                <span className="text-muted-ink"> ({c.authorRole} · {formatShortDate(c.date)}): </span>
                                <span>{c.text}</span>
                              </div>
                            </div>
                          ))}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const val = (commentInputs[task.id] ?? '').trim();
                              if (!val) return;
                              addTaskComment(selectedTeam.id, task.id, val);
                              setCommentInputs((p) => ({ ...p, [task.id]: '' }));
                            }}
                            className="flex gap-2 pt-1"
                          >
                            <input
                              type="text"
                              value={commentInputs[task.id] ?? ''}
                              onChange={(e) =>
                                setCommentInputs((p) => ({ ...p, [task.id]: e.target.value }))
                              }
                              placeholder="Add a task note or update..."
                              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                            />
                            <button
                              type="submit"
                              className="px-3 py-1.5 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
                            >
                              Post
                            </button>
                          </form>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right: Members, Contribution Ledger & Activity */}
          <div className="xl:col-span-4 space-y-6">
            <section className="surface-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b divider-hairline flex items-center justify-between">
                <h4 className="text-sm font-semibold text-primary-ink">Contribution Ledger</h4>
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Invite
                </button>
              </div>
              <div className="p-4 text-[11px] text-muted-ink border-b divider-hairline">
                Pre-agreed individual payout allocations cannot be arbitrarily changed by the team leader after confirmation.
              </div>
              <div className="divide-y divider-hairline">
                {activeMembers.map((member) => {
                  const stu = state.students.find((s) => s.id === member.studentId);
                  const assigned = selectedTeam.tasks.filter((t) => t.assignedStudentId === member.studentId);
                  const submitted = assigned.filter((t) => ['Submitted', 'Accepted'].includes(t.status)).length;
                  const accepted = assigned.filter((t) => t.status === 'Accepted').length;
                  const revisions = assigned.reduce((s, t) => s + t.revisionsCount, 0);
                  const backupCandidate = state.students.find(
                    (s) => !activeMembers.some((am) => am.studentId === s.id)
                  );
                  return (
                    <div key={member.studentId} className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar src={stu?.avatarUrl} name={member.name} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-primary-ink truncate">
                              {member.name} {member.isLeader && '(Lead)'}
                            </div>
                            <div className="text-[11px] text-muted-ink truncate">{member.roleTitle}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold num-tabular text-primary-ink">
                            {formatINR(member.agreedShare)}
                          </div>
                          {selectedTeam.payoutLocked && (
                            <span className="text-[10px] text-emerald-500">Locked</span>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-1 text-[11px] text-center bg-[var(--bg-subtle)] rounded-lg p-2">
                        <div>
                          <div className="font-semibold num-tabular text-primary-ink">{assigned.length}</div>
                          <div className="text-muted-ink">Assig.</div>
                        </div>
                        <div>
                          <div className="font-semibold num-tabular text-primary-ink">{submitted}</div>
                          <div className="text-muted-ink">Subm.</div>
                        </div>
                        <div>
                          <div className="font-semibold num-tabular text-emerald-600 dark:text-emerald-400">{accepted}</div>
                          <div className="text-muted-ink">Acpt.</div>
                        </div>
                        <div>
                          <div className="font-semibold num-tabular text-amber-500">{revisions}</div>
                          <div className="text-muted-ink">Rev.</div>
                        </div>
                      </div>
                      {backupCandidate && (
                        <button
                          type="button"
                          onClick={() => replaceTeamMember(selectedTeam.id, member.studentId, backupCandidate.id)}
                          className="w-full py-1.5 rounded-lg border divider-hairline text-[11px] text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)] inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" /> Simulate backup replacement ({backupCandidate.fullName.split(' ')[0]})
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Activity Log */}
            <section className="surface-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b divider-hairline">
                <h4 className="text-sm font-semibold text-primary-ink">Team Activity</h4>
              </div>
              <div className="divide-y divider-hairline max-h-64 overflow-y-auto">
                {selectedTeam.activityLog.map((act) => (
                  <div key={act.id} className="px-5 py-3 text-xs">
                    <p className="text-secondary-ink leading-relaxed">{act.text}</p>
                    <p className="text-[11px] text-muted-ink num-tabular mt-0.5">{formatShortDate(act.date)}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Create Team Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create a Team" maxWidth="md">
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Team name *</span>
            <input
              type="text"
              required
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="e.g., Campus Media Crew"
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Target team gig</span>
            <select
              value={newTeamGigId}
              onChange={(e) => setNewTeamGigId(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              {teamGigs.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title} ({formatINR(g.payment)})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Description</span>
            <textarea
              rows={2}
              value={newTeamDesc}
              onChange={(e) => setNewTeamDesc(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t divider-hairline">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#D71920] text-white text-xs font-semibold cursor-pointer">
              Create Team
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Task Modal */}
      <Modal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Assign Team Task" maxWidth="md">
        <form onSubmit={handleAddTask} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Task title *</span>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Description</span>
            <textarea
              rows={2}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-primary-ink block mb-1">Assign to</span>
              <select
                value={taskAssigneeId}
                onChange={(e) => setTaskAssigneeId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              >
                {activeMembers.map((m) => (
                  <option key={m.studentId} value={m.studentId}>
                    {m.name} ({m.roleTitle})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-primary-ink block mb-1">Deadline</span>
              <input
                type="date"
                value={taskDeadline}
                onChange={(e) => setTaskDeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t divider-hairline">
            <button type="button" onClick={() => setTaskModalOpen(false)} className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#D71920] text-white text-xs font-semibold cursor-pointer">
              Add Task
            </button>
          </div>
        </form>
      </Modal>

      {/* Submit Task Deliverable Modal */}
      <Modal open={Boolean(deliverTask)} onClose={() => setDeliverTask(null)} title={`Deliverable — ${deliverTask?.title ?? ''}`} maxWidth="md">
        <form onSubmit={handleDeliverTask} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Deliverable note *</span>
            <textarea
              rows={3}
              required
              value={delivText}
              onChange={(e) => setDelivText(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Link (optional)</span>
            <input
              type="url"
              value={delivLink}
              onChange={(e) => setDelivLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t divider-hairline">
            <button type="button" onClick={() => setDeliverTask(null)} className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
              Submit Task
            </button>
          </div>
        </form>
      </Modal>

      {/* Invite Student Modal */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Student to Team" maxWidth="sm">
        <form onSubmit={handleInvite} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Student</span>
            <select
              value={inviteStudentId}
              onChange={(e) => setInviteStudentId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            >
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>{s.fullName}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Role title</span>
            <input
              type="text"
              value={inviteRoleTitle}
              onChange={(e) => setInviteRoleTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary-ink block mb-1">Pre-agreed payout share (₹)</span>
            <input
              type="number"
              min={50}
              step={50}
              value={inviteShare}
              onChange={(e) => setInviteShare(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink num-tabular"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t divider-hairline">
            <button type="button" onClick={() => setInviteOpen(false)} className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#D71920] text-white text-xs font-semibold cursor-pointer">
              Add Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
