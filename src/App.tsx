import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminDashboard } from './admin/Dashboard.tsx';
import { AnimatedWavesCanvas } from './components/AnimatedWavesCanvas.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { WhatsAppButton } from './components/WhatsAppButton.tsx';
import { StudioProvider, useStudio } from './context/StudioContext.tsx';
import { About } from './pages/About.tsx';
import { Appointment } from './pages/Appointment.tsx';
import { Collections } from './pages/Collections.tsx';
import { Contact } from './pages/Contact.tsx';
import { CustomOrder } from './pages/CustomOrder.tsx';
import { Home } from './pages/Home.tsx';
import { Portfolio } from './pages/Portfolio.tsx';
import { ProductDetails } from './pages/ProductDetails.tsx';
import { Services } from './pages/Services.tsx';
import { Shop } from './pages/Shop.tsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ToastBanner() {
  const { toast, dismissToast } = useStudio();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'error'
      ? 'border-red-400/50 bg-[#2A1515] text-red-100'
      : 'border-[#C8A96A]/45 bg-[#12100F] text-[#F4EFE6]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-4 z-50 flex max-w-sm items-center justify-between gap-4 border px-4 py-3 text-xs font-medium shadow-lg ${toneClass}`}
    >
      <span>{toast.text}</span>
      <button
        type="button"
        onClick={dismissToast}
        className="opacity-75 hover:opacity-100 cursor-pointer"
        aria-label="Fermer la notification"
      >
        ×
      </button>
    </div>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--brand-surface)] text-[var(--brand-ink)]">
      {!isAdminRoute && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-90"
        >
          <AnimatedWavesCanvas variant="dark" intensity={1.08} />
        </div>
      )}
      <ScrollToTop />
      <Navbar />
      <div className="relative z-10 flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/collections/:slug" element={<Collections />} />
          <Route path="/a-propos" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/boutique" element={<Shop />} />
          <Route path="/boutique/:slug" element={<ProductDetails />} />
          <Route path="/sur-mesure" element={<CustomOrder />} />
          <Route path="/rendez-vous" element={<Appointment />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <div className="relative z-10">
        <Footer />
      </div>
      <CartDrawer />
      {!isAdminRoute && <WhatsAppButton floating />}
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <StudioProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </StudioProvider>
  );
}
