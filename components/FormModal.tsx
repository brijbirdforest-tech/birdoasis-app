'use client';

import { useState, FormEvent, ReactNode } from 'react';
import {
  createLandProvider,
  createForestGuardian,
  createNatureSeeker,
  generateRefId,
  isSupabaseConfigured,
  getSupabaseEnvDebug,
} from '@/lib/supabase';

interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formType: 'landowner' | 'caretaker' | 'seeker' | 'selector' | null;
  onSelectRole?: (role: 'landowner' | 'caretaker' | 'seeker') => void;
}

type RoleFormType = 'landowner' | 'caretaker' | 'seeker';

const REQUIRED_FIELDS: Record<RoleFormType, string[]> = {
  landowner: ['name', 'phone', 'city', 'size', 'landType', 'status', 'permission'],
  caretaker: ['name', 'phone', 'city', 'availability'],
  seeker: ['name', 'phone', 'city', 'timeline'],
};

const FORM_STEPS: Record<RoleFormType, string[]> = {
  landowner: ['Basics', 'Location', 'Land profile', 'Consent'],
  caretaker: ['Basics', 'Experience', 'Availability', 'Consent'],
  seeker: ['Basics', 'Preferences', 'Timeline', 'Consent'],
};

const FORM_HIGHLIGHTS: Record<RoleFormType, { icon: string; title: string; description: string }[]> = {
  landowner: [
    { icon: '⏱️', title: 'Review in 48h', description: 'Our habitat team validates every plot within two working days.' },
    { icon: '🛰️', title: 'Geo support', description: 'Need help with lat/long? Drop rough area and we will assist.' },
    { icon: '🤝', title: 'Revenue share', description: 'Monetize sustainably with transparent stewardship agreements.' },
  ],
  caretaker: [
    { icon: '🌿', title: 'Upskill fast', description: 'Seasonal planting guides, stipends, and safety kits for every guardian.' },
    { icon: '📍', title: 'Local-first matches', description: 'We pair you with plots within your preferred travel radius first.' },
    { icon: '🤗', title: 'Guardian circle', description: 'Monthly circles with senior ecologists to unblock field work.' },
  ],
  seeker: [
    { icon: '🧭', title: 'Curated hamlets', description: 'Only verified eco-habitats with water + soil reports make the list.' },
    { icon: '🔍', title: 'Concierge help', description: 'Weekly shortlist emails tuned to your filters and budget.' },
    { icon: '🏡', title: 'Community move-ins', description: 'Visit families already living beside canopies before you commit.' },
  ],
};

interface FormSectionProps {
  icon: string;
  title: string;
  caption: string;
  children: ReactNode;
}

