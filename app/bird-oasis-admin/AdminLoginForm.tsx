'use client';

import { useFormStatus } from 'react-dom';
import { useEffect, useState, useActionState } from 'react';

export type LoginActionState = {
  error?: string;
};

const initialState: LoginActionState = {
  error: undefined,
};

interface AdminLoginFormProps {
  loginAction: (_state: LoginActionState, formData: FormData) => Promise<LoginActionState>;
  supabaseConfigured: boolean;
}

export default function AdminLoginForm({ loginAction, supabaseConfigured }: AdminLoginFormProps) {
  const [state, formAction] = useActionState(loginAction, initialState);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(state.error);

  useEffect(() => {
    setErrorMessage(state.error);
  }, [state.error]);

  return (
    <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
      <div className="mb-8">
        <p className="text-sm uppercase tracking-widest text-gray-500">Restricted access</p>
        <h1 className="text-3xl font-bold text-gray-900">Bird Oasis Admin</h1>
        <p className="text-sm text-gray-500 mt-2">
          Sign in with an authorized admin email to manage land providers, guardians, and seekers.
        </p>
      </div>

      <form action={formAction} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Admin email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
            placeholder="admin@birdoasis.in"
            disabled={!supabaseConfigured}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="mt-2 block w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
            placeholder="********"
            disabled={!supabaseConfigured}
          />
        </div>

        {errorMessage && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
            {errorMessage}
          </p>
        )}

        {!supabaseConfigured && (
          <p className="text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
            Add your Supabase URL and anon key to .env.local to enable admin sign-in.
          </p>
        )}

        <SubmitButton disabled={!supabaseConfigured} />
      </form>
    </div>
  );
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="w-full rounded-lg bg-[#2E7D32] px-4 py-3 text-white font-semibold text-sm shadow disabled:opacity-60 disabled:cursor-not-allowed hover:bg-[#256528] transition"
    >
      {pending ? 'Signing in...' : 'Access dashboard'}
    </button>
  );
}
