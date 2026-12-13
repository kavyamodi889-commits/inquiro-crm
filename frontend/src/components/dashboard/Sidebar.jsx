import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Layers, 
  LayoutDashboard, 
  Inbox, 
  Clock, 
  PlayCircle, 
  CheckCircle2, 
  Globe, 
  LogOut, 
  X,
  KeyRound
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ChangePasswordModal from './ChangePasswordModal';

export default function Sidebar({ isOpen, onClose }) {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const [cpwOpen, setCpwOpen] = useState(false);

  const isCurrentFilter = (status) => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('status') === status;
  };

  const navItems = [
    {
      label: 'Overview',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
      active: location.pathname === '/admin/dashboard'
    },
    {
      label: 'All Inquiries',
      path: '/admin/inquiries',
      icon: Inbox,
      active: location.pathname === '/admin/inquiries' && !location.search
    },
    {
      label: 'Pending Inquiries',
      path: '/admin/inquiries?status=Pending',
      icon: Clock,
      badgeColor: 'bg-amber-100 text-amber-700',
      active: isCurrentFilter('Pending')
    },
    {
      label: 'In Progress',
      path: '/admin/inquiries?status=In Progress',
      icon: PlayCircle,
      badgeColor: 'bg-blue-100 text-blue-700',
      active: isCurrentFilter('In Progress')
    },
    {
      label: 'Completed',
      path: '/admin/inquiries?status=Completed',
      icon: CheckCircle2,
      badgeColor: 'bg-emerald-100 text-emerald-700',
      active: isCurrentFilter('Completed')
    }
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between">
      {/* Top Header */}
      <div>
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
          <Link to="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-white tracking-tight">Inquiro</span>
              <span className="ml-2 text-2xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                Admin
              </span>
            </div>
          </Link>

          {/* Mobile Close Button */}
          <button 
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav List */}
        <div className="p-4 space-y-1.5">
          <div className="px-3 py-2 text-2xs font-bold uppercase tracking-wider text-slate-400">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-all ${
                  item.active
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </div>
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Bottom Section: Profile & Shortcuts */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        {/* Quick link to public website */}
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/40 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-brand-400" />
            <span>Public Website</span>
          </div>
          <span className="text-2xs text-slate-400">&nearr;</span>
        </Link>

        {/* Admin User Card */}
        <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-brand-500/20 text-brand-300 font-bold flex items-center justify-center flex-shrink-0 border border-brand-500/30">
                {admin?.name ? admin.name.substring(0, 2).toUpperCase() : 'AD'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{admin?.name || 'Administrator'}</p>
                <p className="text-2xs text-slate-400 truncate">{admin?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 ml-2">
              {/* Change Password */}
              <button
                onClick={() => { onClose?.(); setCpwOpen(true); }}
                title="Change Password"
                className="p-1.5 rounded-lg text-slate-400 hover:text-brand-300 hover:bg-brand-500/10 transition-colors cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
              </button>

              {/* Logout */}
              <button
                onClick={logout}
                title="Sign Out"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer with Framer Motion AnimatePresence */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="fixed top-0 bottom-0 left-0 z-50 w-72 bg-brand-navy text-slate-300 flex flex-col justify-between border-r border-slate-800 lg:hidden shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-30 w-72 bg-brand-navy text-slate-300 flex-col justify-between border-r border-slate-800">
        {sidebarContent}
      </aside>

      {/* Change Password Modal */}
      <ChangePasswordModal isOpen={cpwOpen} onClose={() => setCpwOpen(false)} />
    </>
  );
}
