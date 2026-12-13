import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Mail, 
  Phone, 
  Briefcase, 
  Calendar, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  PlayCircle,
  Loader2
} from 'lucide-react';

export default function InquiryDetailModal({ inquiry, isOpen, onClose, onUpdateStatus }) {
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (inquiry) {
      setSelectedStatus(inquiry.status || 'Pending');
    }
  }, [inquiry]);

  if (!isOpen || !inquiry) return null;

  const handleStatusSubmit = async () => {
    if (selectedStatus === inquiry.status) {
      onClose();
      return;
    }

    setIsUpdating(true);
    try {
      await onUpdateStatus(inquiry.id, selectedStatus);
      onClose();
    } catch (err) {
      console.error('Status update failed:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDateTime = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <PlayCircle className="w-3.5 h-3.5" />
            <span>In Progress</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-xs">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-modal border border-slate-200 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 sm:px-8 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-brand-50 text-brand-700 border border-brand-200">
                {inquiry.ticket_id}
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900 leading-tight">
                  Inquiry Details
                </h3>
                <p className="text-xs text-slate-500">Submitted by {inquiry.name}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
            
            {/* Top Customer Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Customer Name</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{inquiry.name}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Current Status</span>
                <div className="mt-1">{getStatusBadge(inquiry.status)}</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Email Address</span>
                <a
                  href={`mailto:${inquiry.email}`}
                  className="mt-0.5 text-sm font-semibold text-brand-600 hover:underline flex items-center gap-1.5 truncate"
                >
                  <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{inquiry.email}</span>
                </a>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="text-2xs font-bold uppercase tracking-wider text-slate-400">Phone Number</span>
                <a
                  href={`tel:${inquiry.phone}`}
                  className="mt-0.5 text-sm font-semibold text-slate-800 hover:text-brand-600 flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>{inquiry.phone}</span>
                </a>
              </div>

            </div>

            {/* Service & Submission Metadata */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Briefcase className="w-4 h-4 text-brand-500" />
                <span>Service Category: <strong className="text-slate-900">{inquiry.service}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Submitted: {formatDateTime(inquiry.created_at)}</span>
              </div>
            </div>

            {/* Complete Inquiry Message */}
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                <MessageSquare className="w-4 h-4 text-slate-500" />
                <span>Client Project Description</span>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap font-sans">
                {inquiry.message}
              </div>
            </div>

            {/* Status Update Control Section */}
            <div className="pt-4 border-t border-slate-100">
              <label htmlFor="modalStatusSelect" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Update Status Workflow
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <select
                  id="modalStatusSelect"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  disabled={isUpdating}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 focus:border-brand-500 focus:ring-4 focus:ring-brand-50 outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>

                <button
                  type="button"
                  onClick={handleStatusSubmit}
                  disabled={isUpdating || selectedStatus === inquiry.status}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-navy hover:bg-slate-800 disabled:bg-slate-300 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Status</span>
                  )}
                </button>
              </div>
            </div>

          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:px-8 border-t border-slate-100 bg-slate-50/50 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>

        </motion.div>
      </AnimatePresence>
    </div>
  );
}
