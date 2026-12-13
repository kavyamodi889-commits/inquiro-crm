import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export default function KpiCard({ title, count, icon: Icon, colorTheme, filterLink, description }) {
  const themes = {
    indigo: {
      bg: 'bg-brand-50',
      border: 'border-brand-200/60',
      iconBg: 'bg-brand-500 text-white',
      badge: 'bg-brand-50 text-brand-700 border-brand-200',
      text: 'text-brand-600'
    },
    amber: {
      bg: 'bg-amber-50/60',
      border: 'border-amber-200/60',
      iconBg: 'bg-amber-500 text-white',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      text: 'text-amber-600'
    },
    blue: {
      bg: 'bg-blue-50/60',
      border: 'border-blue-200/60',
      iconBg: 'bg-blue-500 text-white',
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      text: 'text-blue-600'
    },
    emerald: {
      bg: 'bg-emerald-50/60',
      border: 'border-emerald-200/60',
      iconBg: 'bg-emerald-500 text-white',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      text: 'text-emerald-600'
    }
  };

  const theme = themes[colorTheme] || themes.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Top Header: Icon and Link */}
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-2xl ${theme.iconBg} flex items-center justify-center shadow-sm`}>
            <Icon className="w-6 h-6" />
          </div>

          {filterLink && (
            <Link
              to={filterLink}
              className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-50 transition-colors"
              title="Filter by this status"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Count & Label */}
        <div className="mt-2">
          <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-mono">
            {count ?? 0}
          </div>
          <h3 className="mt-1 text-sm font-bold text-slate-700">
            {title}
          </h3>
        </div>
      </div>

      {/* Description / Status Note */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{description}</span>
        <span className={`w-2 h-2 rounded-full ${theme.iconBg}`} />
      </div>
    </motion.div>
  );
}
