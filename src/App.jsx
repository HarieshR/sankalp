import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MobileTabBar from './components/MobileTabBar';
import HeroSection from './components/HeroSection';
import DemandBento from './components/DemandBento';
import VadhyarMarketplace from './components/VadhyarMarketplace';
import PanchangamExplorer from './components/PanchangamExplorer';
import VadhyarPartnerStudio from './components/VadhyarPartnerStudio';
import KartaVault from './components/KartaVault';
import BookingSheet from './components/BookingSheet';
import { InstallBanner, InstallGuideModal } from './components/InstallAppModal';
import { BrandMark } from './components/BrandMark';
import { COPY } from './data/sankalpData';
import { usePwaInstall } from './hooks/usePwaInstall';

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

const VALID_VIEWS = ['discover', 'marketplace', 'panchangam', 'partners', 'vault'];

export default function App() {
  const [lang, setLang] = useState('en');

  const [activeView, setActiveView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    return VALID_VIEWS.includes(v) ? v : 'discover';
  });

  const [marketFilter, setMarketFilter] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    return mode === 'express' ? { mode: 'express', karmaId: 'apara-karma' } : null;
  });

  const [bookingContext, setBookingContext] = useState(null);
  const [scrolledEnough, setScrolledEnough] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('sankalp_install_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 140) setScrolledEnough(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const pwa = usePwaInstall();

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

  const navigateTo = (view) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  const dismissBanner = () => {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem('sankalp_install_banner_dismissed', '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1D1D1F] pb-20 lg:pb-0">
      <Navbar
        activeView={activeView}
        onNavigate={navigateTo}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ta' : 'en'))}
        copy={copy}
        bookingCount={bookings.length}
        onTriggerExpress={() => navigateWithFilter({ mode: 'express', karmaId: 'apara-karma' })}
        showInstallAction={!pwa.isInstalled}
        onInstallApp={pwa.triggerInstall}
      />

      <main className="flex-1 min-w-0 w-full">
        {activeView === 'discover' && (
          <>
            <HeroSection
              copy={copy}
              onQuickSearch={navigateWithFilter}
              onOpenPanchangam={() => navigateTo('panchangam')}
            />
            <DemandBento
              onExploreMarketplace={navigateWithFilter}
              onOpenPartners={() => navigateTo('partners')}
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
      <footer className="no-print border-t border-black/[0.06] bg-white/70 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <BrandMark size={34} className="shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#1D1D1F]">
                Sankalp • सङ्कल्पम् • சங்கல்பம்
              </p>
              <p className="text-xs text-[#6E6E73]">
                {copy.tagline} Standalone Vadhyar Marketplace • Digital Agrahara Ecosystem
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6E6E73]">
            <span>GST-Exempt Direct UPI Dakshina</span>
            <span>DPDP 2023 Consent Architecture</span>
            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={pwa.triggerInstall}
                className="font-semibold text-[#9E1B1B] hover:underline cursor-pointer"
              >
                Install App via Browser →
              </button>
            )}
          </div>
        </div>
      </footer>

      <MobileTabBar
        activeView={activeView}
        onNavigate={navigateTo}
        copy={copy}
        bookingCount={bookings.length}
      />

      {!pwa.isInstalled && !bannerDismissed && scrolledEnough && !bookingContext && !pwa.showGuide && (
        <InstallBanner onInstall={pwa.triggerInstall} onDismiss={dismissBanner} />
      )}

      {pwa.showGuide && (
        <InstallGuideModal
          isIos={pwa.isIos}
          hasNativePrompt={pwa.hasNativePrompt}
          onNativeInstall={pwa.triggerInstall}
          onClose={() => pwa.setShowGuide(false)}
        />
      )}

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
