import React from 'react';
import { Flame, Calendar, Users, Compass, ShieldCheck, Globe } from 'lucide-react';
import { BrandMark } from './BrandMark';

export default function Navbar({
  activeView,
  onNavigate,
  lang,
  onToggleLang,
  copy,
  bookingCount,
  onTriggerExpress,
}) {
  const navItems = [
    { id: 'discover', label: copy.navDiscover, icon: Compass },
    { id: 'marketplace', label: copy.navVadhyars, icon: Flame },
    { id: 'panchangam', label: copy.navPanchangam, icon: Calendar },
    { id: 'partners', label: copy.navPartner, icon: Users },
    { id: 'vault', label: copy.navVault, icon: ShieldCheck, badge: bookingCount > 0 ? bookingCount : null },
  ];

  return (
    <header className="no-print sticky top-0 z-40 apple-glass border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="flex items-center gap-2 sm:gap-2.5 text-left group focus:outline-none min-w-0"
        >
          <BrandMark size={34} className="shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[16px] sm:text-[17px] font-semibold tracking-tight text-[#1D1D1F]">
                {copy.brand}
              </span>
              <span className="text-[11px] sm:text-xs font-medium text-[#9E1B1B] tracking-normal truncate">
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
                className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 ${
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
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium bg-[#1D1D1F] hover:bg-[#333336] text-white transition-all shadow-sm cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#FF453A] animate-pulse shrink-0" />
            <span className="hidden sm:inline">{copy.ctaExpress}</span>
            <span className="sm:hidden">Express</span>
          </button>
        </div>
      </div>

      {/* Mobile Pill Bar */}
      <div className="lg:hidden border-t border-black/[0.05] px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#1D1D1F] text-white'
                  : 'bg-white/80 text-[#6E6E73] border border-black/[0.06]'
              }`}
            >
              {item.label}
              {item.badge ? ` (${item.badge})` : ''}
            </button>
          );
        })}
      </div>
    </header>
  );
}
