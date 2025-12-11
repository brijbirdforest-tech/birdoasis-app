'use client';

import { useState, FormEvent } from 'react';
import {
  createLandProvider,
  createForestGuardian,
  createNatureSeeker,
  generateRefId,
} from '@/lib/supabase';

interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formType: 'landowner' | 'caretaker' | 'seeker' | 'selector' | null;
  onSelectRole?: (role: 'landowner' | 'caretaker' | 'seeker') => void;
}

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

    try {
      const generatedRefId = generateRefId();

      let result;

      if (formType === 'landowner') {
        result = await createLandProvider({
          ref_id: generatedRefId,
          name: formData.name,
          phone: formData.phone,
          email: formData.email || undefined,
          city: formData.city,
          land_size: parseFloat(formData.size),
          land_type: formData.landType as 'private' | 'community' | 'public',
          current_status: formData.status as 'vacant' | 'fallow' | 'partially-wooded',
          has_permission: true,
        });
      } else if (formType === 'caretaker') {
        result = await createForestGuardian({
          ref_id: generatedRefId,
          name: formData.name,
          phone: formData.phone,
          city: formData.city,
          travel_radius: formData.travelRadius ? parseFloat(formData.travelRadius) : undefined,
          availability: parseFloat(formData.availability),
          experience: formData.experience || undefined,
        });
      } else if (formType === 'seeker') {
        result = await createNatureSeeker({
          ref_id: generatedRefId,
          name: formData.name,
          phone: formData.phone,
          preferred_city: formData.city,
          plot_size_range: formData.plotSize || undefined,
          budget_range: formData.budget || undefined,
          timeline: formData.timeline as '0-3' | '3-6' | '6-12',
        });
      }

      if (result?.error) {
        throw new Error(result.error.message || 'Failed to submit form');
      }

      setRefId(generatedRefId);
      setSubmitted(true);
    } catch (err: any) {
      console.error('Form submission error:', err);
      setError(err.message || 'Failed to submit form. Please try again.');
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
              <p className="text-gray-600">Join the Bird Forest community</p>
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
                  <p className="text-gray-600 mb-2">Discover your dream home beside a bird forest</p>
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
              Welcome to Bird Forest!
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
                Explore Bird Forests →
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
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                  <span className="text-lg">👤</span> Full Name *
                </label>
                <input
                  type="text"
                  name="name"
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
                  placeholder="10 digit number"
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                />
              </div>

              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                  <span className="text-lg">✉️</span> Email (Optional)
                </label>
                <input
                  type="email"
                  name="email"
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                  placeholder="your@email.com"
                />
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

              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                  <span className="text-lg">📐</span> Land Size (sq m) *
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
                </select>
              </div>

              <div className="flex items-start bg-green-50 border-2 border-green-200 rounded-xl p-4 hover:border-green-300 transition-all duration-300">
                <input
                  type="checkbox"
                  name="permission"
                  required
                  className="mt-1 mr-3 w-5 h-5 text-[#2E7D32] border-2 border-green-300 rounded focus:ring-2 focus:ring-[#2E7D32]"
                />
                <label className="text-sm text-gray-700 font-medium">
                  ✅ I have rights/permission to propose this land *
                </label>
              </div>

              <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 border border-gray-200">
                🔒 We use your data only to match projects and will not sell your information.
              </p>

              {error && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 animate-shake">
                  <p className="text-sm text-red-600 font-medium">⚠️ {error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white rounded-xl hover:shadow-xl transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              >
                {isSubmitting ? '🌿 Submitting...' : '🚀 Submit Your Land'}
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
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                  <span className="text-lg">👤</span> Full Name *
                </label>
                <input
                  type="text"
                  name="name"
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
                  placeholder="10 digit number"
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                />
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

              <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 border border-gray-200">
                🔒 We use your data only to match projects and will not sell your information.
              </p>

              {error && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 animate-shake">
                  <p className="text-sm text-red-600 font-medium">⚠️ {error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white rounded-xl hover:shadow-xl transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              >
                {isSubmitting ? '🌿 Submitting...' : '🚀 Join as Guardian'}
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
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                  <span className="text-lg">👤</span> Full Name *
                </label>
                <input
                  type="text"
                  name="name"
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
                  placeholder="10 digit number"
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-[#2E7D32] focus:border-[#2E7D32] transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                />
              </div>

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
                </select>
              </div>

              <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3 border border-gray-200">
                🔒 We use your data only to match projects and will not sell your information.
              </p>

              {error && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 animate-shake">
                  <p className="text-sm text-red-600 font-medium">⚠️ {error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white rounded-xl hover:shadow-xl transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              >
                {isSubmitting ? '🌿 Submitting...' : '🚀 Find My Land'}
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
