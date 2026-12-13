import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  MessageSquare,
  Sparkles,
  RefreshCw,
  Search,
  MessageCircle,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { AVAILABLE_SERVICES, validateInquiryForm } from '../../utils/validators';
import TrackInquiryModal from './TrackInquiryModal';

export default function InquiryForm({ preselectedService }) {
  const [trackModalOpen,  setTrackModalOpen]  = useState(false);
  const [copiedTicket,    setCopiedTicket]    = useState(false);
  const [autoOpenWhatsApp, setAutoOpenWhatsApp] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  // Sync preselected service from ServiceCards clicks
  useEffect(() => {
    if (preselectedService) {
      setFormData(prev => ({ ...prev, service: preselectedService }));
      setErrors(prev => {
        const updated = { ...prev };
        delete updated.service;
        return updated;
      });
    }
  }, [preselectedService]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setServerError('');

    // Instant validation on modified field if already touched
    if (touched[name]) {
      const { errors: currentErrors } = validateInquiryForm({ ...formData, [name]: value });
      setErrors(prev => {
        const nextErrors = { ...prev };
        if (currentErrors[name]) {
          nextErrors[name] = currentErrors[name];
        } else {
          delete nextErrors[name];
        }
        return nextErrors;
      });
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const { errors: currentErrors } = validateInquiryForm(formData);
    if (currentErrors[name]) {
      setErrors(prev => ({ ...prev, [name]: currentErrors[name] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    // Mark all fields as touched for comprehensive display
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);

    const { isValid, errors: validationErrors } = validateInquiryForm(formData);
    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axiosClient.post('/inquiries', formData);
      if (response.success) {
        setSubmittedData(response.data);
        if (autoOpenWhatsApp && response.data?.notifications?.whatsapp?.url) {
          window.open(response.data.notifications.whatsapp.url, '_blank');
        }
      } else {
        setServerError(response.message || 'Submission could not be completed. Please try again.');
      }
    } catch (err) {
      console.error('Inquiry submission error:', err);
      if (err.errors && Array.isArray(err.errors)) {
        const backendFieldErrors = {};
        err.errors.forEach(item => {
          backendFieldErrors[item.field] = item.message;
        });
        setErrors(backendFieldErrors);
        setServerError(err.message || 'Please correct the highlighted errors.');
      } else {
        setServerError(err.message || 'An unexpected server error occurred. Please try again later.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      service: '',
      message: ''
    });
    setErrors({});
    setTouched({});
    setServerError('');
    setSubmittedData(null);
  };

  const handleCopyTicket = async (tid) => {
    try {
      await navigator.clipboard.writeText(tid);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <>
    <section id="inquiry-form" className="py-24 bg-white relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 px-3 py-1 rounded-full bg-brand-50 border border-brand-100">
            Start a Conversation
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Tell Us About Your Project
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            Submit your requirements below. Every inquiry is logged in our CRM and reviewed directly by our engineering leads.
          </p>
        </div>

        {/* Form Container with Framer Motion Transition */}
        <div className="bg-surface rounded-3xl border border-slate-200/90 shadow-card p-6 sm:p-10 md:p-12 relative overflow-hidden">
          
          <AnimatePresence mode="wait">
            {!submittedData ? (
              <motion.form
                key="inquiry-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6"
              >
                {/* Global Server Error Banner */}
                {serverError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Submission Alert</p>
                      <p className="text-rose-700 mt-0.5">{serverError}</p>
                    </div>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Full Name */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Elena Rostova"
                        disabled={isSubmitting}
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm font-medium transition-all outline-none ${
                          errors.name
                            ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-4 focus:ring-rose-100'
                            : 'border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-50'
                        }`}
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-5 h-5" />
                      </div>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="elena@acmetech.io"
                        disabled={isSubmitting}
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm font-medium transition-all outline-none ${
                          errors.email
                            ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-4 focus:ring-rose-100'
                            : 'border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-50'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Phone Number */}
                  <div>
                    <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-2">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-5 h-5" />
                      </div>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="+1 (555) 234-5678"
                        disabled={isSubmitting}
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm font-medium transition-all outline-none ${
                          errors.phone
                            ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-4 focus:ring-rose-100'
                            : 'border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-50'
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  {/* Service Dropdown */}
                  <div>
                    <label htmlFor="service" className="block text-sm font-semibold text-slate-700 mb-2">
                      Service Category <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <select
                        id="service"
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isSubmitting}
                        className={`w-full pl-11 pr-8 py-3 rounded-xl border text-sm font-medium transition-all outline-none appearance-none bg-no-repeat bg-[right_1rem_center] ${
                          errors.service
                            ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-4 focus:ring-rose-100'
                            : 'border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-50 text-slate-900'
                        }`}
                      >
                        <option value="" disabled>Select a required service...</option>
                        {AVAILABLE_SERVICES.map((srv) => (
                          <option key={srv} value={srv}>{srv}</option>
                        ))}
                      </select>
                    </div>
                    {errors.service && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors.service}</span>
                      </p>
                    )}
                  </div>

                </div>

                {/* Message Field */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="message" className="block text-sm font-semibold text-slate-700">
                      Inquiry Details / Scope <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs text-slate-400">
                      {formData.message.length}/2000 chars
                    </span>
                  </div>
                  <div className="relative">
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Please describe your project, technical needs, timeline, and key milestones..."
                      disabled={isSubmitting}
                      className={`w-full p-4 rounded-xl border text-sm font-medium transition-all outline-none ${
                        errors.message
                          ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-4 focus:ring-rose-100'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-brand-500 focus:ring-4 focus:ring-brand-50'
                      }`}
                    />
                  </div>
                  {errors.message && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                {/* Automated Dispatch Checkbox */}
                <div className="flex items-center gap-2 px-1">
                  <label className="flex items-center gap-2.5 text-xs text-slate-600 font-medium cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoOpenWhatsApp}
                      onChange={(e) => setAutoOpenWhatsApp(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                    />
                    <span className="flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Automatically open WhatsApp message confirmation upon submission
                    </span>
                  </label>
                </div>

                {/* Submit Action Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 order-2 sm:order-1">
                    <Sparkles className="w-4 h-4 text-brand-500" />
                    <span>Inquiry will be automatically cataloged as <strong>Pending</strong>.</span>
                  </p>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-bold text-white bg-brand-navy hover:bg-slate-800 disabled:bg-slate-400 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 duration-200 order-1 sm:order-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Verifying & Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Inquiry</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

              </motion.form>
            ) : (
              /* Success State Display */
              <motion.div
                key="inquiry-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="py-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner mb-6">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 mb-3">
                  Inquiry Logged Successfully
                </span>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Thank You, {submittedData.name}!
                </h3>

                <p className="mt-3 text-slate-600 max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
                  Your inquiry for <strong className="text-slate-800">{submittedData.service}</strong> has been saved directly to our MySQL database.
                </p>

                {/* Ticket ID Display Card */}
                <div className="mt-8 p-6 rounded-2xl bg-slate-50 border border-slate-200/80 max-w-md mx-auto">
                  <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Reference Ticket Number</span>
                  <div className="mt-1 flex items-center justify-center gap-2">
                    <span className="text-2xl sm:text-3xl font-mono font-black text-brand-600">
                      {submittedData.ticket_id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyTicket(submittedData.ticket_id)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-brand-600 hover:border-brand-300 transition-colors shadow-2xs cursor-pointer"
                      title="Copy Ticket ID"
                    >
                      {copiedTicket ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    <span>Current Status: <span className="font-bold text-slate-700">Pending Review</span></span>
                  </div>
                </div>

                {/* Automated Dispatch Actions: WhatsApp & Email */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto text-left">
                  {/* WhatsApp Automated Card */}
                  {submittedData.notifications?.whatsapp ? (
                    <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/90 flex flex-col justify-between shadow-2xs">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <MessageCircle className="w-3 h-3 text-emerald-600" /> WhatsApp
                          </span>
                          <span className="text-2xs font-semibold text-emerald-700">Auto Generated</span>
                        </div>
                        <p className="mt-2 text-xs font-bold text-slate-900">
                          WhatsApp Confirmation
                        </p>
                        <p className="mt-0.5 text-2xs text-slate-600">
                          Pre-formatted with Ticket {submittedData.ticket_id} and tracking link for {submittedData.notifications.whatsapp.displayPhone || submittedData.phone}.
                        </p>
                      </div>
                      <a
                        href={submittedData.notifications.whatsapp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-sm cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Send / Open on WhatsApp</span>
                        <ExternalLink className="w-3 h-3 opacity-80" />
                      </a>
                    </div>
                  ) : null}

                  {/* Email Automated Card */}
                  {submittedData.notifications?.email ? (
                    <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200/90 flex flex-col justify-between shadow-2xs">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                            <Mail className="w-3 h-3 text-blue-600" /> Email Confirmation
                          </span>
                          <span className="text-2xs font-semibold text-blue-700">Cataloged</span>
                        </div>
                        <p className="mt-2 text-xs font-bold text-slate-900 truncate" title={submittedData.email}>
                          Sent to {submittedData.email}
                        </p>
                        <p className="mt-0.5 text-2xs text-slate-600">
                          Complete inquiry receipt saved in database and ready in mail client.
                        </p>
                      </div>
                      <a
                        href={submittedData.notifications.email.mailtoUrl}
                        className="mt-3 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-sm cursor-pointer"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Open in Email App</span>
                      </a>
                    </div>
                  ) : null}
                </div>

                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
                  {/* Track Status Now — pre-fills modal with the submitted ticket */}
                  <button
                    onClick={() => setTrackModalOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-brand-navy hover:bg-slate-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 duration-200 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>Track Status Now</span>
                  </button>

                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-sm cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-slate-500" />
                    <span>Submit Another Inquiry</span>
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </section>

    {/* Track Inquiry modal — pre-filled with this submission's ticket & email */}
    <TrackInquiryModal
      isOpen={trackModalOpen}
      onClose={() => setTrackModalOpen(false)}
      prefillTicketId={submittedData?.ticket_id || ''}
      prefillEmail={submittedData?.email || ''}
    />
    </>
  );
}
