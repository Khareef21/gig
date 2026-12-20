import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, PlusSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { Gig } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

export const EmployerManageGigs: React.FC = () => {
  const { state, currentEmployer, updateGig, updateGigStatus } = useApp();
  const navigate = useNavigate();

  const [editingGig, setEditingGig] = useState<Gig | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPayment, setEditPayment] = useState(0);
  const [editDeadline, setEditDeadline] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editOpenings, setEditOpenings] = useState(1);

  const myGigs = useMemo(
    () => state.gigs.filter((g) => g.employerId === currentEmployer.id),
    [state.gigs, currentEmployer.id]
  );

  const openEditModal = (gig: Gig) => {
    setEditingGig(gig);
    setEditTitle(gig.title);
    setEditDescription(gig.description);
    setEditPayment(gig.payment);
    setEditDeadline(gig.deadline);
    setEditLocation(gig.location);
    setEditOpenings(gig.openings);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGig || !editTitle.trim()) return;
    updateGig(editingGig.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      payment: Math.max(0, Number(editPayment) || 0),
      deadline: editDeadline,
      location: editLocation.trim(),
      openings: Math.max(1, Number(editOpenings) || 1),
    });
    setEditingGig(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-primary-ink">Manage Gigs ({myGigs.length})</h2>
        <button
          type="button"
          onClick={() => navigate('/employer/post')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
        >
          <PlusSquare className="w-3.5 h-3.5" /> Post a Gig
        </button>
      </div>

      <div className="surface-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-ink border-b divider-hairline text-left">
              <tr>
                <th className="py-3 px-5 font-medium">Gig</th>
                <th className="py-3 px-4 font-medium">Format</th>
                <th className="py-3 px-4 font-medium">Applicants</th>
                <th className="py-3 px-4 font-medium">Deadline</th>
                <th className="py-3 px-4 font-medium text-right">Budget</th>
                <th className="py-3 px-5 font-medium text-right">Status & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divider-hairline">
              {myGigs.map((gig) => {
                const count = state.applications.filter((a) => a.gigId === gig.id).length;
                return (
                  <tr key={gig.id} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-primary-ink">{gig.title}</div>
                      <div className="text-xs text-muted-ink">{gig.requiredSkills.join(' · ')}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-secondary-ink whitespace-nowrap">
                      {gig.isTeamGig ? `Team (${gig.teamSize})` : 'Individual'} · {gig.workMode}
                    </td>
                    <td className="py-3.5 px-4 num-tabular">
                      <button
                        type="button"
                        onClick={() => navigate(`/employer?gig=${encodeURIComponent(gig.id)}`)}
                        className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
                      >
                        {count} applicant{count === 1 ? '' : 's'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted-ink num-tabular whitespace-nowrap">
                      {formatShortDate(gig.deadline)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold num-tabular text-primary-ink whitespace-nowrap">
                      {formatINR(gig.payment)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(gig)}
                          title="Edit gig details"
                          className="p-1.5 rounded-lg border divider-hairline text-secondary-ink hover:text-primary-ink hover:border-[#D71920] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <select
                          value={gig.status}
                          onChange={(e) =>
                            updateGigStatus(gig.id, e.target.value as Gig['status'])
                          }
                          className="px-2.5 py-1.5 text-xs rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Closed">Closed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Gig Modal */}
      <Modal
        open={Boolean(editingGig)}
        onClose={() => setEditingGig(null)}
        title="Edit Gig Details"
        subtitle={editingGig?.title}
        maxWidth="md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Title *</span>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Description *</span>
            <textarea
              rows={3}
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-secondary-ink block mb-1">Budget (₹)</span>
              <input
                type="number"
                min={0}
                value={editPayment}
                onChange={(e) => setEditPayment(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
            </label>
            <label className="block">
              <span className="text-xs text-secondary-ink block mb-1">Openings</span>
              <input
                type="number"
                min={1}
                value={editOpenings}
                onChange={(e) => setEditOpenings(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
            </label>
            <label className="block">
              <span className="text-xs text-secondary-ink block mb-1">Deadline</span>
              <input
                type="date"
                value={editDeadline}
                onChange={(e) => setEditDeadline(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
            </label>
            <label className="block">
              <span className="text-xs text-secondary-ink block mb-1">Location</span>
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingGig(null)}
              className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
