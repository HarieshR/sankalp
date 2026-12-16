import React, { useState } from 'react';
import { ArrowRight, Clock, ShieldCheck, Sparkles, MapPin } from 'lucide-react';
import { SAMPRADAYAMS, KARMA_CATALOG, CITIES } from '../data/sankalpData';

export default function HeroSection({ copy, onQuickSearch, onOpenPanchangam }) {
  const [mode, setMode] = useState('scheduled');
  const [sampradayam, setSampradayam] = useState('Smarta');
  const [karmaId, setKarmaId] = useState('grihapravesam');
  const [cityId, setCityId] = useState('chennai');

  const handleSubmit = (e) => {
    e.preventDefault();
    onQuickSearch({ mode, sampradayam, karmaId, cityId });
  };

  return (
    <section className="relative overflow-hidden pt-7 pb-12 sm:pt-20 sm:pb-24">
      {/* Soft warm radial aura reminiscent of Apple product lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[140%] max-w-[900px] h-[460px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(closest-side, rgba(212, 155, 39, 0.16), rgba(158, 27, 27, 0.06), transparent)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Eyebrow Motto */}
        <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#B8860B]/25 shadow-xs mb-4 sm:mb-6">
          <Sparkles className="w-3.5 h-3.5 text-[#B8860B] shrink-0" />
          <span className="text-[11px] sm:text-xs font-medium tracking-wide text-[#5C4924]">
            {copy.motto}
          </span>
        </div>

        {/* Hero Headline */}
        <h1 className="max-w-4xl mx-auto text-[30px] sm:text-5xl lg:text-[62px] font-semibold tracking-[-0.03em] leading-[1.12] sm:leading-[1.08] text-[#1D1D1F]">
          {copy.heroTitle}
        </h1>

        <p className="mt-3.5 sm:mt-5 max-w-2xl mx-auto text-[14.5px] sm:text-lg text-[#6E6E73] leading-relaxed">
          {copy.heroSub}
        </p>

        {/* Quick-Match Capsule (Apple-clean floating search card) */}
        <form
          onSubmit={handleSubmit}
          className="mt-6 sm:mt-10 max-w-4xl mx-auto apple-card rounded-3xl p-4 sm:p-5 text-left"
        >
          {/* Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 mb-3.5 border-b border-black/[0.06]">
            <div className="flex flex-wrap sm:inline-flex w-full sm:w-auto p-1 rounded-2xl sm:rounded-full bg-[#F5F2EB] border border-black/[0.05] gap-1">
              <button
                type="button"
                onClick={() => {
                  setMode('scheduled');
                  if (karmaId === 'apara-karma') setKarmaId('grihapravesam');
                }}
                className={`flex-1 sm:flex-initial min-h-[38px] sm:min-h-0 px-3 sm:px-4 py-1.5 rounded-xl sm:rounded-full text-xs sm:text-[13px] font-medium transition-all cursor-pointer ${
                  mode === 'scheduled'
                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <span className="sm:hidden">Scheduled Muhurtham</span>
                <span className="hidden sm:inline">Scheduled Muhurtham (85–90%)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('express');
                  setKarmaId('apara-karma');
                }}
                className={`flex-1 sm:flex-initial min-h-[38px] sm:min-h-0 flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl sm:rounded-full text-xs sm:text-[13px] font-medium transition-all cursor-pointer ${
                  mode === 'express'
                    ? 'bg-[#9E1B1B] text-white shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Urgent Express</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenPanchangam}
              className="text-xs font-medium text-[#9E1B1B] hover:underline underline-offset-4 cursor-pointer"
            >
              Check Today’s Rahu Kalam & Sangava Kala →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="block min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                Sampradayam
              </span>
              <select
                value={sampradayam}
                onChange={(e) => setSampradayam(e.target.value)}
                className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#B8860B]/30"
              >
                {SAMPRADAYAMS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                Karma / Ceremony
              </span>
              <select
                value={karmaId}
                onChange={(e) => setKarmaId(e.target.value)}
                className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#B8860B]/30"
              >
                {KARMA_CATALOG.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                City / Region
              </span>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] pl-9 pr-3.5 py-2.5 text-base sm:text-sm font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#B8860B]/30"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.zones[0]}…)
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl bg-[#1D1D1F] hover:bg-[#323236] active:scale-[0.99] text-white px-5 py-2.5 text-sm font-medium transition-all shadow-sm cursor-pointer"
              >
                <span>{copy.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>

        {/* Quiet Trust Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-[#6E6E73]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#B8860B]" />
            Patashala-Vetted Bruhaspathis
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B8860B]" />
            Exact Veda, Sakha & Sutra Matching
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9E1B1B]" />
            100% Direct UPI Dakshina (GST-Exempt)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1B2A4A]" />
            NRI Parent-Care Live Milestones
          </span>
        </div>
      </div>
    </section>
  );
}
