import React from 'react';
import { Link } from 'react-router-dom';
import { Inbox, ArrowRight, Clock, User } from 'lucide-react';

export default function RecentInquiriesList({ inquiries = [] }) {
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

  const formatRelativeTime = (dateStr) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 2) return 'Just now';
      if (diffMins < 60) return `${diffMins} mins ago`;
      if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? 's' : ''} ago`;
      if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      return date.toLocaleDateString();
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-card">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Customer Inquiries</h3>
            <p className="text-xs text-slate-500">Latest incoming inquiries recorded in MySQL</p>
          </div>
        </div>

        <Link
          to="/admin/inquiries"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
        >
          <span>View All Inquiries</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Inquiry Feed */}
      {inquiries.length === 0 ? (
        <div className="py-12 text-center text-slate-400">
          <p className="text-sm">No recent inquiries found.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 overflow-x-auto">
          {inquiries.map((inq) => (
            <div 
              key={inq.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 rounded-xl px-2 transition-colors"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 font-bold flex items-center justify-center flex-shrink-0 text-xs border border-brand-100">
                  {inq.name.substring(0, 2).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-2xs font-bold text-brand-600 px-2 py-0.5 rounded-md bg-brand-50">
                      {inq.ticket_id}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {inq.name}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {inq.email} &bull; <span className="font-medium text-slate-700">{inq.service}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center flex-shrink-0">
                {getStatusBadge(inq.status)}

                <span className="text-2xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatRelativeTime(inq.created_at)}</span>
                </span>

                <Link
                  to="/admin/inquiries"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-800 p-1"
                  title="Open inquiry table"
                >
                  Inspect &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
