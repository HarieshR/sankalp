import React from 'react';
import { Compass, Flame, Calendar, Users, ShieldCheck } from 'lucide-react';

export default function MobileTabBar({ activeView, onNavigate, copy, bookingCount }) {
  const tabs = [
    { id: 'discover', label: copy.navDiscover, short: 'Home', icon: Compass },
    { id: 'marketplace', label: copy.navVadhyars, short: 'Vadhyars', icon: Flame },
    { id: 'panchangam', label: copy.navPanchangam, short: 'Muhurtham', icon: Calendar },
    { id: 'partners', label: copy.navPartner, short: 'Bruhaspathi', icon: Users },
    { id: 'vault', label: copy.navVault, short: 'Vault', icon: ShieldCheck, badge: bookingCount },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FBF9F5]/94 backdrop-blur-xl border-t border-black/[0.08] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                active ? 'text-[#9E1B1B]' : 'text-[#6E6E73]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#9E1B1B] text-white text-[10px] font-semibold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10.5px] font-medium tracking-tight leading-none truncate max-w-full px-1">
                {tab.short}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
