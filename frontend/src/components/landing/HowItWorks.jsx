import React from 'react';
import { motion } from 'framer-motion';
import { FileEdit, ClipboardCheck, MessageSquare } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Submit your inquiry',
    description: 'Fill out our secure client form detailing your technical requirements, goals, and ideal timeline.',
    icon: FileEdit
  },
  {
    step: '02',
    title: 'Our team reviews your request',
    description: 'Our lead engineers and project managers analyze feasibility, architectural constraints, and resource allocation.',
    icon: ClipboardCheck
  },
  {
    step: '03',
    title: 'Personalized consultation & kickoff',
    description: 'We connect directly with you to walk through a tailored proposal, milestones, and implementation roadmap.',
    icon: MessageSquare
  }
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-slate-50 border-y border-slate-200/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 px-3 py-1 rounded-full bg-brand-50 border border-brand-100">
            Transparent Workflow
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How Your Inquiry Moves Forward
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            A structured, professional process designed to understand your needs and deliver actionable solutions.
          </p>
        </div>

        {/* 3-Step Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: index * 0.15 }}
                className="relative p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Number Badge and Icon */}
                  <div className="flex items-center justify-between mb-8">
                    <span className="text-3xl font-black text-slate-200 tracking-tighter">
                      {step.step}
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-100 shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100">
                  <div className="h-1 w-12 rounded-full bg-brand-500/40" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
