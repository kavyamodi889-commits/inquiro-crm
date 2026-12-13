import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Layers, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  KeyRound
} from 'lucide-react';
import { motion } from 'framer-motion';
import PageTransition from '../components/common/PageTransition';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Destination after successful sign in
  const from = location.state?.from?.pathname || '/admin/dashboard';

  // If already logged in, redirect directly to dashboard
  useEffect(() => {
    if (admin) {
      navigate(from, { replace: true });
    }
  }, [admin, navigate, from]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please provide both your administrator email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Admin login error:', err);
      setErrorMessage(err.message || 'Invalid administrator email address or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@inquiro.com');
    setPassword('AdminPassword@123');
    setErrorMessage('');
  };

  return (
    <PageTransition className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white font-sans">
      
      {/* Left Feature Column (Visible on Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 bg-brand-navy p-12 flex-col justify-between relative overflow-hidden text-white">
        
        {/* Decorative Gradient Glows */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top: Brand Logo */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-md">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-2xl font-extrabold text-white tracking-tight">
              Inquiro
            </span>
          </Link>
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs font-semibold text-brand-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Secure Management Portal</span>
          </div>
        </div>

        {/* Middle: Feature Highlights */}
        <div className="relative z-10 my-auto space-y-6 max-w-sm">
          <h2 className="text-3xl font-extrabold text-white leading-tight">
            Administrative command center for client inquiries.
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Monitor real-time client submissions, update service statuses, search customer records, and review analytics securely.
          </p>

          <div className="pt-4 space-y-3">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Real-time MySQL synchronization</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Session regeneration & bcrypt encryption</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Full lifecycle inquiry status management</span>
            </div>
          </div>
        </div>

        {/* Bottom: Security Notice */}
        <div className="relative z-10 pt-6 border-t border-slate-800 text-xs text-slate-500 flex items-center justify-between">
          <span>Enterprise Grade Security</span>
          <span>Node.js + MySQL 8.0</span>
        </div>

      </div>

      {/* Right Form Column */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-12 lg:p-16 bg-surface-subtle">
        
        {/* Top Return Link */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to website</span>
          </Link>

          {/* Quick Demo Credentials Helper */}
          <button
            type="button"
            onClick={handleFillDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 hover:bg-brand-100 transition-colors shadow-2xs cursor-pointer"
            title="Click to auto-fill interview credentials"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Auto-fill Demo Credentials</span>
          </button>
        </div>

        {/* Login Form Box */}
        <div className="max-w-md w-full mx-auto my-auto py-8">
          
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Sign in to Inquiro
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Enter your authorized administrative credentials to access the inquiry management console.
            </p>
          </div>

          {/* Error / Info Banner */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mb-6 p-4 rounded-2xl text-sm flex items-start gap-3 ${
                errorMessage.startsWith('Email pre-filled')
                  ? 'bg-brand-50 border border-brand-200 text-brand-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${errorMessage.startsWith('Email pre-filled') ? 'text-brand-500' : 'text-rose-600'}`} />
              <div>
                <p className="font-semibold">{errorMessage.startsWith('Email pre-filled') ? 'Email pre-filled' : 'Authentication Error'}</p>
                <p className={`text-xs mt-0.5 ${errorMessage.startsWith('Email pre-filled') ? 'text-brand-700' : 'text-rose-700'}`}>
                  {errorMessage.startsWith('Email pre-filled') ? 'Enter your current password to sign in.' : errorMessage}
                </p>
              </div>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            
            {/* Email or Username */}
            <div>
              <label htmlFor="loginEmail" className="block text-sm font-semibold text-slate-700 mb-2">
                Administrator Email or Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  id="loginEmail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@inquiro.com or admin"
                  autoComplete="username"
                  required
                  disabled={isSubmitting}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-medium focus:border-brand-500 focus:ring-4 focus:ring-brand-50 outline-none transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="loginPassword" className="block text-sm font-semibold text-slate-700">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="loginPassword"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-medium focus:border-brand-500 focus:ring-4 focus:ring-brand-50 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300"
                />
                <span className="text-xs sm:text-sm font-medium">Remember session</span>
              </label>

              <span className="text-xs text-slate-400">24-hour secure cookie</span>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-white bg-brand-navy hover:bg-slate-800 disabled:bg-slate-400 transition-all shadow-md hover:shadow-lg duration-200 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign in to Dashboard</span>
              )}
            </button>

          </form>

        </div>

        {/* Footer Notes */}
        <div className="text-center text-xs text-slate-400 pt-6">
          <p>Protected by rate limiting &amp; encrypted session cookies.</p>
          <p className="mt-1">
            Credentials: <code className="text-slate-600 font-mono font-bold">admin@inquiro.com</code> (or <code className="text-slate-600 font-mono font-bold">admin</code>) &bull; Password: <code className="text-slate-600 font-mono font-bold">AdminPassword@123</code> (or <code className="text-slate-600 font-mono font-bold">admin123</code>)
          </p>
        </div>

      </div>

    </PageTransition>
  );
}
