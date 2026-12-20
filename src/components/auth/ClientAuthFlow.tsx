import React, { useState } from 'react';
import { ArrowRight, Building2, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ClientAuthFlowProps {
  mode: 'login' | 'register';
  onSwitchMode: (nextMode: 'login' | 'register') => void;
  onSuccessRedirect: () => void;
}

const ORG_TYPES = [
  'Startup',
  'Agency / Studio',
  'Small / Medium Business',
  'Enterprise',
  'Educational Institution',
  'Non-Profit / Student Club',
  'Independent Creator / Founder',
];

const INDUSTRIES = [
  'Digital Media & Content',
  'Software & Technology',
  'Marketing & Advertising',
  'Design & Creative',
  'E-commerce & D2C',
  'Research & Analytics',
  'Education & EdTech',
  'Events & Hospitality',
  'Other',
];

export const ClientAuthFlow: React.FC<ClientAuthFlowProps> = ({
  mode,
  onSwitchMode,
  onSuccessRedirect,
}) => {
  const { state, loginAsEmployer, registerEmployer } = useApp();

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Registration state
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [organisationType, setOrganisationType] = useState(ORG_TYPES[0]);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [verificationNote, setVerificationNote] = useState('');
  const [regError, setRegError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    if (!email || !loginPassword.trim()) {
      setLoginError('Please enter your work email and password.');
      return;
    }
    const matched = state.employers.find((emp) => emp.email.toLowerCase() === email);
    if (!matched) {
      setLoginError(
        'No client account found for that work email. Create a client account to start hiring students.'
      );
      return;
    }
    setLoginError('');
    loginAsEmployer(matched.id);
    onSuccessRedirect();
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSent(true);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!fullName.trim() || !workEmail.trim() || !phoneNumber.trim()) {
      setRegError('Please fill in your full name, work email, and phone number.');
      return;
    }
    if (!emailRegex.test(workEmail.trim())) {
      setRegError('Please enter a valid work email address.');
      return;
    }
    if (password.length < 6) {
      setRegError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setRegError('Passwords do not match.');
      return;
    }
    if (!companyName.trim() || !location.trim() || !description.trim()) {
      setRegError('Please complete your organisation name, location, and description.');
      return;
    }

    // Never persist plaintext passwords or sensitive verification documents
    const result = registerEmployer({
      employerName: fullName.trim(),
      email: workEmail.trim(),
      phoneNumber: phoneNumber.trim(),
      companyName: companyName.trim(),
      industry,
      organisationType,
      websiteUrl: websiteUrl.trim() || undefined,
      location: location.trim(),
      description: description.trim(),
      contactInfo: `${workEmail.trim()} · ${location.trim()}`,
      paymentTerms: 'Simulated payout upon deliverable approval.',
      verificationNote: verificationNote.trim() || undefined,
    });

    if (result.error) {
      setRegError(result.error);
      return;
    }

    onSuccessRedirect();
  };

  if (mode === 'login') {
    return (
      <div className="max-w-lg mx-auto">
        <div className="mb-7 text-center">
          <p className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] mb-2">
            Client Portal
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary-ink">
            Client Login
          </h1>
          <p className="text-sm sm:text-base text-secondary-ink mt-2">
            Sign in to post gigs, review student SkillPassports, and manage hiring workflows.
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
          {loginError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-600 dark:text-rose-400">
              {loginError}
            </div>
          )}

          <label className="block">
            <span className="text-xs font-medium text-secondary-ink block mb-1.5">
              Work email *
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>

          <label className="block">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-secondary-ink">Password *</span>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen((v) => !v);
                  setForgotSent(false);
                }}
                className="text-xs font-medium text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showLoginPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword((v) => !v)}
                aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-secondary-ink hover:text-primary-ink cursor-pointer"
              >
                {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {forgotOpen && (
            <div className="rounded-xl bg-[var(--bg-subtle)] border divider-hairline p-4 space-y-2.5">
              {forgotSent ? (
                <div className="text-xs text-emerald-700 dark:text-emerald-400 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    If an account matches <strong>{forgotEmail}</strong>, password reset instructions have been prepared. (Local demo accounts do not store passwords externally.)
                  </span>
                </div>
              ) : (
                <>
                  <p className="text-xs text-secondary-ink">
                    Enter your work email to receive password recovery guidance:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="flex-1 px-3 py-2 text-xs rounded-lg bg-[var(--bg-surface)] border divider-hairline text-primary-ink"
                    />
                    <button
                      type="button"
                      onClick={handleForgotSubmit}
                      className="px-3.5 py-2 rounded-lg bg-[#D71920] text-white text-xs font-semibold cursor-pointer"
                    >
                      Send
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Login as Client
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-4 border-t divider-hairline text-xs text-secondary-ink flex items-center justify-between gap-2">
            <span>Hiring on st. Gigs for the first time?</span>
            <button
              type="button"
              onClick={() => onSwitchMode('register')}
              className="font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline cursor-pointer"
            >
              Create Client Account
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] uppercase text-[#FF3038]">
          <Building2 className="w-4 h-4" />
          Client Registration
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          FIND THE RIGHT TALENT. BUILD WITH STUDENTS.
        </h1>
        <p className="text-sm sm:text-base text-white/65 max-w-2xl mx-auto">
          Connect with skilled students, discover emerging talent and get your projects completed.
        </p>
      </div>

      <form
        onSubmit={handleRegisterSubmit}
        className="rounded-2xl bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-6 text-white"
      >
        {regError && (
          <div className="p-3 rounded-lg bg-[#D71920]/15 border border-[#D71920]/40 text-xs text-[#FF8A8E]">
            {regError}
          </div>
        )}

        {/* Personal / Account */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold tracking-[0.1em] uppercase text-white/50">
            Account Representative
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">Full Name *</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Priya Mehta"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">Work Email *</span>
              <input
                type="email"
                required
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="priya@company.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">Phone Number *</span>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">Location *</span>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru / Remote"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">Password *</span>
              <div className="relative">
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-white cursor-pointer"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">
                Confirm Password *
              </span>
              <input
                type={showRegPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
              />
            </label>
          </div>
        </div>

        {/* Organisation */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <h2 className="text-xs font-bold tracking-[0.1em] uppercase text-white/50">
            Organisation Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">
                Organisation / Company Name *
              </span>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Northstar Digital Studio"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">
                Organisation Type *
              </span>
              <select
                value={organisationType}
                onChange={(e) => setOrganisationType(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white"
              >
                {ORG_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">Industry *</span>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white"
              >
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-white/75 block mb-1.5">
                Website / LinkedIn URL (optional)
              </span>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://company.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-white/75 block mb-1.5">
              Company Description *
            </span>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what your organisation builds and the types of student projects you offer..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
            />
          </label>
        </div>

        {/* Optional Verification */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50">
            <ShieldCheck className="w-4 h-4 text-[#FF3038]" />
            Verification Details (Optional)
          </div>
          <p className="text-xs text-white/55">
            New client accounts start with <strong className="text-amber-400">Pending Review</strong> status so students have clear transparency. Verification badges are never granted automatically.
          </p>
          <input
            type="text"
            value={verificationNote}
            onChange={(e) => setVerificationNote(e.target.value)}
            placeholder="Optional company registration link or LinkedIn reference (do not enter private ID numbers)"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0A0A0A] border border-white/15 text-white placeholder:text-white/30"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSwitchMode('login')}
            className="text-xs font-semibold text-white/70 hover:text-white underline cursor-pointer"
          >
            Already have a client account? Login
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Create Client Account
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
