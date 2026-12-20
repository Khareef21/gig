import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, Eye, EyeOff, GraduationCap, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudentRegistrationFlow } from '../components/auth/StudentRegistrationFlow';
import { ClientAuthFlow } from '../components/auth/ClientAuthFlow';

export const AuthPage: React.FC = () => {
  const { state, loginAsStudent, toggleTheme } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'client' ? 'client' : 'student';
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [role, setRole] = useState<'student' | 'client'>(initialRole);
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramRole = searchParams.get('role');
    const paramMode = searchParams.get('mode');
    if (paramRole === 'client' || paramRole === 'student') {
      setRole(paramRole);
    }
    if (paramMode === 'register' || paramMode === 'login') {
      setMode(paramMode);
    }
  }, [searchParams]);

  const updateAuthRoute = (nextRole: 'student' | 'client', nextMode: 'login' | 'register') => {
    setRole(nextRole);
    setMode(nextMode);
    setError('');
    setSearchParams({ role: nextRole, mode: nextMode }, { replace: true });
  };

  // Student login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    if (!email || !loginPassword.trim()) {
      setError('Please enter your college email and password.');
      return;
    }
    const matched = state.students.find((s) => s.email.toLowerCase() === email);
    if (!matched) {
      setError(
        'No student account found for that email. Please switch to Join as Student to create your account.'
      );
      return;
    }
    setError('');
    loginAsStudent(matched.id);
    navigate('/dashboard');
  };

  const isDarkSurface = mode === 'register';

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isDarkSurface ? 'bg-[#0A0A0A] text-white' : 'bg-[var(--bg-canvas)] text-primary-ink'
      }`}
    >
      <header
        className={`h-16 px-6 lg:px-10 border-b flex items-center justify-between ${
          isDarkSurface
            ? 'bg-[#0A0A0A]/95 border-white/10'
            : 'bg-[var(--bg-surface)] divider-hairline'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#D71920] text-white font-bold text-sm flex items-center justify-center">
            st.
          </div>
          <span className="font-bold text-lg tracking-tight">st. Gigs</span>
        </button>

        <div className="flex items-center gap-2.5">
          {!isDarkSurface && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-secondary-ink hover:text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              updateAuthRoute(role === 'student' ? 'client' : 'student', mode)
            }
            className={`px-3.5 py-2 text-xs font-semibold rounded-full border transition-colors cursor-pointer whitespace-nowrap ${
              isDarkSurface
                ? 'border-white/20 text-white hover:border-[#D71920]'
                : 'divider-hairline hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {role === 'student' ? 'Switch to Client' : 'Switch to Student'}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Role & Mode selector */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
          <div
            className={`inline-flex p-1 rounded-full border ${
              isDarkSurface ? 'bg-[#141414] border-white/12' : 'bg-[var(--bg-subtle)] divider-hairline'
            }`}
          >
            <button
              type="button"
              onClick={() => updateAuthRoute('student', mode)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                role === 'student'
                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]'
                  : isDarkSurface
                    ? 'text-white/60 hover:text-white'
                    : 'text-secondary-ink hover:text-primary-ink'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> Student
            </button>
            <button
              type="button"
              onClick={() => updateAuthRoute('client', mode)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                role === 'client'
                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]'
                  : isDarkSurface
                    ? 'text-white/60 hover:text-white'
                    : 'text-secondary-ink hover:text-primary-ink'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> Client
            </button>
          </div>

          <div
            className={`inline-flex p-1 rounded-full border ${
              isDarkSurface ? 'bg-[#141414] border-white/12' : 'bg-[var(--bg-subtle)] divider-hairline'
            }`}
          >
            <button
              type="button"
              onClick={() => updateAuthRoute(role, 'login')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-[#D71920] text-white'
                  : isDarkSurface
                    ? 'text-white/60 hover:text-white'
                    : 'text-secondary-ink hover:text-primary-ink'
              }`}
            >
              {role === 'student' ? 'Student Login' : 'Client Login'}
            </button>
            <button
              type="button"
              onClick={() => updateAuthRoute(role, 'register')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-[#D71920] text-white'
                  : 'text-secondary-ink hover:text-primary-ink'
              }`}
            >
              {role === 'student' ? 'Join as Student' : 'Hire Student Talent'}
            </button>
          </div>
        </div>

        {role === 'client' ? (
          <ClientAuthFlow
            mode={mode}
            onSwitchMode={(nextMode) => updateAuthRoute('client', nextMode)}
            onSuccessRedirect={() => navigate('/employer')}
          />
        ) : mode === 'login' ? (
          <div className="max-w-lg mx-auto">
            <div className="mb-7 text-center">
              <p className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] mb-2">
                From Skills to Earnings
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary-ink">
                Student Login
              </h1>
              <p className="text-sm sm:text-base text-secondary-ink mt-2">
                Sign in to your st. Gigs workspace to manage your skills, projects, and applications.
              </p>
            </div>

            <form
              onSubmit={handleStudentLogin}
              className="surface-card rounded-2xl p-6 sm:p-8 space-y-5"
            >
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-500">
                  {error}
                </div>
              )}

              <label className="block">
                <span className="text-xs font-medium text-secondary-ink block mb-1.5">
                  College email *
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@college.edu"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-secondary-ink block mb-1.5">
                  Password *
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-secondary-ink hover:text-primary-ink cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Sign In
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-4 border-t divider-hairline text-xs text-secondary-ink flex items-center justify-between gap-2">
                <span>New to st. Gigs?</span>
                <button
                  type="button"
                  onClick={() => updateAuthRoute('student', 'register')}
                  className="font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
                >
                  Create a student account
                </button>
              </div>
            </form>
          </div>
        ) : (
          <StudentRegistrationFlow onSuccessRedirect={() => navigate('/dashboard')} />
        )}
      </main>
    </div>
  );
};
