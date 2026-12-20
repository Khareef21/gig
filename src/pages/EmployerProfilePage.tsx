import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ClientHiringHistorySection } from '../components/ClientHiringHistorySection';

export const EmployerProfilePage: React.FC = () => {
  const { state, currentEmployer, updateEmployerProfile } = useApp();
  const [companyName, setCompanyName] = useState(currentEmployer.companyName);
  const [employerName, setEmployerName] = useState(currentEmployer.employerName);
  const [industry, setIndustry] = useState(currentEmployer.industry);
  const [organisationType, setOrganisationType] = useState(currentEmployer.organisationType ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(currentEmployer.websiteUrl ?? '');
  const [location, setLocation] = useState(currentEmployer.location);
  const [contactInfo, setContactInfo] = useState(currentEmployer.contactInfo);
  const [paymentTerms, setPaymentTerms] = useState(currentEmployer.paymentTerms);
  const [description, setDescription] = useState(currentEmployer.description);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmployerProfile({
      companyName,
      employerName,
      industry,
      organisationType: organisationType.trim() || undefined,
      websiteUrl: websiteUrl.trim() || undefined,
      location,
      contactInfo,
      paymentTerms,
      description,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Live public view preview of Client Profile & Hiring History */}
      <ClientHiringHistorySection
        employer={currentEmployer}
        gigs={state.gigs}
        applications={state.applications}
        payments={state.payments}
      />

      <form onSubmit={handleSave} className="surface-card rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-primary-ink">Edit Organisation Profile</h3>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Profile
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Company name</span>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Representative name</span>
            <input
              type="text"
              value={employerName}
              onChange={(e) => setEmployerName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Industry</span>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Organisation type</span>
            <input
              type="text"
              value={organisationType}
              onChange={(e) => setOrganisationType(e.target.value)}
              placeholder="Startup, Studio, SME..."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Location</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-secondary-ink block mb-1">Website URL</span>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://company.com"
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
            />
          </label>
        </div>
        <label className="block">
          <span className="text-xs text-secondary-ink block mb-1">Contact information</span>
          <input
            type="text"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>
        <label className="block">
          <span className="text-xs text-secondary-ink block mb-1">Payment terms</span>
          <input
            type="text"
            value={paymentTerms}
            onChange={(e) => setPaymentTerms(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>
        <label className="block">
          <span className="text-xs text-secondary-ink block mb-1">Business description</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-lg bg-[var(--bg-subtle)] border divider-hairline text-primary-ink"
          />
        </label>
      </form>
    </div>
  );
};
