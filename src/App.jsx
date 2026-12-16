import React, { useState, useEffect, Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import MobileTabBar from './components/MobileTabBar';
import HeroSection from './components/HeroSection';
import DemandBento from './components/DemandBento';
import VadhyarMarketplace from './components/VadhyarMarketplace';
import PanchangamExplorer from './components/PanchangamExplorer';
import KartaVault from './components/KartaVault';
import BookingSheet from './components/BookingSheet';
import { InstallBanner, InstallGuideModal } from './components/InstallAppModal';
import { BrandMark } from './components/BrandMark';
import { COPY } from './data/sankalpData';
import { UI_TEXT } from './data/i18n';
import { usePwaInstall } from './hooks/usePwaInstall';
import {
  submitPublicBooking,
  getBookingStageMap,
  advancePublicBookingStage,
} from './lib/sankalpBackend';

const OpsPortal = lazy(() => import('./ops/OpsPortal'));

const DEFAULT_PROFILE = {
  kartaName: '',
  kartaPhone: '',
  gothram: '',
  nakshatram: '',
  sampradayam: 'Smarta',
  sutra: 'Apastamba',
  panchangam: 'Vakkiya',
  address: '',
  jeerandhi: '',
  isNri: false,
  nriLocation: '',
};

const VALID_VIEWS = ['discover', 'marketplace', 'panchangam', 'vault'];

function checkIsOpsRoute() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/ops') ||
    window.location.hash.startsWith('#/ops')
  );
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('sankalp_lang');
      return saved === 'en' || saved === 'ta' ? saved : 'ta';
    } catch {
      return 'ta';
    }
  });

  const [isOpsRoute, setIsOpsRoute] = useState(checkIsOpsRoute);

  const [activeView, setActiveView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    return VALID_VIEWS.includes(v) ? v : 'discover';
  });

  const [marketFilter, setMarketFilter] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    return mode === 'express' ? { mode: 'express', karmaGroup: 'apara', karmaId: 'apara-karma' } : null;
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
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('sankalp_lang', lang);
    } catch {
      // ignore storage failures
    }
  }, [lang]);

  useEffect(() => {
    const syncRoute = () => setIsOpsRoute(checkIsOpsRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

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
      const raw = localStorage.getItem('sankalp_karta_profile_v2');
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
      localStorage.setItem('sankalp_karta_profile_v2', JSON.stringify(kartaProfile));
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

  // Keep public My Bookings synced if Ops Portal advanced ceremony milestones
  const syncedBookings = React.useMemo(() => {
    const stageMap = getBookingStageMap();
    return bookings.map((b) =>
      stageMap[b.id] !== undefined && stageMap[b.id] !== b.stageIndex
        ? { ...b, stageIndex: stageMap[b.id] }
        : b
    );
  }, [bookings, activeView]);

  const copy = COPY[lang] || COPY.ta;
  const t = UI_TEXT[lang] || UI_TEXT.ta;

  const toggleLang = () => setLang((prev) => (prev === 'ta' ? 'en' : 'ta'));

  if (isOpsRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#FBF9F5] flex items-center justify-center text-sm text-[#6E6E73]">
            Loading Sankalp Console...
          </div>
        }
      >
        <OpsPortal
          lang={lang}
          onToggleLang={toggleLang}
          onExitToPublic={() => {
            window.history.pushState({}, '', '/');
            setIsOpsRoute(false);
          }}
        />
      </Suspense>
    );
  }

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
    submitPublicBooking(newBooking);
    setBookings((prev) => [newBooking, ...prev]);
    setBookingContext(null);
    setActiveView('vault');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdvanceStage = (bookingId) => {
    advancePublicBookingStage(bookingId);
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
        onToggleLang={toggleLang}
        copy={copy}
        bookingCount={syncedBookings.length}
        onTriggerExpress={() =>
          navigateWithFilter({ mode: 'express', karmaGroup: 'apara', karmaId: 'apara-karma' })
        }
        showInstallAction={!pwa.isInstalled}
        onInstallApp={pwa.triggerInstall}
      />

      <main className="flex-1 min-w-0 w-full">
        {activeView === 'discover' && (
          <>
            <HeroSection
              lang={lang}
              copy={copy}
              t={t}
              onQuickSearch={navigateWithFilter}
              onOpenPanchangam={() => navigateTo('panchangam')}
            />
            <DemandBento lang={lang} t={t} onExploreMarketplace={navigateWithFilter} />
          </>
        )}

        {activeView === 'marketplace' && (
          <VadhyarMarketplace
            lang={lang}
            t={t}
            initialFilter={marketFilter}
            onSelectVadhyar={(vadhyar, karma, isExpressDefault) =>
              setBookingContext({
                vadhyar,
                karma,
                isExpressDefault,
                initialDate: marketFilter?.preferredDate || null,
              })
            }
          />
        )}

        {activeView === 'panchangam' && (
          <PanchangamExplorer
            lang={lang}
            t={t}
            onBookMuhurtham={(opts) =>
              navigateWithFilter({
                mode: 'scheduled',
                ...(opts || {}),
              })
            }
          />
        )}

        {activeView === 'vault' && (
          <KartaVault
            lang={lang}
            t={t}
            kartaProfile={kartaProfile}
            onSaveProfile={setKartaProfile}
            bookings={syncedBookings}
            onAdvanceBookingStage={handleAdvanceStage}
            onBrowseMarketplace={() => navigateWithFilter({ mode: 'all' })}
          />
        )}
      </main>

      {/* Clean Footer (Zero Ops/Admin Links Exposed Publicly) */}
      <footer className="no-print border-t border-black/[0.06] bg-white/70 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <BrandMark size={34} className="shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#1D1D1F]">
                Sankalp • सङ्कल्पम् • சங்கல்பம்
              </p>
              <p className="text-xs text-[#6E6E73]">{copy.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6E6E73]">
            <span>{t.footerLeft1}</span>
            <span>{t.footerLeft2}</span>
            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={pwa.triggerInstall}
                className="font-semibold text-[#9E1B1B] hover:underline cursor-pointer"
              >
                {t.footerInstall}
              </button>
            )}
          </div>
        </div>
      </footer>

      <MobileTabBar
        activeView={activeView}
        onNavigate={navigateTo}
        copy={copy}
        bookingCount={syncedBookings.length}
      />

      {!pwa.isInstalled && !bannerDismissed && scrolledEnough && !bookingContext && !pwa.showGuide && (
        <InstallBanner t={t} onInstall={pwa.triggerInstall} onDismiss={dismissBanner} />
      )}

      {pwa.showGuide && (
        <InstallGuideModal
          t={t}
          isIos={pwa.isIos}
          hasNativePrompt={pwa.hasNativePrompt}
          onNativeInstall={pwa.triggerInstall}
          onClose={() => pwa.setShowGuide(false)}
        />
      )}

      {bookingContext && (
        <BookingSheet
          lang={lang}
          t={t}
          vadhyar={bookingContext.vadhyar}
          initialKarma={bookingContext.karma}
          initialDate={bookingContext.initialDate}
          isExpressDefault={bookingContext.isExpressDefault}
          kartaProfile={kartaProfile}
          onClose={() => setBookingContext(null)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}
    </div>
  );
}
