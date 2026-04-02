'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import api, { getOrCreateDeviceId, setAuthTokens, setStoredDeviceId, setStoredUserData } from '@/lib/api';
import type { FormEvent } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const storedRememberMe = localStorage.getItem('remember_me');
    setRememberMe(storedRememberMe !== '0');
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const deviceId = getOrCreateDeviceId();
      const response = await api.post('/api/auth/login', {
        deviceId,
        email,
        password,
      });

      const accessToken = response.data?.access_token;
      const refreshToken = response.data?.refresh_token;
      const user = response.data?.user;

      if (!accessToken || !refreshToken) {
        throw new Error('Login failed: missing tokens');
      }

      // Persist remember_me preference BEFORE storing tokens so sessionStorage/localStorage
      // mirroring in setAuthTokens picks it up correctly.
      if (rememberMe) {
        localStorage.setItem('remember_me', '1');
      } else {
        localStorage.setItem('remember_me', '0');
      }

      setAuthTokens(accessToken, refreshToken, rememberMe);
      setStoredDeviceId(deviceId, rememberMe);

      if (user) {
        setStoredUserData(JSON.stringify(user), rememberMe);
      }

      router.push('/dashboard');
    } catch (submitError: any) {
      setError(
        submitError?.response?.data?.message ||
        'Sign in failed. Please check your email and password.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-gray-50">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#dbe7ff,transparent_50%),radial-gradient(circle_at_bottom_left,#e8efff,transparent_55%)]" />

      <div className="relative flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
        <section className="w-full max-w-md">
          <div className="w-full">
            {/* <Link
              href="/status"
              className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-gray-700"
            >
              <span aria-hidden>{'<'}</span>
              Back to status page
            </Link> */}

            <div className="mb-8">
              <h1 className="mb-2 font-semibold text-gray-800 text-title-sm sm:text-title-md">
                Sign In
              </h1>
              <p className="text-sm text-gray-500">
                Enter your email and password to sign in.
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Email <span className="text-error-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="info@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-sm outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Password <span className="text-error-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 pr-11 text-sm text-gray-800 shadow-sm outline-none transition focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-xs text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-300"
                  />
                  Keep me logged in
                </label>
                <a href="#" className="text-sm text-brand-500 hover:text-brand-600">
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>

              {error && <p className="text-sm text-error-500">{error}</p>}
            </form>
          </div>
        </section>

        {/* <section className="hidden lg:flex lg:items-center lg:justify-center">
          <div className="relative h-[85%] w-[85%] overflow-hidden rounded-3xl bg-brand-950 p-12 text-white shadow-2xl">
            <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
            <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full border border-white/10" />
            <div className="relative z-10 max-w-sm">
              <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-300">
                Tailwind Starter
              </p>
              <h2 className="mb-4 text-3xl font-semibold leading-tight">
                Dashboard Auth Layout
              </h2>
              <p className="text-sm text-white/70">
                This login view is merged from the Tailwind admin template
                structure as the first step before moving other dashboard pages.
              </p>
            </div>
          </div>
        </section> */}
      </div>
    </main>
  );
}
