'use client';

import { FormEvent, useState } from 'react';
import { createEmailSubscriber, isSupabaseConfigured } from '@/lib/supabase';

interface EmailStatus {
  type: 'success' | 'error';
  message: string;
}

export default function Footer() {
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [isSavingSubscriber, setIsSavingSubscriber] = useState(false);
  const [emailStatus, setEmailStatus] = useState<EmailStatus | null>(null);

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailStatus(null);

    if (!subscriberEmail.trim()) {
      setEmailStatus({ type: 'error', message: 'Please add an email address first.' });
      return;
    }

    if (!isSupabaseConfigured) {
      setEmailStatus({ type: 'error', message: 'Connect Supabase credentials to store sign-ups.' });
      return;
    }

    setIsSavingSubscriber(true);
    try {
      const { error } = await createEmailSubscriber(subscriberEmail.trim().toLowerCase());

      if (error) {
        throw error;
      }

      setSubscriberEmail('');
      setEmailStatus({ type: 'success', message: 'You are in! Watch for the next bird note.' });
    } catch (error) {
      console.error('Email signup failed', error);
      setEmailStatus({ type: 'error', message: 'Could not save that email. Please try again shortly.' });
    } finally {
      setIsSavingSubscriber(false);
    }
  };

  return (
    <footer className="bg-[#0F1F16] text-white pt-16 pb-10 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.2fr)_1fr]">
          <div className="space-y-4">
            <p className="floating-pill bg-white/10 text-white/80 border-white/10">Bird Oasis</p>
            <p className="text-3xl font-semibold">Habitats that invite birds first, humans next.</p>
            <p className="text-white/70 max-w-xl">
              We steward land transitions with transparent data, indigenous plant palettes, and communities who pledge to listen to seasonal bird patterns.
            </p>
          </div>
          <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
            <p className="text-sm uppercase tracking-[0.3em] text-white/60">Early updates</p>
            <p className="text-lg font-semibold mt-2">Monthly bird notes + launch invites</p>
            <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4" aria-busy={isSavingSubscriber}>
              <fieldset className="space-y-3">
                <legend className="text-xs uppercase tracking-[0.3em] text-white/50">Stay in the wingbeat</legend>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1 group">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white">✉️</span>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={subscriberEmail}
                      onChange={(event) => setSubscriberEmail(event.target.value)}
                      placeholder="name@email.com"
                      aria-describedby="newsletter-helper"
                      className="flex-1 pl-11 pr-4 py-3 rounded-2xl bg-white/10 border border-white/30 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/80"
                      required
                    />
                    {isSavingSubscriber && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white/80 border-t-transparent animate-spin"></span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isSavingSubscriber}
                    className="px-6 py-3 rounded-2xl bg-white text-[#0F1F16] font-semibold hover:bg-slate-100 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSavingSubscriber ? 'Saving…' : (
                      <>
                        Subscribe
                        <span aria-hidden className="text-lg">→</span>
                      </>
                    )}
                  </button>
                </div>
                <p id="newsletter-helper" className="text-xs text-white/60 flex items-center gap-2">
                  <span>🕊️</span>
                  One monthly dispatch + urgent habitat calls (no spam).
                </p>
              </fieldset>
              <label className="text-xs text-white/60 flex items-center gap-2">
                <input type="checkbox" className="accent-[#1B5E20]" required />
                I agree to receive ecological dispatches.
              </label>
              {emailStatus && (
                <p
                  id="newsletter-status"
                  role="status"
                  aria-live="polite"
                  className={`text-xs flex items-center gap-2 ${emailStatus.type === 'success' ? 'text-emerald-200' : 'text-rose-200'}`}
                >
                  <span aria-hidden>{emailStatus.type === 'success' ? '✅' : '⚠️'}</span>
                  {emailStatus.message}
                </p>
              )}
            </form>
          </div>
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between gap-4 text-sm text-white/60">
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition">Privacy</a>
            <a href="#" className="hover:text-white transition">Terms</a>
            <a href="#" className="hover:text-white transition">Contact</a>
          </div>
          <p>© 2025 Bird Oasis. Designed for regenerative futures.</p>
        </div>
      </div>
    </footer>
  );
}
