import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ShieldCheck, Menu, X, ArrowRight, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TrackInquiryModal from './TrackInquiryModal';

export default function Navbar() {
  const [mobileMenuOpen,  setMobileMenuOpen]  = useState(false);
  const [trackModalOpen,  setTrackModalOpen]  = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">

            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-navy to-brand-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
                  Inquiro
                </span>
                <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-100">
                  CRM
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
              <a href="#services"      className="hover:text-brand-600 transition-colors">Services</a>
              <a href="#how-it-works"  className="hover:text-brand-600 transition-colors">How It Works</a>
              <a href="#inquiry-form"  className="hover:text-brand-600 transition-colors">Submit Inquiry</a>
            </nav>

            {/* CTA Actions */}
            <div className="hidden sm:flex items-center gap-3">
              {/* Track Inquiry button */}
              <button
                onClick={() => setTrackModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-brand-700 bg-brand-50 border border-brand-200 hover:bg-brand-100 transition-all shadow-sm"
              >
                <Search className="w-4 h-4" />
                <span>Track Inquiry</span>
              </button>

              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-surface border border-surface-border hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
              >
                <ShieldCheck className="w-4 h-4 text-brand-500" />
                <span>Admin Portal</span>
              </Link>

              <a
                href="#inquiry-form"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-navy hover:bg-slate-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 duration-200"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={() => setTrackModalOpen(true)}
                className="p-2 text-brand-600 hover:text-brand-700"
                title="Track Inquiry"
              >
                <Search className="w-5 h-5" />
              </button>
              <Link
                to="/admin/login"
                className="p-2 text-slate-600 hover:text-brand-600"
                title="Admin Login"
              >
                <ShieldCheck className="w-5 h-5" />
              </Link>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-b border-surface-border bg-surface px-4 py-6 space-y-4"
            >
              <a
                href="#services"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-semibold text-slate-700 hover:text-brand-600 py-1"
              >
                Services
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-semibold text-slate-700 hover:text-brand-600 py-1"
              >
                How It Works
              </a>
              <a
                href="#inquiry-form"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-semibold text-slate-700 hover:text-brand-600 py-1"
              >
                Submit Inquiry
              </a>
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                <button
                  onClick={() => { setMobileMenuOpen(false); setTrackModalOpen(true); }}
                  className="w-full text-center py-2.5 rounded-xl text-sm font-semibold text-brand-700 bg-brand-50 border border-brand-200"
                >
                  Track My Inquiry
                </button>
                <Link
                  to="/admin/login"
                  className="w-full text-center py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100"
                >
                  Admin Sign In
                </Link>
                <a
                  href="#inquiry-form"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-navy"
                >
                  Submit Inquiry Now
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Track Inquiry Modal */}
      <TrackInquiryModal
        isOpen={trackModalOpen}
        onClose={() => setTrackModalOpen(false)}
      />
    </>
  );
}
