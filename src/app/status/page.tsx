'use client';

import { useEffect, useState } from 'react';
import { useRef } from 'react';
import Link from 'next/link';
import api, { clearAuthTokens } from '@/lib/api';

type Health = {
  status: string;
  timestamp: string;
};

type CurrentUser = {
  id: number;
  email: string;
  name: string;
  roleId: number;
  status: number;
};

export default function StatusPage() {
  const hasFetchedRef = useRef(false);
  const [message, setMessage] = useState<string>('Loading...');
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    if (hasFetchedRef.current) {
      return;
    }
    hasFetchedRef.current = true;

    api
      .get('/api')
      .then((response) => {
        setMessage(response.data);
      })
      .catch((err) => {
        setError('Failed to connect to API');
        console.error(err);
      });

    api
      .get('/api/health')
      .then((response) => {
        setHealth(response.data);
      })
      .catch((err) => {
        console.error(err);
      });

    api
      .get('/api/auth/me')
      .then((response) => {
        setCurrentUser(response.data);
      })
      .catch(() => {
        setCurrentUser(null);
      });
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/api/auth/logout', { allDevices: false });
    } catch (error) {
      console.error(error);
    } finally {
      clearAuthTokens();
      setCurrentUser(null);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Lotto Status</h1>
        <Link href="/login" className="text-sm text-brand-500 hover:text-brand-600">
          Go to login
        </Link>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-lg font-medium">Frontend</h2>
        <p>Running on port 8000</p>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-lg font-medium">Backend</h2>
        {error ? (
          <p className="text-error-500">{error}</p>
        ) : (
          <>
            <p>{message}</p>
            {health && (
              <div className="mt-2 text-sm text-gray-600">
                <p>Status: {health.status}</p>
                <p>Time: {new Date(health.timestamp).toLocaleString('th-TH')}</p>
              </div>
            )}
          </>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-lg font-medium">Auth</h2>
        {currentUser ? (
          <div className="space-y-1 text-sm text-gray-700">
            <p>Logged in as: {currentUser.name}</p>
            <p>Email: {currentUser.email}</p>
            <p>Role ID: {currentUser.roleId}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 inline-flex rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-600">Not logged in. Go to login page first.</p>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-lg font-medium">Database</h2>
        <p>Running on port 5432</p>
      </section>
    </main>
  );
}
