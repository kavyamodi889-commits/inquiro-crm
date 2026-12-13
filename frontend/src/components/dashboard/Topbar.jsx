import React, { useState } from 'react';
import { Menu, Database, LogOut, ExternalLink, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import ChangePasswordModal from './ChangePasswordModal';

export default function Topbar({ onMenuClick, pageTitle = 'Dashboard Overview' }) {
  const { admin, logout } = useAuth();
  const [cpwOpen, setCpwOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 h-20 bg-white/90 backdrop-blur-md border-b border-surface-border px-4 sm:px-8 flex items-center justify-between">

        {/* Left: Hamburger (mobile) + Page Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {pageTitle}
            </h1>
            <p className="hidden sm:block text-xs font-medium text-slate-500">
              Client Inquiry &amp; Management System
            </p>
          </div>
        </div>

        {/* Right: Status Pill & Profile */}
        <div className="flex items-center gap-3 sm:gap-4">

          {/* Database Connected Pill */}
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span>MySQL 8.0 Connected</span>
          </div>

          {/* View Public Site */}
          <Link
            to="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            <span>View Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          {/* Profile & Actions */}
          <div className="flex items-center gap-2 pl-3 sm:border-l border-slate-200">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-900 leading-none">{admin?.name || 'Administrator'}</p>
              <p className="text-2xs text-slate-500 mt-1 leading-none">Super Admin</p>
            </div>

            {/* Change Password */}
            <button
              onClick={() => setCpwOpen(true)}
              className="p-2 rounded-xl text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer"
              title="Change Password"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      <ChangePasswordModal isOpen={cpwOpen} onClose={() => setCpwOpen(false)} />
    </>
  );
}
