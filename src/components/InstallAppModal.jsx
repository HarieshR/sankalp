import React from 'react';
import { X, Share, PlusSquare, Download, Smartphone, CheckCircle2 } from 'lucide-react';
import { BrandMark } from './BrandMark';

export function InstallBanner({ onInstall, onDismiss }) {
  return (
    <div className="no-print fixed bottom-[calc(4.6rem+env(safe-area-inset-bottom))] lg:bottom-5 left-3 right-3 sm:left-auto sm:right-6 sm:w-[360px] z-35">
      <div className="bg-white/96 backdrop-blur-xl rounded-2xl border border-[#B8860B]/25 shadow-[0_12px_36px_rgba(29,29,31,0.14)] p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark size={36} className="shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#1D1D1F] truncate">Install Sankalp App</p>
            <p className="text-[11px] text-[#6E6E73] truncate">
              One-tap Panchangam & Express access
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onInstall}
            className="px-3 py-1.5 rounded-full bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors cursor-pointer"
          >
            Install
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss install banner"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#6E6E73] hover:bg-black/[0.06] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function InstallGuideModal({ isIos, hasNativePrompt, onNativeInstall, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Install Sankalp App"
    >
      <div className="w-full sm:max-w-md bg-[#FBF9F5] rounded-t-[28px] sm:rounded-[28px] border border-black/[0.08] shadow-2xl overflow-hidden pb-[env(safe-area-inset-bottom)]">
        <div className="bg-white px-5 py-4 border-b border-black/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark size={32} />
            <div>
              <h3 className="text-base font-semibold text-[#1D1D1F]">Install Sankalp App</h3>
              <p className="text-[11px] text-[#6E6E73]">Works offline • Zero App Store wait</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="w-8 h-8 rounded-full bg-black/[0.05] flex items-center justify-center text-[#1D1D1F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {hasNativePrompt ? (
            <div className="space-y-3">
              <p className="text-sm text-[#6E6E73] leading-relaxed">
                Your browser supports direct installation. Add Sankalp to your home screen or desktop
                for instant standalone access to Vadhyar booking and daily Muhurtham windows.
              </p>
              <button
                type="button"
                onClick={onNativeInstall}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#1D1D1F] text-white text-sm font-medium cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Install Sankalp Now
              </button>
            </div>
          ) : isIos ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9E1B1B]">
                iPhone & iPad (Safari)
              </p>
              <ol className="space-y-3 text-sm text-[#1D1D1F]">
                <li className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-black/[0.06]">
                  <Share className="w-5 h-5 text-[#007AFF] shrink-0 mt-0.5" />
                  <span>
                    Tap the <strong>Share</strong> icon in Safari’s bottom toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-black/[0.06]">
                  <PlusSquare className="w-5 h-5 text-[#1D1D1F] shrink-0 mt-0.5" />
                  <span>
                    Scroll and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9E1B1B]">
                Android Chrome / Desktop Edge & Chrome
              </p>
              <ol className="space-y-2.5 text-sm text-[#1D1D1F]">
                <li className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-black/[0.06]">
                  <Smartphone className="w-5 h-5 text-[#B8860B] shrink-0 mt-0.5" />
                  <span>
                    On mobile Chrome, open the <strong>⋮ menu</strong> and tap{' '}
                    <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-black/[0.06]">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    On desktop Chrome/Edge, click the <strong>Install icon</strong> in the right
                    side of the address bar.
                  </span>
                </li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
