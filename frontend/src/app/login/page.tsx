'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Shield, Lock, Mail, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post<{ success: boolean; token: string; user: any }>('/auth/login', {
        email,
        password
      });

      if (res.token && res.user) {
        login(res.token, res.user);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  const handleInstantLogin = async (demoEmail: string, demoPass: string, roleName: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    setLoading(true);
    setLoadingRole(roleName);

    try {
      const res = await api.post<{ success: boolean; token: string; user: any }>('/auth/login', {
        email: demoEmail,
        password: demoPass
      });

      if (res.token && res.user) {
        login(res.token, res.user);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || `Failed to log in as ${roleName}. Please verify credentials.`);
    } finally {
      setLoading(false);
      setLoadingRole(null);
    }
  };

  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  const executeGoogleAuth = async (emailToAuth: string, nameToAuth: string) => {
    setLoading(true);
    setError('');
    setShowGoogleModal(false);
    try {
      const res = await api.post<{ success: boolean; token: string; user: any }>('/auth/google', {
        email: emailToAuth,
        name: nameToAuth || emailToAuth.split('@')[0],
        credential: 'google-oauth2-verified-token'
      });
      if (res.token && res.user) {
        login(res.token, res.user);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Google authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setShowGoogleModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center space-x-2">
          <div className="w-10 h-10 rounded-xl bg-gov-900 flex items-center justify-center text-amber-400 shadow">
            <Shield className="w-6 h-6" />
          </div>
          <span className="text-xl font-extrabold text-slate-900">GOV PUBLISH</span>
        </Link>
        <h2 className="mt-3 text-lg font-bold text-slate-900">
          Official Officer & Citizen Portal Login
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Enter your authorized credentials to access publishing & approval workflows.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-md rounded-xl border border-slate-200 sm:px-8 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Google Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2.5 py-2.5 px-4 border border-slate-300 rounded-lg shadow-2xs bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-[10px] text-slate-400 uppercase font-semibold">Or with official email</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Official Email Address</label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gov.in"
                  className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Password</label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-700 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-semibold text-white bg-gov-900 hover:bg-gov-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gov-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to Official Workspace'}
            </button>
          </form>

          {/* Quick Demo Credentials Switcher */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                ⚡ 1-Click Instant Demo Login:
              </p>
              <span className="text-[10px] text-gov-700 font-semibold bg-gov-50 px-1.5 py-0.5 rounded border border-gov-200">
                Live Test Mode
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleInstantLogin('admin@gov.in', 'Admin@123', 'Super Admin')}
                className="p-2 bg-purple-50/70 hover:bg-purple-100/90 border border-purple-200 rounded-lg text-left transition-all font-semibold text-purple-900 shadow-2xs hover:shadow-xs flex items-center justify-between"
              >
                <span>👑 Super Admin</span>
                {loadingRole === 'Super Admin' && <span className="w-2.5 h-2.5 border-2 border-purple-700 border-t-transparent rounded-full animate-spin" />}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleInstantLogin('deptadmin.fin@gov.in', 'Admin@123', 'Dept Admin')}
                className="p-2 bg-blue-50/70 hover:bg-blue-100/90 border border-blue-200 rounded-lg text-left transition-all font-semibold text-blue-900 shadow-2xs hover:shadow-xs flex items-center justify-between"
              >
                <span>🏢 Dept Admin</span>
                {loadingRole === 'Dept Admin' && <span className="w-2.5 h-2.5 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleInstantLogin('officer.sharma@gov.in', 'Officer@123', 'Govt Officer')}
                className="p-2 bg-teal-50/70 hover:bg-teal-100/90 border border-teal-200 rounded-lg text-left transition-all font-semibold text-teal-900 shadow-2xs hover:shadow-xs flex items-center justify-between"
              >
                <span>✍️ Govt Officer</span>
                {loadingRole === 'Govt Officer' && <span className="w-2.5 h-2.5 border-2 border-teal-700 border-t-transparent rounded-full animate-spin" />}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleInstantLogin('reviewer.patel@gov.in', 'Reviewer@123', 'Reviewer')}
                className="p-2 bg-amber-50/70 hover:bg-amber-100/90 border border-amber-200 rounded-lg text-left transition-all font-semibold text-amber-900 shadow-2xs hover:shadow-xs flex items-center justify-between"
              >
                <span>🔍 Reviewer</span>
                {loadingRole === 'Reviewer' && <span className="w-2.5 h-2.5 border-2 border-amber-700 border-t-transparent rounded-full animate-spin" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center mt-2">
              Clicking any role above authenticates directly with seeded credentials.
            </p>
          </div>

          <div className="text-center text-xs text-slate-500 pt-2">
            <span>New user or public citizen? </span>
            <Link href="/register" className="font-semibold text-gov-800 hover:text-gov-900 underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>

      {/* Google OAuth Modal Dialog */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Google Brand Header */}
            <div className="p-6 text-center border-b border-slate-100">
              <svg className="w-8 h-8 mx-auto mb-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <h3 className="font-bold text-sm text-slate-900">Sign in with Google</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Choose an account to continue to GOV PUBLISH</p>
            </div>

            <div className="p-4 space-y-3">
              {/* Account 1: Demo Google Citizen */}
              <button
                type="button"
                onClick={() => executeGoogleAuth('citizen.google@gmail.com', 'Google Citizen User')}
                className="w-full flex items-center space-x-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-left"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  G
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">Google Citizen User</p>
                  <p className="text-[11px] text-slate-500 truncate">citizen.google@gmail.com</p>
                </div>
              </button>

              {/* Or enter custom Google Email */}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Or enter another Google email:</p>
                <input
                  type="email"
                  value={customGoogleEmail}
                  onChange={(e) => setCustomGoogleEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none mb-2"
                />
                <input
                  type="text"
                  value={customGoogleName}
                  onChange={(e) => setCustomGoogleName(e.target.value)}
                  placeholder="Full Name (Optional)"
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none mb-2"
                />
                <button
                  type="button"
                  disabled={!customGoogleEmail.includes('@')}
                  onClick={() => executeGoogleAuth(customGoogleEmail, customGoogleName)}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                >
                  Continue with this Account
                </button>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="text-xs text-slate-500 hover:text-slate-700 font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
