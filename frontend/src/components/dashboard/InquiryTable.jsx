import React from 'react';
import { 
  Eye, 
  Trash2, 
  Clock, 
  PlayCircle, 
  CheckCircle2, 
  Inbox, 
  ChevronLeft, 
  ChevronRight,
  MoreVertical
} from 'lucide-react';

export default function InquiryTable({
  inquiries = [],
  loading = false,
  pagination = {},
  onPageChange,
  onViewDetails,
  onQuickStatusChange,
  onOpenDelete
}) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span>In Progress</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Completed</span>
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Pending</span>
          </span>
        );
    }
  };

  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
      
      {/* Table Content Container */}
      <div className="overflow-x-auto min-w-full">
        <table className="w-full text-left text-sm text-slate-600 border-collapse">
          
          {/* Table Header */}
          <thead className="bg-slate-50/80 text-2xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-4 px-6 w-24">Ticket</th>
              <th className="py-4 px-6">Customer</th>
              <th className="py-4 px-6">Phone</th>
              <th className="py-4 px-6">Service</th>
              <th className="py-4 px-6 max-w-xs">Message Preview</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6">Date</th>
              <th className="py-4 px-6 text-right w-28">Actions</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              // Loading Skeleton Rows
              [1, 2, 3, 4, 5].map((n) => (
                <tr key={n} className="animate-pulse">
                  <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-16" /></td>
                  <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-32 mb-1" /><div className="h-3 bg-slate-100 rounded w-24" /></td>
                  <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-24" /></td>
                  <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-28" /></td>
                  <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-44" /></td>
                  <td className="py-4 px-6"><div className="h-6 bg-slate-200 rounded-full w-20" /></td>
                  <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-20" /></td>
                  <td className="py-4 px-6 text-right"><div className="h-6 bg-slate-200 rounded w-16 ml-auto" /></td>
                </tr>
              ))
            ) : inquiries.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={8} className="py-16 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                      <Inbox className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-700">No inquiries found</p>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        No customer inquiries match your current search criteria or status filter. Try clearing filters.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              // Live Data Rows
              inquiries.map((inq) => (
                <tr 
                  key={inq.id}
                  className="hover:bg-slate-50/70 transition-colors group"
                >
                  {/* Ticket ID */}
                  <td className="py-4 px-6 font-mono text-xs font-bold text-brand-600">
                    {inq.ticket_id}
                  </td>

                  {/* Customer Info */}
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {inq.name}
                    </div>
                    <div className="text-2xs text-slate-400 truncate max-w-[180px]">
                      {inq.email}
                    </div>
                  </td>

                  {/* Phone */}
                  <td className="py-4 px-6 text-xs font-medium text-slate-600 whitespace-nowrap">
                    {inq.phone}
                  </td>

                  {/* Service */}
                  <td className="py-4 px-6">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/60 whitespace-nowrap">
                      {inq.service}
                    </span>
                  </td>

                  {/* Message Preview */}
                  <td className="py-4 px-6 max-w-xs truncate text-xs text-slate-500" title={inq.message}>
                    {inq.message_preview || inq.message}
                  </td>

                  {/* Status Badge + Quick Switcher */}
                  <td className="py-4 px-6 whitespace-nowrap">
                    <select
                      value={inq.status}
                      onChange={(e) => onQuickStatusChange(inq.id, e.target.value)}
                      className="text-xs font-bold rounded-full px-2.5 py-1 border transition-colors cursor-pointer outline-none bg-white"
                      style={{
                        borderColor: inq.status === 'Completed' ? '#A7F3D0' : inq.status === 'In Progress' ? '#BFDBFE' : '#FDE68A',
                        color: inq.status === 'Completed' ? '#065F46' : inq.status === 'In Progress' ? '#1E40AF' : '#92400E',
                        backgroundColor: inq.status === 'Completed' ? '#ECFDF5' : inq.status === 'In Progress' ? '#EFF6FF' : '#FFFBEB'
                      }}
                    >
                      <option value="Pending">● Pending</option>
                      <option value="In Progress">● In Progress</option>
                      <option value="Completed">● Completed</option>
                    </select>
                  </td>

                  {/* Date */}
                  <td className="py-4 px-6 text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(inq.created_at)}
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      
                      {/* View Button */}
                      <button
                        onClick={() => onViewDetails(inq)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
                        title="View Full Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={() => onOpenDelete(inq)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete Inquiry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.total > 0 && (
        <div className="p-4 sm:px-6 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          
          <div>
            Showing <strong className="text-slate-900">{((pagination.page - 1) * pagination.limit) + 1}</strong> to{' '}
            <strong className="text-slate-900">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </strong> of <strong className="text-slate-900">{pagination.total}</strong> results
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={!pagination.hasPrev || loading}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="px-3 py-1.5 font-bold font-mono text-slate-800">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={!pagination.hasNext || loading}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
