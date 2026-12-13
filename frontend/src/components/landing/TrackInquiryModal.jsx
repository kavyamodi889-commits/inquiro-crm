import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Search,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Ticket,
  Mail,
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Inbox,
  MessageCircle,
  ExternalLink
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';

/* ─── Status stepper config ─── */
const STATUS_STEPS = [
  {
    key:   'Pending',
    label: 'Pending Review',
    desc:  'Your inquiry has been received and is queued for review.',
    color: 'amber'
  },
  {
    key:   'In Progress',
    label: 'In Progress',
    desc:  'Our team is actively working on your inquiry.',
    color: 'blue'
  },
  {
    key:   'Completed',
    label: 'Completed',
    desc:  'Your inquiry has been fully resolved.',
    color: 'emerald'
  }
];

const stepIndex = status =>
  STATUS_STEPS.findIndex(s => s.key === status);

const stepColors = {
  amber:   { ring: 'ring-amber-400',   bg: 'bg-amber-500',   text: 'text-amber-700',   badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  blue:    { ring: 'ring-blue-400',    bg: 'bg-blue-500',    text: 'text-blue-700',    badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  emerald: { ring: 'ring-emerald-400', bg: 'bg-emerald-500', text: 'text-emerald-700', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
};

function StatusBadge({ status }) {
  const step = STATUS_STEPS.find(s => s.key === status) || STATUS_STEPS[0];
  const col  = stepColors[step.color];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${col.badge}`}>
      <span className={`w-2 h-2 rounded-full ${col.bg} ${status === 'Pending' ? 'animate-pulse' : ''}`} />
      {step.label}
    </span>
  );
}

function ProgressStepper({ status }) {
  const current = stepIndex(status);
  return (
    <div className="flex items-start gap-0 w-full">
      {STATUS_STEPS.map((step, idx) => {
        const done    = idx < current;
        const active  = idx === current;
        const pending = idx > current;
        const col     = stepColors[step.color];
        const isLast  = idx === STATUS_STEPS.length - 1;

        return (
          <div key={step.key} className="flex flex-col items-center flex-1">
            {/* Connector + circle row */}
            <div className="flex items-center w-full">
              {/* Left connector */}
              <div className={`flex-1 h-1 rounded-l ${idx === 0 ? 'invisible' : done || active ? col.bg : 'bg-slate-200'}`} />

              {/* Circle */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300
                  ${done   ? `${col.bg} border-transparent text-white`         : ''}
                  ${active ? `bg-white ${col.ring} ring-2 ${col.text}`         : ''}
                  ${pending ? 'bg-slate-100 border-slate-300 text-slate-400'   : ''}
                `}
              >
                {done
                  ? <CheckCircle2 className="w-5 h-5" />
                  : active
                    ? <span className="text-sm font-black">{idx + 1}</span>
                    : <span className="text-sm font-bold text-slate-400">{idx + 1}</span>
                }
              </div>

              {/* Right connector */}
              <div className={`flex-1 h-1 rounded-r ${isLast ? 'invisible' : done ? col.bg : 'bg-slate-200'}`} />
            </div>

            {/* Label */}
            <p className={`mt-2 text-xs font-semibold text-center leading-tight
              ${active ? col.text : done ? 'text-slate-600' : 'text-slate-400'}
            `}>
              {step.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function NotificationCard({ notif, index }) {
  const [expanded, setExpanded] = useState(index === 0);

  const isWhatsApp = notif.channel === 'whatsapp' || notif.type === 'whatsapp_alert';
  const isConfirmation = notif.type === 'submission_confirmation';
  
  const Icon = isWhatsApp ? MessageCircle : (isConfirmation ? CheckCircle2 : Bell);
  const color = isWhatsApp ? 'emerald' : (isConfirmation ? 'blue' : 'amber');
  const col   = stepColors[color];

  const sentAt = new Date(notif.sent_at);
  const dateStr = sentAt.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeStr = sentAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm"
    >
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full text-left px-4 py-3.5 flex items-start gap-3 hover:bg-slate-50 transition-colors"
      >
        <div className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${col.badge} border`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-800 truncate">{notif.subject}</p>
            {isWhatsApp && (
              <span className="shrink-0 px-2 py-0.5 rounded-full text-3xs font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                WhatsApp
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{dateStr} · {timeStr}</p>
        </div>
        <div className="ml-2 mt-1 text-slate-400">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 pt-1 border-t border-slate-100 space-y-2">
              <pre className="text-xs text-slate-600 font-sans whitespace-pre-wrap leading-relaxed">
                {notif.message}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function TrackInquiryModal({ isOpen, onClose, prefillTicketId = '', prefillEmail = '' }) {
  const [ticketId, setTicketId] = useState('');
  const [email,    setEmail]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [result,   setResult]   = useState(null);

  // Pre-fill when opened from the success screen
  useEffect(() => {
    if (isOpen) {
      setTicketId(prefillTicketId || '');
      setEmail(prefillEmail    || '');
      setResult(null);
      setError('');
    }
  }, [isOpen, prefillTicketId, prefillEmail]);

  // Auto-search when pre-filled data provided
  useEffect(() => {
    if (isOpen && prefillTicketId && prefillEmail) {
      handleSearch(null, prefillTicketId, prefillEmail);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  async function handleSearch(e, overrideTicket, overrideEmail) {
    if (e) e.preventDefault();
    const tid   = overrideTicket ?? ticketId;
    const em    = overrideEmail  ?? email;

    if (!tid.trim() || !em.trim()) {
      setError('Please enter both your Ticket ID and email address.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      // axiosClient interceptor unwraps response.data automatically.
      // Backend sends: { success: true, data: { inquiry, notifications } }
      // After interceptor: we receive { success, data: { inquiry, notifications } }
      // Destructuring { data } gives us { inquiry, notifications } directly.
      const { data } = await axiosClient.post('/inquiries/track', {
        ticketId: tid.trim(),
        email:    em.trim()
      });
      // data IS already { inquiry, notifications } — do NOT double-unwrap
      setResult(data);
    } catch (err) {
      // axiosClient re-throws response.data directly on error,
      // so err IS the error payload: { success, message, code }
      const msg = err?.message ||
        'Unable to find your inquiry. Please check your Ticket ID and email, then try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError('');
    setTicketId('');
    setEmail('');
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Modal panel */}
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-navy flex items-center justify-center">
                    <Ticket className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Track Your Inquiry</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Real-time status & message history</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-6 py-5 space-y-5">

                {/* Search form */}
                <form onSubmit={handleSearch} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Ticket ID
                    </label>
                    <div className="relative">
                      <Ticket className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={ticketId}
                        onChange={e => setTicketId(e.target.value)}
                        placeholder="#INQ-0001"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-navy/30 focus:border-brand-navy transition placeholder:text-slate-400 placeholder:font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Registered Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-navy/30 focus:border-brand-navy transition placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-navy hover:bg-slate-800 disabled:bg-slate-400 transition-all shadow-md cursor-pointer disabled:cursor-not-allowed"
                    >
                      {loading
                        ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Searching...</span></>
                        : <><Search className="w-4 h-4" /><span>Track Inquiry</span></>
                      }
                    </button>
                    {result && (
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-4 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors text-sm font-semibold"
                        title="Search again"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </form>

                {/* Results */}
                <AnimatePresence>
                  {result && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-5"
                    >
                      {/* Inquiry Summary card */}
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                        {/* Ticket & Status row */}
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reference</span>
                            <p className="text-xl font-mono font-black text-brand-600">{result.inquiry.ticket_id}</p>
                          </div>
                          <StatusBadge status={result.inquiry.status} />
                        </div>

                        {/* Meta */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="bg-white rounded-xl p-3 border border-slate-100">
                            <span className="text-slate-400 font-semibold">Client</span>
                            <p className="text-slate-800 font-bold mt-0.5">{result.inquiry.name}</p>
                          </div>
                          <div className="bg-white rounded-xl p-3 border border-slate-100">
                            <span className="text-slate-400 font-semibold">Service</span>
                            <p className="text-slate-800 font-bold mt-0.5">{result.inquiry.service}</p>
                          </div>
                          <div className="bg-white rounded-xl p-3 border border-slate-100 col-span-2">
                            <span className="text-slate-400 font-semibold flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Submitted
                            </span>
                            <p className="text-slate-700 font-semibold mt-0.5">
                              {new Date(result.inquiry.created_at).toLocaleString('en-US', {
                                day: 'numeric', month: 'short', year: 'numeric',
                                hour: '2-digit', minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>

                        {/* Progress stepper */}
                        <div className="pt-2">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Progress</p>
                          <ProgressStepper status={result.inquiry.status} />
                        </div>
                      </div>

                      {/* Notification history */}
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Bell className="w-4 h-4 text-brand-500" />
                          <span className="text-sm font-bold text-slate-700">Message History</span>
                          <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-100">
                            {result.notifications.length} message{result.notifications.length !== 1 ? 's' : ''}
                          </span>
                        </div>

                        {result.notifications.length === 0 ? (
                          <div className="flex flex-col items-center gap-2 py-8 text-slate-400">
                            <Inbox className="w-8 h-8" />
                            <p className="text-sm font-medium">No messages yet</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {result.notifications.map((notif, i) => (
                              <NotificationCard key={notif.id} notif={notif} index={i} />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Footer hint */}
                      <p className="text-center text-xs text-slate-400 pb-1">
                        Messages are automatically generated when your inquiry status changes.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
