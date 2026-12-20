import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Moon, RotateCcw, Shield, Sun, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const { state, currentStudent, toggleTheme, logout, resetDemoData, pushToast } = useApp();
  const navigate = useNavigate();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [gigMatches, setGigMatches] = useState(true);
  const [applicationUpdates, setApplicationUpdates] = useState(true);

  const handleSavePrefs = () => {
    pushToast('Notification preferences updated');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-primary-ink">Settings</h2>
        <p className="text-sm text-muted-ink mt-0.5">
          Manage your account preferences, notifications, and workspace appearance.
        </p>
      </div>

      {/* Account Overview */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary-ink">
          <User className="w-4 h-4 text-[#D71920]" />
          Account Information
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-[var(--bg-subtle)]/60 border divider-hairline p-3.5">
            <span className="text-muted-ink block">Full Name</span>
            <span className="font-semibold text-primary-ink mt-0.5 block">{currentStudent.fullName}</span>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)]/60 border divider-hairline p-3.5">
            <span className="text-muted-ink block">College Email</span>
            <span className="font-semibold text-primary-ink mt-0.5 block">{currentStudent.email}</span>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)]/60 border divider-hairline p-3.5">
            <span className="text-muted-ink block">College / Institution</span>
            <span className="font-semibold text-primary-ink mt-0.5 block">{currentStudent.college}</span>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)]/60 border divider-hairline p-3.5">
            <span className="text-muted-ink block">Account Role</span>
            <span className="font-semibold text-primary-ink mt-0.5 block">Student</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:border-[#D71920] cursor-pointer"
        >
          Edit Student Profile →
        </button>
      </div>

      {/* Appearance */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary-ink">
            {state.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#D71920]" />
            ) : (
              <Sun className="w-4 h-4 text-[#D71920]" />
            )}
            Workspace Appearance
          </div>
          <p className="text-xs text-muted-ink">
            Switch between crisp light and obsidian dark surfaces.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="px-4 py-2 rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-xs font-semibold text-primary-ink hover:border-[#D71920] cursor-pointer whitespace-nowrap"
        >
          {state.theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
        </button>
      </div>

      {/* Notifications */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary-ink">
          <Bell className="w-4 h-4 text-[#D71920]" />
          Notification Preferences
        </div>
        <div className="divide-y divider-hairline">
          {[
            {
              label: 'New skill-matched gig alerts',
              desc: 'Get notified when clients post gigs aligned with your skills.',
              checked: gigMatches,
              onChange: setGigMatches,
            },
            {
              label: 'Application & status updates',
              desc: 'Receive updates on shortlists, approvals, and payment progress.',
              checked: applicationUpdates,
              onChange: setApplicationUpdates,
            },
            {
              label: 'Email summary digest',
              desc: 'Weekly summary of Practice Arena progress and active applications.',
              checked: emailAlerts,
              onChange: setEmailAlerts,
            },
          ].map((item) => (
            <label key={item.label} className="py-3 flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-primary-ink">{item.label}</div>
                <div className="text-[11px] text-muted-ink mt-0.5">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.onChange(e.target.checked)}
                className="w-4 h-4 accent-[#D71920] cursor-pointer"
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSavePrefs}
          className="px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
        >
          Save Preferences
        </button>
      </div>

      {/* Security & Session */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary-ink">
          <Shield className="w-4 h-4 text-[#D71920]" />
          Session & Data
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/auth?role=student&mode=login');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-secondary-ink hover:text-primary-ink cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Sample Workspace
          </button>
        </div>
      </div>
    </div>
  );
};
