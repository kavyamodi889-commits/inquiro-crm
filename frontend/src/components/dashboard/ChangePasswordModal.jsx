import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  LogOut,
  KeyRound,
  Copy,
  Check
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';

/* ── Password strength ── */
function getStrength(pw) {
  if (!pw) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8)           score++;
  if (/[A-Z]/.test(pw))        score++;
  if (/[a-z]/.test(pw))        score++;
  if (/[0-9]/.test(pw))        score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { label: '', color: '' },
    { label: 'Very Weak',   color: 'bg-rose-500' },
    { label: 'Weak',        color: 'bg-orange-500' },
    { label: 'Fair',        color: 'bg-amber-400' },
    { label: 'Strong',      color: 'bg-brand-500' },
    { label: 'Very Strong', color: 'bg-emerald-500' }
  ];
  return { score, ...map[score] };
}

const RULES = [
  { test: (p) => p.length >= 8,            label: 'At least 8 characters' },
  { test: (p) => /[A-Z]/.test(p),          label: 'One uppercase letter' },
  { test: (p) => /[a-z]/.test(p),          label: 'One lowercase letter' },
  { test: (p) => /[0-9]/.test(p),          label: 'One number' },
  { test: (p) => /[^A-Za-z0-9]/.test(p),  label: 'One special character' }
];

