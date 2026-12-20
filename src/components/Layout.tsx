import React, { useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  CheckCheck,
  ChevronDown,
  Compass,
  FileCheck2,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  PlusSquare,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Trophy,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from './Avatar';
import { computeSkillPassportMetrics } from '../utils/skillPassport';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const STUDENT_NAV_GROUPS: NavGroup[] = [
  {
    heading: 'WORKSPACE',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid, end: true },
      { to: '/discover', label: 'Discover Gigs', icon: Compass },
      { to: '/applications', label: 'My Applications', icon: FileCheck2 },
    ],
  },
  {
    heading: 'MY GROWTH',
    items: [
      { to: '/skillproof', label: 'Skill Passport', icon: ShieldCheck },
      { to: '/practice', label: 'Practice Arena', icon: Trophy },
      { to: '/teams', label: 'My Teams', icon: Users },
    ],
  },
  {
    heading: 'MY FINANCES',
    items: [{ to: '/earnings', label: 'Earnings', icon: Wallet }],
  },
  {
    heading: 'ACCOUNT',
    items: [
      { to: '/profile', label: 'My Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const EMPLOYER_NAV_GROUPS: NavGroup[] = [
  {
    heading: 'CLIENT WORKSPACE',
    items: [
      { to: '/employer', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/employer/post', label: 'Post a Gig', icon: PlusSquare },
      { to: '/employer/gigs', label: 'Manage Gigs', icon: Briefcase },
    ],
  },
  {
    heading: 'HIRING & TALENT',
    items: [
      { to: '/employer/skillproof', label: 'SkillProof Reviews', icon: ShieldCheck },
    ],
  },
  {
    heading: 'FINANCES & ACCOUNT',
    items: [
      { to: '/employer/payments', label: 'Payments', icon: Wallet },
      { to: '/employer/profile', label: 'Client Profile', icon: Building2 },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/discover': 'Discover Gigs',
  '/applications': 'My Applications',
  '/skillproof': 'Skill Passport',
  '/practice': 'Practice Arena',
  '/teams': 'My Teams',
  '/earnings': 'Earnings',
  '/profile': 'My Profile',
  '/settings': 'Settings',
  '/employer': 'Client Overview',
  '/employer/post': 'Post a Gig',
  '/employer/gigs': 'Manage Gigs',
  '/employer/skillproof': 'SkillProof Reviews',
  '/employer/payments': 'Payments',
  '/employer/profile': 'Client Profile',
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    currentStudent,
    currentEmployer,
    toggleTheme,
    logout,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const isStudent = state.currentRole === 'student';
  const navGroups = isStudent ? STUDENT_NAV_GROUPS : EMPLOYER_NAV_GROUPS;

  const activeName = isStudent ? currentStudent.fullName : currentEmployer.companyName;
  const displayShortName = isStudent
    ? (() => {
        const parts = currentStudent.fullName.trim().split(/\s+/);
        return parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];
      })()
    : currentEmployer.companyName;
  const activeRoleLabel = isStudent ? 'Student' : 'Client';
  const activeAvatar = isStudent ? currentStudent.avatarUrl : currentEmployer.avatarUrl;
  const activeId = isStudent ? currentStudent.id : currentEmployer.id;

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'st. Gigs';

  const myNotifications = useMemo(
    () =>
      state.notifications.filter(
        (n) => n.recipientRole === state.currentRole && n.recipientId === activeId
      ),
    [state.notifications, state.currentRole, activeId]
  );
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const passportMetrics = useMemo(
    () => computeSkillPassportMetrics(currentStudent, state.skillProofs),
    [currentStudent, state.skillProofs]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (isStudent) {
      navigate(q ? `/discover?q=${encodeURIComponent(q)}` : '/discover');
    } else {
      navigate('/employer/gigs');
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)] text-[#F4F4F5] border-r border-white/[0.07]">
      {/* Brand header */}
      <div className="px-5 h-16 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => {
            navigate(isStudent ? '/dashboard' : '/employer');
            setSidebarOpen(false);
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#C8102E] text-white font-bold text-sm flex items-center justify-center tracking-tight shrink-0">
            st.
          </div>
          <span className="font-bold text-lg tracking-tight text-[#F4F4F5]">st. Gigs</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 text-white/60 hover:text-white cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        {navGroups.map((group) => (
          <div key={group.heading} className="space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold tracking-[0.12em] uppercase text-white/40">
              {group.heading}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#C8102E]/18 text-white border border-[#FF4D5E]/28'
                        : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-[17px] h-[17px] shrink-0 ${
                          isActive ? 'text-[#FF4D5E]' : 'text-white/50'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Skill Passport card (Student) / Verification card (Client) */}
      <div className="p-3.5 shrink-0">
        {isStudent ? (
          <div className="relative overflow-hidden rounded-2xl bg-[#141414] border border-white/[0.08] p-4 space-y-3">
            <div
              className="pointer-events-none absolute -right-8 -bottom-8 w-28 h-28 rounded-full opacity-35"
              style={{ background: 'radial-gradient(circle, #C8102E 0%, transparent 72%)' }}
            />
            <div className="relative space-y-1">
              <div className="text-[13px] font-semibold text-white">Complete your SkillProof</div>
              <p className="text-[11px] text-white/55 leading-snug">
                Add projects to get better gig recommendations.
              </p>
            </div>
            <div className="relative flex items-center gap-2.5">
              <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D91B38] transition-all duration-300"
                  style={{ width: `${passportMetrics.percentage}%` }}
                />
              </div>
              <span className="text-[11px] font-bold num-tabular text-white">
                {passportMetrics.percentage}%
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                navigate('/skillproof');
                setSidebarOpen(false);
              }}
              className="relative w-full py-2 px-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Improve profile <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#141414] border border-white/[0.08] p-4 space-y-2.5">
            <div className="text-xs font-semibold text-white truncate">
              {currentEmployer.companyName}
            </div>
            <div className="text-[11px] text-white/55">
              Status: {currentEmployer.verificationStatus.replace(' (Demo)', '')}
            </div>
            <button
              type="button"
              onClick={() => {
                navigate('/employer/profile');
                setSidebarOpen(false);
              }}
              className="w-full py-2 px-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Client Profile <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-primary-ink">
      {/* Desktop Obsidian Black Sidebar */}
      <aside className="hidden lg:flex lg:w-[244px] lg:flex-col lg:fixed lg:inset-y-0 z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 max-w-[82vw] h-full z-10">{renderSidebarContent()}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-[244px] min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 h-16 bg-[var(--bg-surface)] border-b divider-hairline px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-[21px] font-bold tracking-tight text-primary-ink truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            {/* Search Input (Desktop/Tablet) */}
            {isStudent && (
              <form onSubmit={handleSearchSubmit} className="hidden md:block relative">
                <Search className="w-4 h-4 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search gigs, skills..."
                  className="w-60 lg:w-72 pl-9 pr-4 py-2 text-xs rounded-full bg-[var(--bg-subtle)]/80 border divider-hairline text-primary-ink placeholder:text-muted-ink focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
                />
              </form>
            )}

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={state.theme === 'dark' ? 'Light theme' : 'Dark theme'}
              className="p-2 rounded-full text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
            >
              {state.theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>

            {/* Notification Bell with Signal Crimson Count Badge */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setUserMenuOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-full text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
              >
                <Bell className="w-[19px] h-[19px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--accent-primary)] text-white text-[10px] font-bold flex items-center justify-center num-tabular">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[var(--bg-surface)] border divider-hairline shadow-2xl z-20 overflow-hidden">
                    <div className="px-4 py-3 border-b divider-hairline flex items-center justify-between">
                      <span className="text-sm font-semibold text-primary-ink">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs text-brand hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divider-hairline">
                      {myNotifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-muted-ink">
                          No notifications yet.
                        </div>
                      ) : (
                        myNotifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer ${
                              n.read ? 'opacity-65' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-primary-ink">{n.title}</span>
                              {!n.read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] mt-1 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-secondary-ink mt-0.5 leading-snug">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
              >
                <Avatar src={activeAvatar} name={activeName} size="sm" />
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-primary-ink truncate max-w-[120px]">
                    {displayShortName}
                  </div>
                  <div className="text-[11px] text-muted-ink">{activeRoleLabel}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-muted-ink hidden sm:block" />
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[var(--bg-surface)] border divider-hairline shadow-2xl z-20 overflow-hidden py-1.5">
                    <div className="px-4 py-2 border-b divider-hairline">
                      <div className="text-xs font-semibold text-primary-ink truncate">{activeName}</div>
                      <div className="text-[11px] text-muted-ink">{activeRoleLabel} account</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate(isStudent ? '/profile' : '/employer/profile');
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-primary-ink hover:bg-[var(--bg-subtle)] flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-muted-ink" />
                      {isStudent ? 'My Profile' : 'Client Profile'}
                    </button>
                    {isStudent && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate('/settings');
                        }}
                        className="w-full px-4 py-2 text-left text-xs text-primary-ink hover:bg-[var(--bg-subtle)] flex items-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-muted-ink" />
                        Settings
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        toggleTheme();
                        setUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-primary-ink hover:bg-[var(--bg-subtle)] flex items-center gap-2 cursor-pointer"
                    >
                      {state.theme === 'dark' ? (
                        <Sun className="w-3.5 h-3.5 text-muted-ink" />
                      ) : (
                        <Moon className="w-3.5 h-3.5 text-muted-ink" />
                      )}
                      {state.theme === 'dark' ? 'Light theme' : 'Dark theme'}
                    </button>
                    <div className="my-1 border-t divider-hairline" />
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                        navigate(isStudent ? '/auth?role=student&mode=login' : '/auth?role=client&mode=login');
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-brand hover:bg-[var(--accent-soft)] flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
