import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ShieldCheck, Mail, MapPin, Phone, Github } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-navy text-slate-400 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-md">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Inquiro
              </span>
            </div>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
              Commercial-grade Client Inquiry & Management System. Built with modern React, Express REST architecture, and relational MySQL persistence.
            </p>
            <div className="pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 text-xs font-semibold text-brand-300 hover:text-white transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Administrator Management Console &rarr;</span>
              </Link>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs uppercase font-bold text-white tracking-wider mb-4">
              Platform Links
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a href="#services" className="hover:text-white transition-colors">Specialized Services</a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">Process Workflow</a>
              </li>
              <li>
                <a href="#inquiry-form" className="hover:text-white transition-colors">Submit Inquiry</a>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors">Admin Portal</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details (Placeholder for interview demonstration) */}
          <div>
            <h4 className="text-xs uppercase font-bold text-white tracking-wider mb-4">
              Direct Contact
            </h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>inquiries@inquiro-demo.io</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>+1 (800) 555-0199</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>San Francisco, CA & Remote</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} Inquiro CRM Platform. Developed for Practical Technical Assessment.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400">Strict Privacy Policy</span>
            <span className="hover:text-slate-400">Security Practices</span>
            <span className="hover:text-slate-400">REST API v1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
