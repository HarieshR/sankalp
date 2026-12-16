import React from 'react';
import { Flame, Calendar, Users, Compass, ShieldCheck, Globe, Download } from 'lucide-react';
import { BrandMark } from './BrandMark';

export default function Navbar({
  activeView,
  onNavigate,
  lang,
  onToggleLang,
  copy,
  bookingCount,
  onTriggerExpress,
  showInstallAction,
  onInstallApp,
}) {
  const navItems = [
    { id: 'discover', label: copy.navDiscover, icon: Compass },
    { id: 'marketplace', label: copy.navVadhyars, icon: Flame },
    { id: 'panchangam', label: copy.navPanchangam, icon: Calendar },
    { id: 'partners', label: copy.navPartner, icon: Users },
    { id: 'vault', label: copy.navVault, icon: ShieldCheck, badge: bookingCount > 0 ? bookingCount : null },
  ];

  return (
    <header className="no-print sticky top-0 z-40 apple-glass border-b border-black/[0.06] pt-[env(safe-area-inset-top)]">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="flex items-center gap-2 sm:gap-2.5 text-left group focus:outline-none min-w-0 cursor-pointer"
        >
          <BrandMark size={32} className="shrink-0 transition-transform duration-300 group-hover:scale-105 sm:w-[34px] sm:h-[34px]" />
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[16px] sm:text-[17px] font-semibold tracking-tight text-[#1D1D1F]">
                {copy.brand}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-[#9E1B1B] tracking-normal">
                {copy.brandNative}
              </span>
            </div>
            <p className="text-[10.5px] text-[#6E6E73] hidden sm:block tracking-wide uppercase">
              Vaideega Vadhyar Network
            </p>
          </div>
        </button>

        {/* Apple Segmented Control Navigation (Desktop) */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center p-1 rounded-full bg-black/[0.04] border border-black/[0.05]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-white text-[#1D1D1F] shadow-sm'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#9E1B1B]' : 'text-[#86868B]'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-[#9E1B1B] text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {showInstallAction && (
            <button
              type="button"
              onClick={onInstallApp}
              title="Install Sankalp App"
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium border border-[#B8860B]/35 bg-[#FBF4E4]/90 hover:bg-[#FBF4E4] text-[#7A5400] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Install</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleLang}
            title="Switch English / Tamil"
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium border border-black/[0.08] bg-white/80 hover:bg-white text-[#1D1D1F] transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#B8860B]" />
            <span>{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onTriggerExpress}
            className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium bg-[#1D1D1F] hover:bg-[#333336] text-white transition-all shadow-sm cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#FF453A] animate-pulse shrink-0" />
            <span className="hidden sm:inline">{copy.ctaExpress}</span>
            <span className="sm:hidden">Express</span>
          </button>
        </div>
      </div>
    </header>
  );
}
