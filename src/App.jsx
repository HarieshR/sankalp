import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import DemandBento from './components/DemandBento';
import VadhyarMarketplace from './components/VadhyarMarketplace';
import PanchangamExplorer from './components/PanchangamExplorer';
import VadhyarPartnerStudio from './components/VadhyarPartnerStudio';
import KartaVault from './components/KartaVault';
import BookingSheet from './components/BookingSheet';
import { BrandMark } from './components/BrandMark';
import { COPY } from './data/sankalpData';

const DEFAULT_PROFILE = {
  kartaName: 'Sri Hariharan V.',
  gothram: 'Koushika',
  nakshatram: 'Punarvasu',
  sampradayam: 'Smarta',
  sutra: 'Apastamba',
  panchangam: 'Vakkiya',
  address: 'Flat 4B, Kapaleeshwarar Enclave, Mylapore, Chennai 600004',
  jeerandhi: 'No onion/garlic; strictly Vakkiya Sankalpam',
  isNri: false,
  nriLocation: 'San Jose, CA • WhatsApp Updates',
};

export default function App() {
  const [lang, setLang] = useState('en');
  const [activeView, setActiveView] = useState('discover');
  const [marketFilter, setMarketFilter] = useState(null);
  const [bookingContext, setBookingContext] = useState(null);

  const [kartaProfile, setKartaProfile] = useState(() => {
    try {
      const raw = localStorage.getItem('sankalp_karta_profile');
      return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [bookings, setBookings] = useState(() => {
    try {
      const raw = localStorage.getItem('sankalp_bookings');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sankalp_karta_profile', JSON.stringify(kartaProfile));
    } catch {
      // ignore storage quota failures
    }
  }, [kartaProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('sankalp_bookings', JSON.stringify(bookings));
    } catch {
      // ignore storage quota failures
    }
  }, [bookings]);

  const copy = COPY[lang] || COPY.en;

  const navigateWithFilter = (filterObj) => {
    setMarketFilter(filterObj || {});
    setActiveView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    setBookingContext(null);
    setActiveView('vault');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdvanceStage = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, stageIndex: Math.min(4, (b.stageIndex || 0) + 1) } : b
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1D1D1F]">
      <Navbar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ta' : 'en'))}
        copy={copy}
        bookingCount={bookings.length}
        onTriggerExpress={() => navigateWithFilter({ mode: 'express', karmaId: 'apara-karma' })}
      />

      <main className="flex-1 min-w-0 w-full">
        {activeView === 'discover' && (
          <>
            <HeroSection
              copy={copy}
              onQuickSearch={navigateWithFilter}
              onOpenPanchangam={() => {
                setActiveView('panchangam');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <DemandBento
              onExploreMarketplace={navigateWithFilter}
              onOpenPartners={() => {
                setActiveView('partners');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}

        {activeView === 'marketplace' && (
          <VadhyarMarketplace
            initialFilter={marketFilter}
            onSelectVadhyar={(vadhyar, karma, isExpressDefault) =>
              setBookingContext({ vadhyar, karma, isExpressDefault })
            }
          />
        )}

        {activeView === 'panchangam' && (
          <PanchangamExplorer
            onBookMuhurtham={() => navigateWithFilter({ mode: 'scheduled' })}
          />
        )}

        {activeView === 'partners' && <VadhyarPartnerStudio />}

        {activeView === 'vault' && (
          <KartaVault
            kartaProfile={kartaProfile}
            onSaveProfile={setKartaProfile}
            bookings={bookings}
            onAdvanceBookingStage={handleAdvanceStage}
            onBrowseMarketplace={() => navigateWithFilter({ mode: 'all' })}
          />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="no-print border-t border-black/[0.06] bg-white/70 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <BrandMark size={34} />
            <div>
              <p className="text-sm font-semibold text-[#1D1D1F]">
                Sankalp • सङ्कल्पम् • சங்கல்பம்
              </p>
              <p className="text-xs text-[#6E6E73]">
                {copy.tagline} Standalone Vadhyar Marketplace • Digital Agrahara Ecosystem
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#6E6E73]">
            <span>GST-Exempt Direct UPI Dakshina</span>
            <span>DPDP 2023 Consent Architecture</span>
            <span>Patashala Verified Bruhaspathis</span>
          </div>
        </div>
      </footer>

      {bookingContext && (
        <BookingSheet
          vadhyar={bookingContext.vadhyar}
          initialKarma={bookingContext.karma}
          isExpressDefault={bookingContext.isExpressDefault}
          kartaProfile={kartaProfile}
          onClose={() => setBookingContext(null)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}
    </div>
  );
}
