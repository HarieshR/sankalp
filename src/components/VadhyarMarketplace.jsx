import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  Award,
  MapPin,
  Clock,
  Users,
  BookOpen,
  Globe2,
  SlidersHorizontal,
  Sparkles,
  HeartHandshake,
  ChevronDown,
  ChevronUp,
  PackageCheck,
  Home,
  X,
} from 'lucide-react';
import { VADHYARS, SAMPRADAYAMS, SUTRAS, CITIES, KARMA_CATALOG } from '../data/sankalpData';
import { getPublicApprovedPractitioners } from '../lib/sankalpBackend';

export default function VadhyarMarketplace({ lang, t, initialFilter, onSelectVadhyar }) {
  const [karmaGroup, setKarmaGroup] = useState(initialFilter?.karmaGroup || 'all');
  const [mode, setMode] = useState(initialFilter?.mode || 'all');
  const [sampradayam, setSampradayam] = useState(initialFilter?.sampradayam || 'all');
  const [sutra, setSutra] = useState(initialFilter?.sutra || 'all');
  const [panchangam, setPanchangam] = useState(initialFilter?.panchangam || 'all');
  const [cityId, setCityId] = useState(initialFilter?.cityId || 'all');
  const [nriOnly, setNriOnly] = useState(Boolean(initialFilter?.nriOnly));
  const [karmaId, setKarmaId] = useState(initialFilter?.karmaId || 'grihapravesam');
  const [search, setSearch] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [aparaGuideOpen, setAparaGuideOpen] = useState(initialFilter?.mode === 'express');
  const [prepModalOpen, setPrepModalOpen] = useState(false);

  useEffect(() => {
    if (!initialFilter) return;
    if (initialFilter.karmaGroup !== undefined) setKarmaGroup(initialFilter.karmaGroup);
    if (initialFilter.mode !== undefined) {
      setMode(initialFilter.mode);
      if (initialFilter.mode === 'express') setAparaGuideOpen(true);
    }
    if (initialFilter.sampradayam !== undefined) setSampradayam(initialFilter.sampradayam);
    if (initialFilter.sutra !== undefined) setSutra(initialFilter.sutra);
    if (initialFilter.panchangam !== undefined) setPanchangam(initialFilter.panchangam);
    if (initialFilter.cityId !== undefined) setCityId(initialFilter.cityId);
    if (initialFilter.nriOnly !== undefined) setNriOnly(Boolean(initialFilter.nriOnly));
    if (initialFilter.karmaId !== undefined) {
      setKarmaId(initialFilter.karmaId);
      const found = KARMA_CATALOG.find((k) => k.id === initialFilter.karmaId);
      if (found) setKarmaGroup(found.group);
    }
  }, [initialFilter]);

  const allPublicVadhyars = useMemo(() => {
    const approvedFromOps = getPublicApprovedPractitioners();
    const existingIds = new Set(VADHYARS.map((v) => v.id));
    const merged = [...approvedFromOps.filter((v) => !existingIds.has(v.id)), ...VADHYARS];
    return merged;
  }, []);

  const visibleKarmaOptions = useMemo(() => {
    if (karmaGroup === 'all') return KARMA_CATALOG;
    return KARMA_CATALOG.filter((k) => k.group === karmaGroup);
  }, [karmaGroup]);

  const selectedKarma = useMemo(
    () => KARMA_CATALOG.find((k) => k.id === karmaId) || visibleKarmaOptions[0] || KARMA_CATALOG[0],
    [karmaId, visibleKarmaOptions]
  );

  const handleGroupChange = (group) => {
    setKarmaGroup(group);
    if (group === 'apara') {
      setKarmaId('apara-karma');
      setAparaGuideOpen(true);
    } else if (group === 'pitru') {
      setKarmaId('amavasya-tharpanam');
      if (mode === 'express') setMode('all');
    } else if (group === 'shubha') {
      setKarmaId('grihapravesam');
      if (mode === 'express') setMode('all');
    }
  };

  const filtered = useMemo(() => {
    return allPublicVadhyars.filter((v) => {
      if (mode === 'express' && !v.expressReady) return false;
      if (karmaGroup === 'apara' && !v.aparaReady && !v.expressReady) return false;
      if (sampradayam !== 'all' && v.sampradayam !== sampradayam) return false;
      if (sutra !== 'all' && v.sutra !== sutra) return false;
      if (panchangam !== 'all' && !v.panchangam.includes(panchangam)) return false;
      if (cityId !== 'all' && v.cityId !== cityId) return false;
      if (nriOnly && !v.nriFriendly) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${v.name} ${v.nameTa} ${v.patashala} ${v.patashalaTa} ${v.zones.join(' ')} ${v.zonesTa.join(' ')} ${v.veda} ${v.sutra} ${v.specialties.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPublicVadhyars, karmaGroup, mode, sampradayam, sutra, panchangam, cityId, nriOnly, search]);

  const resetFilters = () => {
    setKarmaGroup('all');
    setMode('all');
    setSampradayam('all');
    setSutra('all');
    setPanchangam('all');
    setCityId('all');
    setNriOnly(false);
    setSearch('');
  };

  const getSampradayamLabel = (id) => {
    const obj = SAMPRADAYAMS.find((s) => s.id === id);
    return obj ? (lang === 'ta' ? obj.tamil : obj.label) : id;
  };

  const getSutraObj = (id) => SUTRAS.find((su) => su.id === id);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header & Karma Context Selector (Zero Prices Shown) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
            {t.mktEyebrow}
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
            {t.mktTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#6E6E73]">{t.mktSub}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
          <div className="apple-card rounded-2xl px-4 py-2.5 flex items-center gap-3 w-full md:w-auto min-w-0">
            <Sparkles className="w-4 h-4 text-[#B8860B] shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                {t.selectedKarmaLabel}
              </span>
              <select
                value={selectedKarma.id}
                onChange={(e) => {
                  setKarmaId(e.target.value);
                  if (e.target.value === 'apara-karma') {
                    setMode('express');
                    setKarmaGroup('apara');
                    setAparaGuideOpen(true);
                  } else if (e.target.value === 'apara-13-days') {
                    setKarmaGroup('apara');
                  }
                }}
                className="w-full max-w-full truncate text-base sm:text-sm font-medium text-[#1D1D1F] bg-transparent focus:outline-none cursor-pointer"
              >
                {visibleKarmaOptions.map((k) => (
                  <option key={k.id} value={k.id}>
                    {lang === 'ta' ? `${k.tamil} (${k.durationTa})` : `${k.title} (${k.duration})`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPrepModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white border border-[#B8860B]/30 hover:border-[#9E1B1B]/45 text-xs font-medium text-[#7A5400] shadow-xs cursor-pointer shrink-0"
          >
            <PackageCheck className="w-4 h-4 text-[#B8860B]" />
            <span>{t.viewPrepGuideBtn}</span>
          </button>
        </div>
      </div>

      {/* Category Pills: Shubha / Pitru / Apara */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: t.karmaGroupAll },
          { id: 'shubha', label: t.karmaGroupShubha },
          { id: 'pitru', label: t.karmaGroupPitru },
          { id: 'apara', label: t.karmaGroupApara },
        ].map((grp) => (
          <button
            key={grp.id}
            type="button"
            onClick={() => handleGroupChange(grp.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
              karmaGroup === grp.id
                ? grp.id === 'apara'
                  ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                  : 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:border-[#B8860B]/40'
            }`}
          >
            {grp.label}
          </button>
        ))}
      </div>

      {/* Express Apara Banner + Calm Preparedness Guide */}
      {(mode === 'express' || karmaGroup === 'apara') && (
        <div className="rounded-3xl bg-[#1B2A4A] text-white p-5 sm:p-6 space-y-4 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <span className="w-2 h-2 rounded-full bg-[#FF453A] animate-pulse" />
                {t.expressBannerTag}
              </div>
              <p className="text-sm sm:text-[15px] text-white/90 max-w-2xl">
                {t.expressBannerDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAparaGuideOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium text-white cursor-pointer"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                {t.aparaGuideTitle}
                {aparaGuideOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {mode === 'express' && (
                <button
                  type="button"
                  onClick={() => setMode('all')}
                  className="px-4 py-2 rounded-full bg-white text-[#1B2A4A] text-xs font-semibold cursor-pointer"
                >
                  {t.showAllSlots}
                </button>
              )}
            </div>
          </div>

          {aparaGuideOpen && (
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2 text-xs sm:text-[13px] text-white/90">
              {t.aparaGuidePoints.map((pt, idx) => (
                <p key={pt} className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-white/15 text-amber-200 font-semibold flex items-center justify-center shrink-0 text-[11px]">
                    {idx + 1}
                  </span>
                  <span>{pt}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Filter Bar */}
      <div className="apple-card rounded-3xl p-4 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex w-full sm:w-auto p-1 rounded-2xl sm:rounded-full bg-[#F5F2EB] border border-black/[0.05] gap-1">
            {[
              { id: 'all', label: t.filterAll },
              { id: 'scheduled', label: t.filterScheduled },
              { id: 'express', label: t.filterExpress },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`flex-1 sm:flex-initial px-3 sm:px-3.5 py-1.5 rounded-xl sm:rounded-full text-xs font-medium transition-all cursor-pointer ${
                  mode === m.id
                    ? m.id === 'express'
                      ? 'bg-[#9E1B1B] text-white shadow-xs'
                      : 'bg-white text-[#1D1D1F] shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1D1D1F] cursor-pointer">
              <input
                type="checkbox"
                checked={nriOnly}
                onChange={(e) => setNriOnly(e.target.checked)}
                className="rounded accent-[#9E1B1B]"
              />
              <Globe2 className="w-3.5 h-3.5 text-[#B8860B]" />
              <span>{t.nriCare}</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FBF9F5] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {mobileFiltersOpen ? t.hideFiltersBtn : t.filtersBtn}
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-[#9E1B1B] hover:underline cursor-pointer"
              >
                {t.resetBtn}
              </button>
            </div>
          </div>
        </div>

        {nriOnly && (
          <div className="rounded-2xl bg-[#FBF4E4]/75 border border-[#B8860B]/25 px-3.5 py-2 text-xs text-[#5C4924] flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-[#B8860B] shrink-0" />
            <span>{t.nriBridgeBadge}</span>
          </div>
        )}

        <div className={`${mobileFiltersOpen ? 'grid' : 'hidden'} sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3`}>
          <div className="relative lg:col-span-1">
            <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] pl-9 pr-3 py-2 text-base sm:text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#B8860B]/30"
            />
          </div>

          <select
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            className="min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F] focus:outline-none"
          >
            <option value="all">{t.allCities}</option>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'ta' ? c.tamil : c.name}
              </option>
            ))}
          </select>

          <select
            value={sampradayam}
            onChange={(e) => setSampradayam(e.target.value)}
            className="min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F] focus:outline-none"
          >
            {SAMPRADAYAMS.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'ta' ? s.tamil : s.label}
              </option>
            ))}
          </select>

          <select
            value={sutra}
            onChange={(e) => setSutra(e.target.value)}
            className="min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F] focus:outline-none"
          >
            <option value="all">{t.allSutras}</option>
            {SUTRAS.map((su) => (
              <option key={su.id} value={su.id}>
                {lang === 'ta' ? `${su.labelTa} (${su.vedaTa})` : `${su.label} (${su.veda})`}
              </option>
            ))}
          </select>

          <select
            value={panchangam}
            onChange={(e) => setPanchangam(e.target.value)}
            className="min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F] focus:outline-none"
          >
            <option value="all">{t.bothPanchangam}</option>
            <option value="Vakkiya">{t.vakkiyaOpt}</option>
            <option value="Drik">{t.drikOpt}</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6E73]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {t.showingCount(filtered.length)}
        </span>
        <span>
          {t.selectedKarmaLabel}:{' '}
          <strong className="text-[#1D1D1F]">
            {lang === 'ta' ? selectedKarma.tamil : selectedKarma.title}
          </strong>
        </span>
      </div>

      {/* Sankalp Smart Auto-Match Option */}
      <div className="silk-velvet-card rounded-3xl p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E9C46A] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {t.autoAssignCardTitle}
          </p>
          <h3 className="text-base sm:text-lg font-semibold text-white">
            {t.autoAssignBannerTitle}
          </h3>
          <p className="text-xs sm:text-[13px] text-white/80 leading-relaxed">
            {t.autoAssignBannerDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectVadhyar(null, selectedKarma, mode === 'express', cityId !== 'all' ? cityId : undefined)}
          className="kumkum-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-white cursor-pointer shrink-0"
        >
          {t.autoAssignBtn}
        </button>
      </div>

      {/* Vadhyar Cards Grid */}
      {filtered.length === 0 ? (
        <div className="apple-card rounded-3xl p-10 sm:p-12 text-center space-y-4">
          <p className="text-lg font-semibold text-[#1D1D1F]">{t.noMatchTitle}</p>
          <p className="text-sm text-[#6E6E73] max-w-md mx-auto">{t.noMatchSub}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectVadhyar(null, selectedKarma, mode === 'express', cityId !== 'all' ? cityId : undefined)}
              className="kumkum-btn px-5 py-2.5 rounded-full text-white text-sm font-medium cursor-pointer"
            >
              {t.autoAssignBtn}
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-full bg-[#1D1D1F] text-white text-sm font-medium cursor-pointer"
            >
              {t.showAllBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((v) => {
            const cityObj = CITIES.find((c) => c.id === v.cityId);
            const sutraObj = getSutraObj(v.sutra);
            const displayZones = (lang === 'ta' ? v.zonesTa : v.zones).slice(0, 2).join(', ');
            const displayLangs = (lang === 'ta' ? v.languagesTa : v.languages).join(', ');

            return (
              <article
                key={v.id}
                className="apple-card apple-card-hover rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-center justify-between sm:hidden">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FBF4E4] to-[#EFE4C8] border border-[#B8860B]/30 flex items-center justify-center shrink-0">
                        <span className="font-editorial text-base font-bold text-[#7A5400]">
                          {v.initials}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7A5400] bg-[#FBF4E4] border border-[#B8860B]/30 px-2.5 py-1 rounded-full">
                        <Award className="w-3 h-3 text-[#B8860B]" />
                        {t.expBadge(v.experienceYears || 12)}
                      </span>
                    </div>

                    <div className="flex items-start gap-3 min-w-0">
                      <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FBF4E4] to-[#EFE4C8] border border-[#B8860B]/30 items-center justify-center shrink-0">
                        <span className="font-editorial text-lg font-bold text-[#7A5400]">
                          {v.initials}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#1D1D1F]">
                          {lang === 'ta' ? v.nameTa : v.name}
                        </h3>
                        <p className="text-xs font-medium text-[#9E1B1B] mt-0.5">
                          {lang === 'ta' ? v.titleTa : v.title}
                        </p>
                        <p className="text-xs text-[#6E6E73] mt-1 flex items-start gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#B8860B] shrink-0 mt-0.5" />
                          <span>{lang === 'ta' ? v.patashalaTa : v.patashala}</span>
                        </p>
                      </div>
                    </div>

                    <span className="hidden sm:inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#7A5400] bg-[#FBF4E4] border border-[#B8860B]/30 px-2.5 py-1 rounded-full">
                      <Award className="w-3 h-3 text-[#B8860B]" />
                      {t.expBadge(v.experienceYears || 12)}
                    </span>
                  </div>

                  <p className="text-[13.5px] text-[#6E6E73] leading-relaxed">
                    {lang === 'ta' ? v.bioTa : v.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1D1D1F] text-white">
                      {getSampradayamLabel(v.sampradayam)}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FBF9F5] border border-black/[0.08] text-[#1D1D1F]">
                      {lang === 'ta' && sutraObj ? sutraObj.vedaTa : v.veda}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FBF9F5] border border-black/[0.08] text-[#1D1D1F]">
                      {lang === 'ta' && sutraObj ? sutraObj.labelTa : `${v.sutra} Sutra`}
                    </span>
                    {v.aparaReady && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#1B2A4A]/10 text-[#1B2A4A] border border-[#1B2A4A]/20">
                        {t.aparaCapableBadge}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs text-[#6E6E73]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span className="truncate">
                        {lang === 'ta' ? cityObj?.tamil : cityObj?.name}: {displayZones}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span>+{v.sahayaCount} {t.sahayaSuffix}</span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Clock className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span className="truncate">
                        {mode === 'express' && v.expressEta
                          ? `${t.expressEtaPrefix} ${lang === 'ta' ? v.expressEtaTa : v.expressEta}`
                          : lang === 'ta'
                          ? v.nextSlotTa
                          : v.nextSlot}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Globe2 className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span className="truncate">{displayLangs}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action (Zero Prices Displayed) */}
                <div className="pt-4 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-[10.5px] uppercase tracking-wider text-[#6E6E73]">
                      {t.directDakshinaLabel}
                    </span>
                    <p className="text-xs font-medium text-[#1D1D1F] mt-0.5">
                      {t.directDakshinaNote}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectVadhyar(v, selectedKarma, mode === 'express')}
                    className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-xs shrink-0 ${
                      mode === 'express' && v.expressReady
                        ? 'bg-[#9E1B1B] hover:bg-[#7F1515] text-white'
                        : 'bg-[#1D1D1F] hover:bg-[#333336] text-white'
                    }`}
                  >
                    {mode === 'express' ? t.dispatchNowBtn : t.bookSankalpBtn}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Household Prep & Samagri Guide Modal */}
      {prepModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/45 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Household Preparation and Samagri Guide"
        >
          <div className="w-full max-w-2xl bg-[#FBF9F5] rounded-t-[28px] sm:rounded-[28px] shadow-2xl border border-black/[0.08] overflow-hidden max-h-[90dvh] flex flex-col">
            <div className="bg-white px-5 sm:px-6 py-4 border-b border-black/[0.06] flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E1B1B]">
                  {lang === 'ta' ? selectedKarma.categoryTa : selectedKarma.category} •{' '}
                  {lang === 'ta' ? selectedKarma.durationTa : selectedKarma.duration}
                </p>
                <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
                  {lang === 'ta' ? selectedKarma.tamil : selectedKarma.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPrepModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/[0.05] hover:bg-black/[0.1] flex items-center justify-center text-[#1D1D1F] cursor-pointer"
                aria-label={t.closeDialog}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm">
              <p className="text-xs sm:text-sm text-[#6E6E73] leading-relaxed">
                {lang === 'ta' ? selectedKarma.summaryTa : selectedKarma.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white border border-black/[0.08] p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-[#9E1B1B] flex items-center gap-1.5">
                    <Home className="w-4 h-4 shrink-0" />
                    <span>{t.homePrepTitle}</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#1D1D1F]">
                    {((lang === 'ta' ? selectedKarma.homePrepTa : selectedKarma.homePrep) || []).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#9E1B1B] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-white border border-black/[0.08] p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-[#7A5400] flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4 text-[#B8860B] shrink-0" />
                    <span>{t.kitItemsTitle}</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#1D1D1F]">
                    {((lang === 'ta' ? selectedKarma.samagriTa : selectedKarma.samagri) || []).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B8860B] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-white px-5 sm:px-6 py-4 border-t border-black/[0.06] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPrepModalOpen(false)}
                className="px-4 py-2 rounded-full border border-black/[0.1] text-xs sm:text-sm font-medium text-[#1D1D1F] cursor-pointer"
              >
                {t.closeDialog}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrepModalOpen(false);
                  onSelectVadhyar(null, selectedKarma, mode === 'express', cityId !== 'all' ? cityId : undefined);
                }}
                className="kumkum-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-white cursor-pointer"
              >
                {t.autoAssignBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
