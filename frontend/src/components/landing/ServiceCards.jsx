import React from 'react';
import { motion } from 'framer-motion';
import { Globe, AppWindow, Cpu, Palette, TrendingUp, HelpCircle, ArrowUpRight } from 'lucide-react';

const SERVICES = [
  {
    id: 'Website Development',
    title: 'Website Development',
    description: 'Custom corporate websites, high-conversion landing pages, and headless CMS integrations built for speed.',
    icon: Globe,
    gradient: 'from-blue-500 to-indigo-600',
    badge: 'Fast & Modern'
  },
  {
    id: 'Web Application Development',
    title: 'Web Application Development',
    description: 'Scalable cloud web applications with React, Node.js, and relational SQL architectures built to scale.',
    icon: AppWindow,
    gradient: 'from-indigo-500 to-brand-600',
    badge: 'Full-Stack'
  },
  {
    id: 'Software Development',
    title: 'Software Development',
    description: 'Resilient backend microservices, REST APIs, asynchronous queue processing, and third-party integrations.',
    icon: Cpu,
    gradient: 'from-violet-500 to-purple-600',
    badge: 'Enterprise'
  },
  {
    id: 'UI/UX Design',
    title: 'UI/UX Design',
    description: 'User research, wireframing, interactive prototyping, and design systems in Figma built for usability.',
    icon: Palette,
    gradient: 'from-pink-500 to-rose-600',
    badge: 'Design System'
  },
  {
    id: 'Digital Marketing',
    title: 'Digital Marketing',
    description: 'Technical SEO audits, inbound conversion funnel architecture, performance analytics, and lifecycle growth.',
    icon: TrendingUp,
    gradient: 'from-emerald-500 to-teal-600',
    badge: 'Growth Driven'
  },
  {
    id: 'Other',
    title: 'Other Technical Services',
    description: 'Custom consulting, cloud infrastructure reviews, database optimization, and tailored engineering solutions.',
    icon: HelpCircle,
    gradient: 'from-amber-500 to-orange-600',
    badge: 'Tailored'
  }
];

export default function ServiceCards({ onSelectService }) {
  const handleSelect = (serviceId) => {
    if (onSelectService) {
      onSelectService(serviceId);
    }
    const formElement = document.getElementById('inquiry-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="services" className="py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 px-3 py-1 rounded-full bg-brand-50 border border-brand-100">
            Our Offerings
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Specialized Engineering & Design Services
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            Select a service category below to fast-track your project inquiry. Our team specializes in delivering high-impact digital solutions.
          </p>
        </div>

        {/* 6-Card Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                onClick={() => handleSelect(service.id)}
                className="group relative p-8 rounded-3xl bg-surface border border-slate-200/80 hover:border-brand-200 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between cursor-pointer hover:-translate-y-1"
              >
                <div>
                  {/* Top Bar: Icon & Tag */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${service.gradient} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-200`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/60">
                      {service.badge}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {/* Bottom Action Trigger */}
                <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-slate-500 group-hover:text-brand-600 transition-colors">
                  <span>Inquire for this service</span>
                  <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