function PasswordInput({ id, label, value, onChange, error, placeholder = '••••••••' }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="new-password"
          className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm bg-slate-50
            focus:outline-none focus:ring-2 focus:ring-brand-navy/30 focus:border-brand-navy transition
            ${error ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'}
          `}
        />
        <button
          type="button"
          onClick={() => setShow(v => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          tabIndex={-1}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function ChangePasswordModal({ isOpen, onClose }) {
  const { logout } = useAuth();

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors,    setErrors]    = useState({});
  const [loading,   setLoading]   = useState(false);
  const [serverMsg, setServerMsg] = useState('');
  const [success,   setSuccess]   = useState(false);
  const [savedPw,   setSavedPw]   = useState('');
  const [copied,    setCopied]    = useState(false);

  const strength = getStrength(form.newPassword);

  function handleChange(field) {
    return (e) => {
      setForm(prev => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
      setServerMsg('');
    };
  }

  function validateClient() {
    const errs = {};
    if (!form.currentPassword.trim()) errs.currentPassword = 'Current password is required.';
    if (!form.newPassword) {
      errs.newPassword = 'New password is required.';
    } else {
      for (const rule of RULES) {
        if (!rule.test(form.newPassword)) { errs.newPassword = 'Password must meet all requirements.'; break; }
      }
    }
    if (!form.confirmPassword) {
      errs.confirmPassword = 'Please confirm your new password.';
    } else if (form.confirmPassword !== form.newPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) { setErrors(clientErrors); return; }

    setLoading(true);
    setServerMsg('');

    try {
      const response = await axiosClient.patch('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
        confirmPassword: form.confirmPassword
      });

      // Verify backend confirmed success
      if (response && response.success) {
        setSavedPw(form.newPassword);
        setSuccess(true);
      } else {
        setServerMsg('Unexpected response from server. Please try again.');
      }
    } catch (err) {
      // axiosClient interceptor re-throws response.data directly on non-2xx
      if (err?.errors && typeof err.errors === 'object') {
        setErrors(err.errors);
      } else {
        setServerMsg(err?.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(savedPw);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* no clipboard API */ }
  }

  async function handleSignOut() {
    await logout();
  }

  function handleClose() {
    if (loading) return;
    setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setErrors({});
    setServerMsg('');
    setSuccess(false);
    setSavedPw('');
    onClose();
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="cpw-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={success ? undefined : handleClose}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm"
          />

          <motion.div
            key="cpw-panel"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full max-w-md rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200 overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-navy flex items-center justify-center">
                    <KeyRound className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Change Password</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Update your administrator password</p>
                  </div>
                </div>
                {!success && (
                  <button onClick={handleClose} disabled={loading}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-40">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="px-6 py-5">

                {/* ── SUCCESS ── */}
                {success ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-5 py-2"
                  >
                    <div className="flex flex-col items-center text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-9 h-9" />
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-slate-900">Password Updated!</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          Your new password is saved in the database.<br/>
                          <strong className="text-slate-700">Copy it now</strong>, then sign out and log back in.
                        </p>
                      </div>
                    </div>

                    {/* New password box — prominent & copyable */}
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
                      <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Your New Password</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 font-mono text-base font-black text-slate-900 bg-white border border-emerald-200 rounded-xl px-3 py-2.5 select-all break-all">
                          {savedPw}
                        </code>
                        <button
                          onClick={handleCopy}
                          className={`shrink-0 p-3 rounded-xl transition-all ${
                            copied
                              ? 'bg-emerald-500 text-white'
                              : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'
                          }`}
                          title="Copy password"
                        >
                          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        Save this password — you will need it to log back in
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2.5">
                      <button
                        onClick={handleSignOut}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white bg-brand-navy hover:bg-slate-800 transition-all shadow-md cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out &amp; Login with New Password
                      </button>
                      <button
                        onClick={handleClose}
                        className="w-full py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Continue Working (Sign Out Later)
                      </button>
                    </div>
                  </motion.div>

                ) : (
                  /* ── FORM ── */
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>

                    {serverMsg && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{serverMsg}</span>
                      </motion.div>
                    )}

                    <PasswordInput
                      id="currentPassword"
                      label="Current Password"
                      value={form.currentPassword}
                      onChange={handleChange('currentPassword')}
                      error={errors.currentPassword}
                      placeholder="Your current password"
                    />

                    <PasswordInput
                      id="newPassword"
                      label="New Password"
                      value={form.newPassword}
                      onChange={handleChange('newPassword')}
                      error={errors.newPassword}
                    />

                    {/* Strength meter + rules */}
                    {form.newPassword && (
                      <div className="space-y-2">
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(i => (
                            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strength.score ? strength.color : 'bg-slate-200'}`} />
                          ))}
                        </div>
                        {strength.label && (
                          <p className={`text-xs font-semibold ${strength.score >= 4 ? 'text-emerald-600' : strength.score === 3 ? 'text-amber-600' : 'text-rose-600'}`}>
                            Strength: {strength.label}
                          </p>
                        )}
                        <ul className="space-y-1">
                          {RULES.map(rule => {
                            const met = rule.test(form.newPassword);
                            return (
                              <li key={rule.label} className={`flex items-center gap-2 text-xs font-medium ${met ? 'text-emerald-600' : 'text-slate-400'}`}>
                                <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${met ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                                  {met ? <CheckCircle2 className="w-3 h-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block" />}
                                </span>
                                {rule.label}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    <PasswordInput
                      id="confirmPassword"
                      label="Confirm New Password"
                      value={form.confirmPassword}
                      onChange={handleChange('confirmPassword')}
                      error={errors.confirmPassword}
                      placeholder="Re-enter new password"
                    />

                    {form.newPassword && form.confirmPassword && !errors.confirmPassword && (
                      <p className={`flex items-center gap-1.5 text-xs font-semibold ${form.newPassword === form.confirmPassword ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {form.newPassword === form.confirmPassword
                          ? <><CheckCircle2 className="w-3.5 h-3.5" /> Passwords match</>
                          : <><AlertCircle className="w-3.5 h-3.5" /> Passwords do not match</>
                        }
                      </p>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button type="button" onClick={handleClose} disabled={loading}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-40">
                        Cancel
                      </button>
                      <button type="submit" disabled={loading}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-navy hover:bg-slate-800 disabled:bg-slate-400 transition-all shadow-md cursor-pointer disabled:cursor-not-allowed">
                        {loading
                          ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Updating…</span></>
                          : <><KeyRound className="w-4 h-4" /><span>Update Password</span></>
                        }
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
