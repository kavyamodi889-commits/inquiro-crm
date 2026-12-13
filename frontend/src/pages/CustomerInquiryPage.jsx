import React, { useState } from 'react';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import ServiceCards from '../components/landing/ServiceCards';
import HowItWorks from '../components/landing/HowItWorks';
import InquiryForm from '../components/landing/InquiryForm';
import Footer from '../components/landing/Footer';
import PageTransition from '../components/common/PageTransition';

export default function CustomerInquiryPage() {
  const [selectedService, setSelectedService] = useState('');

  return (
    <PageTransition className="min-h-screen flex flex-col bg-surface-subtle font-sans">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ServiceCards onSelectService={setSelectedService} />
        <HowItWorks />
        <InquiryForm preselectedService={selectedService} />
      </main>
      <Footer />
    </PageTransition>
  );
}
