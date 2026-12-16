import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, ShieldCheck, Sparkles, MapPin, Sun } from 'lucide-react';
import { SAMPRADAYAMS, KARMA_CATALOG, CITIES } from '../data/sankalpData';
import { getDailyPanchangam } from '../utils/panchangam';

export default function HeroSection({ lang, copy, t, onQuickSearch, onOpenPanchangam, onAutoMatch }) {
  const [mode, setMode] = useState('scheduled');
  const [sampradayam, setSampradayam] = useState('Smarta');
  const [karmaId, setKarmaId] = useState('grihapravesam');
  const [cityId, setCityId] = useState('chennai');

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const selectedCityObj = useMemo(() => CITIES.find((c) => c.id === cityId) || CITIES[0], [cityId]);
  const todayPan = useMemo(() => getDailyPanchangam(todayStr, selectedCityObj, 'Vakkiya'), [todayStr, selectedCityObj]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onQuickSearch({ mode, sampradayam, karmaId, cityId });
  };

  return (
    <section className="relative overflow-hidden pt-7 pb-12 sm:pt-20 sm:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[140%] max-w-[900px] h-[460px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(closest-side, rgba(212, 155, 39, 0.16), rgba(158, 27, 27, 0.06), transparent)',
        }}
      />

      {/* Subtle Traditional Kolam Radial Motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-[520px] sm:w-[680px] opacity-[0.045] text-[#B8860B]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <circle cx="200" cy="200" r="180" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="142" />
        <circle cx="200" cy="200" r="102" strokeDasharray="3 5" />
        <rect x="98" y="98" width="204" height="204" rx="18" />
        <rect x="98" y="98" width="204" height="204" rx="18" transform="rotate(45 200 200)" />
        <circle cx="200" cy="200" r="44" />
      </svg>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#B8860B]/25 shadow-xs mb-4 sm:mb-6">
          <Sparkles className="w-3.5 h-3.5 text-[#B8860B] shrink-0" />
          <span className="text-[11px] sm:text-xs font-medium tracking-wide text-[#5C4924]">
            {copy.motto}
          </span>
        </div>

        <h1 className="max-w-4xl mx-auto text-[28px] sm:text-5xl lg:text-[58px] font-semibold tracking-[-0.025em] leading-[1.18] sm:leading-[1.12] text-[#1D1D1F]">
          {copy.heroTitle}
        </h1>

        <p className="mt-3.5 sm:mt-5 max-w-2xl mx-auto text-[14.5px] sm:text-lg text-[#6E6E73] leading-relaxed">
          {copy.heroSub}
        </p>

        {/* Live Daily Tamil Panchangam Pulse */}
        <div className="mt-4 sm:mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => onOpenPanchangam(cityId)}
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 rounded-2xl sm:rounded-full bg-white/95 border border-[#B8860B]/25 shadow-xs hover:border-[#9E1B1B]/35 transition-colors text-xs text-[#1D1D1F] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 font-semibold text-[#9E1B1B]">
              <Sun className="w-3.5 h-3.5 text-[#B8860B]" />
              {t.todayAlmanacPrefix}{' '}
              {lang === 'ta'
                ? `${todayPan.tamilCalendar.monthTa} ${todayPan.tamilCalendar.day}`
                : `${todayPan.tamilCalendar.monthEn} ${todayPan.tamilCalendar.day}`}
            </span>
            <span className="text-black/20">•</span>
            <span className="font-medium">
              {lang === 'ta' ? todayPan.lunar.tithiNameTa : todayPan.lunar.tithiName}
            </span>
            <span className="text-black/20">•</span>
            <span className="text-[#5C4924]">
              {lang === 'ta' ? todayPan.lunar.nakshatraTa : todayPan.lunar.nakshatra}
            </span>
            <span className="hidden sm:inline text-black/20">|</span>
            <span className="text-emerald-800 font-medium">
              {t.sangavaShort} {todayPan.sangavaKala.label}
            </span>
            <span className="text-[#9E1B1B] font-medium">
              {t.rahuShort} {todayPan.rahu.label}
            </span>
          </button>
        </div>

        {/* Quick-Match Capsule */}
        <form
          onSubmit={handleSubmit}
          className="mt-6 sm:mt-10 max-w-4xl mx-auto apple-card rounded-3xl p-4 sm:p-5 text-left"
        >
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
                {t.scheduledMode}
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
                <span>{copy.ctaExpress}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenPanchangam}
              className="text-xs font-medium text-[#9E1B1B] hover:underline underline-offset-4 cursor-pointer"
            >
              {t.checkPanchangam}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="block min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                {t.labelSampradayam}
              </span>
              <select
                value={sampradayam}
                onChange={(e) => setSampradayam(e.target.value)}
                className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#B8860B]/30"
              >
                {SAMPRADAYAMS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'ta' ? s.tamil : s.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                {t.labelKarma}
              </span>
              <select
                value={karmaId}
                onChange={(e) => setKarmaId(e.target.value)}
                className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#B8860B]/30"
              >
                {KARMA_CATALOG.map((k) => (
                  <option key={k.id} value={k.id}>
                    {lang === 'ta' ? k.tamil : k.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1.5">
                {t.labelCity}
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
                      {lang === 'ta' ? `${c.tamil} (${c.zonesTa[0]}…)` : `${c.name} (${c.zones[0]}…)`}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <div className="flex items-end">
              <button
                type="submit"
                className={`w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl active:scale-[0.99] text-white px-5 py-2.5 text-sm font-medium transition-all shadow-sm cursor-pointer ${
                  mode === 'express' ? 'kumkum-btn' : 'bg-[#1D1D1F] hover:bg-[#323236]'
                }`}
              >
                <span>{copy.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>

          {onAutoMatch && (
            <div className="mt-3.5 pt-3 border-t border-black/[0.05] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onAutoMatch({ mode, sampradayam, karmaId, cityId })}
                className="text-xs font-medium text-[#9E1B1B] hover:underline underline-offset-4 cursor-pointer"
              >
                {t.autoMatchHeroBtn}
              </button>
              <span className="text-[11px] text-[#6E6E73]">
                {lang === 'ta' ? selectedCityObj.tamil : selectedCityObj.name} •{' '}
                {lang === 'ta' ? todayPan.weekdayTa : todayPan.weekday}
              </span>
            </div>
          )}
        </form>

        {/* Quiet Trust Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-[#6E6E73]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#B8860B]" />
            {t.trust1}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B8860B]" />
            {t.trust2}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9E1B1B]" />
            {t.trust3}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1B2A4A]" />
            {t.trust4}
          </span>
        </div>
      </div>
    </section>
  );
}