const FormSection = ({ icon, title, caption, children }: FormSectionProps) => (
  <section className="rounded-2xl border border-green-100/70 bg-white/70 p-5 shadow-[0_10px_30px_rgba(15,94,33,0.05)]">
    <div className="flex items-start gap-3">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-100 to-green-50 text-[#1B5E20] flex items-center justify-center font-semibold">
        {icon}
      </div>
      <div>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-500">{caption}</p>
      </div>
    </div>
    <div className="mt-4 space-y-4">{children}</div>
  </section>
);

const FormProgress = ({ percent, steps }: { percent: number; steps: string[] }) => {
  if (!steps.length) return null;
  return (
    <div className="rounded-2xl border border-green-100 bg-white/70 p-4 shadow-sm">
    <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
      <span>Form progress</span>
      <span>{percent}% complete</span>
    </div>
    <div className="h-2 rounded-full bg-emerald-50 overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#43A047] to-[#1B5E20] transition-[width] duration-500"
        style={{ width: `${percent}%` }}
      ></div>
    </div>
    <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold tracking-wide">
      {steps.map((step, index) => {
        const threshold = ((index + 1) / steps.length) * 100;
        const isActive = percent >= threshold - 5;
        return (
          <span
            key={step}
            className={`px-3 py-1 rounded-full border ${
              isActive ? 'bg-emerald-50 border-emerald-200 text-[#1B5E20]' : 'border-slate-200 text-slate-400'
            }`}
          >
            {step}
          </span>
        );
      })}
    </div>
    </div>
  );
};

export default function FormModal({ isOpen, onClose, formType, onSelectRole }: FormModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [refId, setRefId] = useState('');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured (or is using the placeholder URL). Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local and restart the dev server.');
      setIsSubmitting(false);
      return;
    }

    try {
      const generatedRefId = generateRefId();

      let result;

      if (formType === 'landowner') {
        result = await createLandProvider({
          ref_id: generatedRefId,
          name: formData.name,
          phone: formData.phone,
          email: formData.email || undefined,
          address_line1: formData.address1 || undefined,
          address_line2: formData.address2 || undefined,
          city: formData.city,
          state: formData.state || undefined,
          country: formData.country || undefined,
          postal_code: formData.postalCode || undefined,
          latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
          longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
          land_size: parseFloat(formData.size),
          size_unit: (formData.sizeUnit || 'sqm') as 'sqm' | 'acre' | 'hectare',
          land_type: formData.landType as 'private' | 'community' | 'public',
          ownership_type: (formData.ownershipType || 'self') as 'self' | 'family' | 'community' | 'institutional',
          current_status: formData.status as 'vacant' | 'fallow' | 'partially-wooded' | 'cultivated' | 'built-up',
          land_use_goal: formData.landUseGoal || undefined,
          consent_to_contact: formData.contactConsent !== false,
          verification_status: 'not-verified',
          has_permission: formData.permission === true,
        });
      } else if (formType === 'caretaker') {
        result = await createForestGuardian({
          ref_id: generatedRefId,
          name: formData.name,
          phone: formData.phone,
          email: formData.email || undefined,
          city: formData.city,
          state: formData.state || undefined,
          travel_radius: formData.travelRadius ? parseFloat(formData.travelRadius) : undefined,
          availability: parseFloat(formData.availability),
          experience: formData.experience || undefined,
          skills: formData.skills ? formData.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : undefined,
          preferred_roles: formData.preferredRoles ? formData.preferredRoles.split(',').map((s: string) => s.trim()).filter(Boolean) : undefined,
          consent_to_contact: formData.contactConsent !== false,
        });
      } else if (formType === 'seeker') {
        result = await createNatureSeeker({
          ref_id: generatedRefId,
          name: formData.name,
          phone: formData.phone,
          email: formData.email || undefined,
          preferred_city: formData.city,
          preferred_state: formData.state || undefined,
          plot_size_range: formData.plotSize || undefined,
          budget_range: formData.budget || undefined,
          timeline: formData.timeline as '0-3' | '3-6' | '6-12' | '12+',
          intent: formData.intent as 'buy' | 'lease' | 'invest' | 'learn' | undefined,
          consent_to_contact: formData.contactConsent !== false,
        });
      }

      if (result?.error) {
        const message = result.error.message || 'Failed to submit form';
        setError(`Submission failed: ${message}. Please check your internet connection and Supabase credentials.`);
        console.warn('Supabase submission error', { message, env: getSupabaseEnvDebug() });
        return;
      }

      setRefId(generatedRefId);
      setSubmitted(true);
    } catch (err: any) {
      console.error('Form submission error:', err);
      const msg = err?.message || 'Failed to submit form. Please try again.';
      setError(`${msg} If this persists, verify NEXT_PUBLIC_SUPABASE_URL/NEXT_PUBLIC_SUPABASE_ANON_KEY and network access.`);
      console.warn('Supabase submission catch', { msg, env: getSupabaseEnvDebug(), raw: err });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setRefId('');
    setFormData({});
    onClose();
  };

  const activeFormType = formType && formType !== 'selector' ? formType : null;
  const requiredFields = activeFormType ? REQUIRED_FIELDS[activeFormType] : [];
  const isFieldComplete = (field: string) => {
    const value = formData[field];
    if (typeof value === 'boolean') return value;
    if (value === 0) return true;
    if (typeof value === 'number') return !Number.isNaN(value);
    if (typeof value === 'string') return value.trim().length > 0;
    return Boolean(value);
  };
  const completedRequiredFields = requiredFields.filter(isFieldComplete).length;
  const completionPercent = requiredFields.length
    ? Math.min(100, Math.round((completedRequiredFields / requiredFields.length) * 100))
    : 0;
  const currentSteps = activeFormType ? FORM_STEPS[activeFormType] : [];
  const highlightCards = activeFormType ? FORM_HIGHLIGHTS[activeFormType] : [];

  if (formType === 'selector') {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-green-900/90 via-emerald-800/90 to-teal-900/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
        <div className="bg-gradient-to-br from-white to-green-50/30 rounded-2xl max-w-5xl w-full p-10 max-h-[95vh] overflow-y-auto shadow-2xl border border-green-100 relative custom-scrollbar">
          {/* Nature Pattern Overlay */}
          <div className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none">
            <div className="text-9xl">🌿</div>
          </div>

          <div className="flex justify-between items-start mb-8 relative z-10">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] bg-clip-text text-transparent mb-2">
                Choose Your Path
              </h2>
              <p className="text-gray-600">Join the Bird Oasis community</p>
            </div>
            <button
              onClick={resetAndClose}
              className="text-gray-400 hover:text-[#2E7D32] text-3xl transition-colors hover:rotate-90 duration-300"
            >
              ×
            </button>
          </div>

          <div className="space-y-4 relative z-10">
            <button
              onClick={() => onSelectRole?.('landowner')}
              className="group w-full p-8 text-left border-2 border-green-200 rounded-2xl hover:border-[#2E7D32] bg-gradient-to-br from-white to-green-50 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/0 via-green-400/10 to-green-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              <div className="flex items-start gap-4 relative z-10">
                <div className="text-5xl group-hover:scale-110 transition-transform duration-300">🌱</div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-[#2E7D32] transition-colors">
                    Land Provider
                  </h3>
                  <p className="text-gray-600 mb-2">Transform your land into a thriving bird sanctuary</p>
                  <p className="text-sm text-[#2E7D32] font-medium">→ Monetize sustainably • Expert care • Track progress</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => onSelectRole?.('caretaker')}
              className="group w-full p-8 text-left border-2 border-green-200 rounded-2xl hover:border-[#2E7D32] bg-gradient-to-br from-white to-emerald-50 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/0 via-emerald-400/10 to-emerald-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              <div className="flex items-start gap-4 relative z-10">
                <div className="text-5xl group-hover:scale-110 transition-transform duration-300">🌳</div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-[#2E7D32] transition-colors">
                    Forest Guardian
                  </h3>
                  <p className="text-gray-600 mb-2">Nurture and protect living forests in your community</p>
                  <p className="text-sm text-[#2E7D32] font-medium">→ Volunteer locally • Match by location • Monthly updates</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => onSelectRole?.('seeker')}
              className="group w-full p-8 text-left border-2 border-green-200 rounded-2xl hover:border-[#2E7D32] bg-gradient-to-br from-white to-teal-50 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-teal-400/0 via-teal-400/10 to-teal-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              <div className="flex items-start gap-4 relative z-10">
                <div className="text-5xl group-hover:scale-110 transition-transform duration-300">🏡</div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-[#2E7D32] transition-colors">
                    Nature Seeker
                  </h3>
                  <p className="text-gray-600 mb-2">Discover your dream home beside a Bird Oasis</p>
                  <p className="text-sm text-[#2E7D32] font-medium">→ Eco-plots available • Verified partners • Early access</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-green-900/90 via-emerald-800/90 to-teal-900/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
        <div className="bg-gradient-to-br from-white to-green-50 rounded-2xl max-w-xl w-full p-12 text-center shadow-2xl border border-green-100 relative overflow-hidden custom-scrollbar">
          {/* Animated Success Pattern */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-green-200 rounded-full opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-emerald-200 rounded-full opacity-20 animate-pulse delay-700"></div>

          <div className="relative z-10">
            {/* Success Animation */}
            <div className="mb-6 relative">
              <div className="text-7xl mb-2 animate-bounce-slow inline-block">🎉</div>
              <div className="w-20 h-20 mx-auto mb-4">
                <div className="w-full h-full rounded-full border-4 border-[#2E7D32] flex items-center justify-center animate-scale-in">
                  <svg className="w-12 h-12 text-[#2E7D32]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
              </div>
            </div>

            <h2 className="text-3xl font-bold bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] bg-clip-text text-transparent mb-3">
              Welcome to Bird Oasis!
            </h2>
            <p className="text-gray-600 mb-6 text-lg">
              We'll contact you within 3–5 days
            </p>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 mb-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 text-6xl opacity-10">🌿</div>
              <p className="text-sm text-gray-600 mb-2 font-medium relative z-10">Your Reference ID</p>
              <p className="text-2xl font-bold text-[#2E7D32] mb-1 relative z-10 tracking-wider">{refId}</p>
              <p className="text-xs text-gray-500 relative z-10">Save this for future reference</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={resetAndClose}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium hover:scale-105"
              >
                Close
              </button>
              <button
                onClick={() => {
                  resetAndClose();
                  const mapSection = document.getElementById('map');
                  mapSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full px-6 py-4 border-2 border-[#2E7D32] text-[#2E7D32] rounded-xl hover:bg-green-50 transition-all duration-300 font-medium hover:scale-105"
              >
                Explore Bird Oasiss →
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-6">
              🌳 Together, we're creating habitats for 100+ bird species
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderForm = () => {
    switch (formType) {
      case 'landowner':
        return (
          <>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] bg-clip-text text-transparent mb-2">
              🌳 List Your Land
            </h2>
            <p className="text-sm text-gray-600 mb-6">Help create habitats for birds across India</p>

            {highlightCards.length > 0 && (
              <div className="mb-6 grid gap-3 sm:grid-cols-2">
                {highlightCards.map((card) => (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-green-100 bg-white/80 p-4 text-left flex items-start gap-3"
                  >
                    <span className="text-2xl">{card.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{card.title}</p>
                      <p className="text-xs text-slate-500">{card.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <FormProgress percent={completionPercent} steps={currentSteps} />

            <form onSubmit={handleSubmit} className="space-y-6 mt-6">
              <FormSection icon="①" title="Contact basics" caption="Share your best contact so we can confirm details within 48h.">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">👤</span> Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">📱</span> Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      pattern="[0-9]{10}"
                      inputMode="numeric"
                      placeholder="10 digit number"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    />
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">✉️</span> Email (Optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="your@email.com"
                  />
                </div>
              </FormSection>

              <FormSection icon="②" title="Location context" caption="Pin the plot accurately so we can dispatch local verifiers.">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">📍</span> City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., Pune, Bengaluru"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">🗺️</span> State (Optional)
                    </label>
                    <input
                      type="text"
                      name="state"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="e.g., Maharashtra"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">🌏</span> Country (Optional)
                    </label>
                    <input
                      type="text"
                      name="country"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="e.g., India"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">🏠</span> Address line 1
                    </label>
                    <input
                      type="text"
                      name="address1"
                      autoComplete="address-line1"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="Street, area"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">🏠</span> Address line 2 (optional)
                    </label>
                    <input
                      type="text"
                      name="address2"
                      autoComplete="address-line2"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="Apartment, landmark"
                    />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">📮</span> Postal Code
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      inputMode="numeric"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="e.g., 560001"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                        <span className="text-lg">🧭</span> Latitude (optional)
                      </label>
                      <input
                        type="number"
                        name="latitude"
                        min="-90"
                        max="90"
                        step="0.000001"
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                        placeholder="e.g., 12.971600"
                      />
                    </div>
                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                        <span className="text-lg">🧭</span> Longitude (optional)
                      </label>
                      <input
                        type="number"
                        name="longitude"
                        min="-180"
                        max="180"
                        step="0.000001"
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                        placeholder="e.g., 77.594566"
                      />
                    </div>
                  </div>
                </div>
              </FormSection>

              <FormSection icon="③" title="Land profile" caption="Share the current status so we can model the rewilding effort.">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">📐</span> Land Size *
                  </label>
                  <input
                    type="number"
                    name="size"
                    required
                    min="0"
                    step="0.01"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., 5000"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">📏</span> Size Unit
                    </label>
                    <select
                      name="sizeUnit"
                      onChange={handleInputChange}
                      defaultValue="sqm"
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjMkU3RDMyIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==')] bg-[center_right_1rem] bg-no-repeat"
                    >
                      <option value="sqm">Square meters</option>
                      {/* <option value="acre">Acres</option>
                      <option value="hectare">Hectares</option> */}
                    </select>
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">🤝</span> Ownership Type
                    </label>
                    <select
                      name="ownershipType"
                      onChange={handleInputChange}
                      defaultValue="self"
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjMkU3RDMyIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==')] bg-[center_right_1rem] bg-no-repeat"
                    >
                      <option value="self">Self</option>
                      <option value="family">Family</option>
                      <option value="community">Community</option>
                      <option value="institutional">Institutional</option>
                    </select>
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🏞️</span> Land Type *
                  </label>
                  <select
                    name="landType"
                    required
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjMkU3RDMyIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==')] bg-[center_right_1rem] bg-no-repeat"
                  >
                    <option value="">Select land type...</option>
                    <option value="private">🏡 Private</option>
                    <option value="community">🤝 Community</option>
                    <option value="public">🏛️ Public</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🌱</span> Current Status *
                  </label>
                  <select
                    name="status"
                    required
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjMkU3RDMyIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==')] bg-[center_right_1rem] bg-no-repeat"
                  >
                    <option value="">Select current status...</option>
                    <option value="vacant">🏜️ Vacant</option>
                    <option value="fallow">🌾 Fallow</option>
                    <option value="partially-wooded">🌳 Partially Wooded</option>
                    <option value="cultivated">🚜 Cultivated</option>
                    <option value="built-up">🏗️ Built-up</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🎯</span> What is your goal for this land? (optional)
                  </label>
                  <textarea
                    name="landUseGoal"
                    maxLength={300}
                    rows={3}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 resize-none"
                    placeholder="e.g., develop a bird habitat, agroforestry, community park"
                  />
                </div>
              </FormSection>

              <FormSection icon="④" title="Permissions & consent" caption="We only publish plots with verified permissions.">
                <div className="flex items-start bg-green-50 border-2 border-green-200 rounded-xl p-4 hover:border-green-300 transition-all duration-300">
                  <input
                    type="checkbox"
                    name="permission"
                    required
                    onChange={(e) => setFormData({ ...formData, permission: e.target.checked })}
                    className="mt-1 mr-3 w-5 h-5 text-[#2E7D32] border-2 border-green-300 rounded focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <label className="text-sm text-gray-700 font-medium">
                    I have rights/permission to propose this land *
                  </label>
                </div>

                <div className="flex items-start bg-green-50 border-2 border-green-200 rounded-xl p-4 hover:border-green-300 transition-all duration-300">
                  <input
                    type="checkbox"
                    name="contactConsent"
                    defaultChecked
                    onChange={(e) => setFormData({ ...formData, contactConsent: e.target.checked })}
                    className="mt-1 mr-3 w-5 h-5 text-[#2E7D32] border-2 border-green-300 rounded focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <label className="text-sm text-gray-700 font-medium">
                    📞 You can contact me about this submission
                  </label>
                </div>

                <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 border border-gray-200">
                  🔒 We use your data only to match projects and will not sell your information.
                </p>

                {error && (
                  <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 animate-shake" role="alert" aria-live="assertive">
                    <p className="text-sm text-red-600 font-medium">⚠️ {error}</p>
                  </div>
                )}
              </FormSection>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white rounded-xl hover:shadow-emerald-300/50 transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:translate-y-[-2px] flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="text-lg">🌿</span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <span className="text-lg">🚀</span>
                    Submit Your Land
                  </>
                )}
              </button>
            </form>
          </>
        );

      case 'caretaker':
        return (
          <>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] bg-clip-text text-transparent mb-2">
              🦅 Become a Forest Guardian
            </h2>
            <p className="text-sm text-gray-600 mb-6">Help nurture bird habitats and protect biodiversity</p>

            {highlightCards.length > 0 && (
              <div className="mb-6 grid gap-3 sm:grid-cols-2">
                {highlightCards.map((card) => (
                  <div key={card.title} className="rounded-2xl border border-green-100 bg-white/80 p-4 flex items-start gap-3">
                    <span className="text-2xl">{card.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{card.title}</p>
                      <p className="text-xs text-slate-500">{card.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <FormProgress percent={completionPercent} steps={currentSteps} />

            <form onSubmit={handleSubmit} className="space-y-6 mt-6">
              <FormSection icon="①" title="Contact basics" caption="Match with habitats near you.">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">👤</span> Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">📱</span> Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      pattern="[0-9]{10}"
                      inputMode="numeric"
                      placeholder="10 digit number"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    />
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">📍</span> City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., Pune, Bengaluru"
                  />
                </div>
              </FormSection>

              <FormSection icon="②" title="Availability & travel" caption="Tell us how much time you can dedicate each week.">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🚗</span> How far can you travel? (km)
                  </label>
                  <input
                    type="number"
                    name="travelRadius"
                    min="0"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., 50"
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">⏰</span> Availability (hrs/week) *
                  </label>
                  <input
                    type="number"
                    name="availability"
                    required
                    min="0"
                    max="40"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., 10"
                  />
                </div>
              </FormSection>

              <FormSection icon="③" title="Skills & interests" caption="Helps us tailor field duties and micro-trainings.">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🌿</span> Experience (Optional)
                  </label>
                  <textarea
                    name="experience"
                    maxLength={200}
                    rows={3}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 resize-none"
                    placeholder="Tell us about your experience with gardening, conservation, or nature work..."
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🛠️</span> Skills (comma separated, optional)
                  </label>
                  <input
                    type="text"
                    name="skills"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., planting, irrigation, birding"
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🎯</span> Preferred Roles (comma separated, optional)
                  </label>
                  <input
                    type="text"
                    name="preferredRoles"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., planting, maintenance, monitoring"
                  />
                </div>
              </FormSection>

              <FormSection icon="④" title="Consent" caption="We only reach out with habitat opportunities.">
                <div className="flex items-start bg-green-50 border-2 border-green-200 rounded-xl p-4 hover:border-green-300 transition-all duration-300">
                  <input
                    type="checkbox"
                    name="contactConsent"
                    defaultChecked
                    onChange={(e) => setFormData({ ...formData, contactConsent: e.target.checked })}
                    className="mt-1 mr-3 w-5 h-5 text-[#2E7D32] border-2 border-green-300 rounded focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <label className="text-sm text-gray-700 font-medium">
                    📞 You can contact me about volunteer opportunities
                  </label>
                </div>
                <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 border border-gray-200">
                  🔒 We use your data only to match projects and will not sell your information.
                </p>
                {error && (
                  <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 animate-shake" role="alert" aria-live="assertive">
                    <p className="text-sm text-red-600 font-medium">⚠️ {error}</p>
                  </div>
                )}
              </FormSection>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white rounded-xl hover:shadow-emerald-300/50 transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:translate-y-[-2px] flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="text-lg">🌿</span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <span className="text-lg">🚀</span>
                    Join as Guardian
                  </>
                )}
              </button>
            </form>
          </>
        );

      case 'seeker':
        return (
          <>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] bg-clip-text text-transparent mb-2">
              🏡 Find Land Near Forests
            </h2>
            <p className="text-sm text-gray-600 mb-6">Discover land next to thriving bird habitats</p>

            {highlightCards.length > 0 && (
              <div className="mb-6 grid gap-3 sm:grid-cols-2">
                {highlightCards.map((card) => (
                  <div key={card.title} className="rounded-2xl border border-green-100 bg-white/80 p-4 flex items-start gap-3">
                    <span className="text-2xl">{card.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{card.title}</p>
                      <p className="text-xs text-slate-500">{card.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <FormProgress percent={completionPercent} steps={currentSteps} />

            <form onSubmit={handleSubmit} className="space-y-6 mt-6">
              <FormSection icon="①" title="Contact basics" caption="So we can share curated habitat drops.">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">👤</span> Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <span className="text-lg">📱</span> Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      pattern="[0-9]{10}"
                      inputMode="numeric"
                      placeholder="10 digit number"
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    />
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">✉️</span> Email (Optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="your@email.com"
                  />
                </div>
              </FormSection>

              <FormSection icon="②" title="Preferred location" caption="Tell us where you want to live or invest.">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">📍</span> Preferred City/Region *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., Pune, Bengaluru"
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🗺️</span> Preferred State (Optional)
                  </label>
                  <input
                    type="text"
                    name="state"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                    placeholder="e.g., Karnataka"
                  />
                </div>
              </FormSection>

              <FormSection icon="③" title="Plot preferences" caption="Give us a sense of ideal size and spend.">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">📐</span> Plot Size Range (Optional)
                  </label>
                  <input
                    type="text"
                    name="plotSize"
                    placeholder="e.g., 1000-2000 sq m"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">💰</span> Budget Range (Optional)
                  </label>
                  <input
                    type="text"
                    name="budget"
                    placeholder="e.g., ₹10-20 lakhs"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                  />
                </div>
              </FormSection>

              <FormSection icon="④" title="Timeline & intent" caption="We prioritise urgent seekers first.">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">📅</span> Timeline *
                  </label>
                  <select
                    name="timeline"
                    required
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjMkU3RDMyIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==')] bg-[center_right_1rem] bg-no-repeat"
                  >
                    <option value="">Select your timeline...</option>
                    <option value="0-3">⚡ 0-3 months</option>
                    <option value="3-6">📆 3-6 months</option>
                    <option value="6-12">🗓️ 6-12 months</option>
                    <option value="12+">🕰️ 12+ months</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <span className="text-lg">🎯</span> Intent (Optional)
                  </label>
                  <select
                    name="intent"
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjMkU3RDMyIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==')] bg-[center_right_1rem] bg-no-repeat"
                  >
                    <option value="">Select your intent...</option>
                    <option value="buy">Buy</option>
                    <option value="lease">Lease</option>
                    <option value="invest">Invest</option>
                    <option value="learn">Learn</option>
                  </select>
                </div>
                <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 border border-gray-200">
                  🔒 We use your data only to match projects and will not sell your information.
                </p>
                <div className="flex items-start bg-green-50 border-2 border-green-200 rounded-xl p-4 hover:border-green-300 transition-all duration-300">
                  <input
                    type="checkbox"
                    name="contactConsent"
                    defaultChecked
                    onChange={(e) => setFormData({ ...formData, contactConsent: e.target.checked })}
                    className="mt-1 mr-3 w-5 h-5 text-[#2E7D32] border-2 border-green-300 rounded focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <label className="text-sm text-gray-700 font-medium">
                    📞 You can contact me about matching opportunities
                  </label>
                </div>
                {error && (
                  <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 animate-shake" role="alert" aria-live="assertive">
                    <p className="text-sm text-red-600 font-medium">⚠️ {error}</p>
                  </div>
                )}
              </FormSection>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white rounded-xl hover:shadow-emerald-300/50 transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:translate-y-[-2px] flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="text-lg">🌿</span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <span className="text-lg">🚀</span>
                    Find My Land
                  </>
                )}
              </button>
            </form>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-green-900/90 via-emerald-800/90 to-teal-900/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-white via-green-50/30 to-white rounded-2xl max-w-2xl w-full p-10 max-h-[95vh] overflow-y-auto shadow-2xl border border-green-100 relative custom-scrollbar">
        {/* Nature Pattern Background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden rounded-2xl">
          <div className="absolute top-10 right-10 text-7xl">🌿</div>
          <div className="absolute bottom-10 left-10 text-7xl rotate-180">🍃</div>
        </div>

        <div className="flex justify-end mb-4 relative z-10">
          <button
            onClick={resetAndClose}
            className="text-gray-400 hover:text-[#2E7D32] text-3xl transition-colors hover:rotate-90 duration-300"
          >
            ×
          </button>
        </div>
        <div className="relative z-10">
          {renderForm()}
        </div>
      </div>
    </div>
  );
}
