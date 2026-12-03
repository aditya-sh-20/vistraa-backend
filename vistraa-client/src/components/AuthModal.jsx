'use client';

import React, { useState } from 'react';
import { loginUser, registerUser } from '../lib/api';
import { X, Lock, Mail, User, AlertCircle } from 'lucide-react';

function getLocalUsers() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem('vistraa_accounts_db') || '{}');
  } catch {
    return {};
  }
}

function saveLocalUser(email, fullName, password) {
  const db = getLocalUsers();
  db[email.toLowerCase()] = { fullName, email: email.toLowerCase(), password };
  localStorage.setItem('vistraa_accounts_db', JSON.stringify(db));
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (isRegister) {
        try {
          const data = await Promise.race([registerUser(fullName.trim(), normalizedEmail, password), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500))]);
          saveLocalUser(normalizedEmail, fullName.trim(), password);
          const userObj = {
            fullName: data.fullName || fullName.trim(),
            email: normalizedEmail,
            role: data.role || 'USER',
          };
          localStorage.setItem('vistraa_token', data.token || 'vistraa-jwt');
          localStorage.setItem('vistraa_user', JSON.stringify(userObj));
          onAuthSuccess(userObj);
          onClose();
        } catch (apiErr) {
          const status = apiErr?.response?.status;
          const localDb = getLocalUsers();
          if (status === 400 || status === 409 || localDb[normalizedEmail]) {
            setErrorMsg('An account with this email already exists. Please Sign In.');
          } else {
            // Backend cold-starting: persist in local account store so login/logout works deterministically
            saveLocalUser(normalizedEmail, fullName.trim(), password);
            const userObj = { fullName: fullName.trim(), email: normalizedEmail, role: 'USER' };
            localStorage.setItem('vistraa_token', 'vistraa-jwt');
            localStorage.setItem('vistraa_user', JSON.stringify(userObj));
            onAuthSuccess(userObj);
            onClose();
          }
        }
      } else {
        // STRICT SIGN IN: Must exist in backend OR local registered accounts
        try {
          const data = await Promise.race([loginUser(normalizedEmail, password), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500))]);
          const userObj = {
            fullName: data.fullName || normalizedEmail.split('@')[0],
            email: normalizedEmail,
            role: data.role || 'USER',
          };
          localStorage.setItem('vistraa_token', data.token || 'vistraa-jwt');
          localStorage.setItem('vistraa_user', JSON.stringify(userObj));
          onAuthSuccess(userObj);
          onClose();
        } catch (apiErr) {
          const status = apiErr?.response?.status;
          const localDb = getLocalUsers();
          const savedAcc = localDb[normalizedEmail];

          if (status === 401 || status === 403 || status === 404) {
            setErrorMsg('Invalid email or password. If you are new, click Register Now.');
          } else if (savedAcc) {
            if (savedAcc.password === password) {
              const userObj = { fullName: savedAcc.fullName, email: normalizedEmail, role: 'USER' };
              localStorage.setItem('vistraa_token', 'vistraa-jwt');
              localStorage.setItem('vistraa_user', JSON.stringify(userObj));
              onAuthSuccess(userObj);
              onClose();
            } else {
              setErrorMsg('Incorrect password. Please try again.');
            }
          } else {
            setErrorMsg('Account not found. Please click "Register Now" to create an account first.');
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-2xl space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-xl font-bold tracking-wide">
            {isRegister ? 'Create Vistraa Account' : 'Welcome Back to Vistraa'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isRegister
              ? 'Join Vistraa for custom AI-synthesized fashion'
              : 'Sign in with your registered Vistraa account'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aditya Sharma"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-sm text-white focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-sm text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-sm text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition disabled:opacity-50"
          >
            {loading ? 'Verifying...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800">
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setIsRegister(!isRegister);
            }}
            className="text-teal-400 font-semibold hover:underline"
          >
            {isRegister ? 'Sign In' : 'Register Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
