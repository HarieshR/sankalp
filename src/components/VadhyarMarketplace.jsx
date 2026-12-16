import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  MapPin,
  Clock,
  Users,
  BookOpen,
  Globe2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { VADHYARS, SAMPRADAYAMS, SUTRAS, CITIES, KARMA_CATALOG } from '../data/sankalpData';
import { formatInr } from '../utils/gstSplit';

export default function VadhyarMarketplace({ initialFilter, onSelectVadhyar }) {
  const [mode, setMode] = useState(initialFilter?.mode || 'all');
  const [sampradayam, setSampradayam] = useState(initialFilter?.sampradayam || 'all');
  const [sutra, setSutra] = useState(initialFilter?.sutra || 'all');
  const [panchangam, setPanchangam] = useState(initialFilter?.panchangam || 'all');
  const [cityId, setCityId] = useState(initialFilter?.cityId || 'all');
  const [nriOnly, setNriOnly] = useState(Boolean(initialFilter?.nriOnly));
  const [karmaId, setKarmaId] = useState(initialFilter?.karmaId || 'grihapravesam');
  const [search, setSearch] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!initialFilter) return;
    if (initialFilter.mode !== undefined) setMode(initialFilter.mode);
    if (initialFilter.sampradayam !== undefined) setSampradayam(initialFilter.sampradayam);
    if (initialFilter.sutra !== undefined) setSutra(initialFilter.sutra);
    if (initialFilter.panchangam !== undefined) setPanchangam(initialFilter.panchangam);
    if (initialFilter.cityId !== undefined) setCityId(initialFilter.cityId);
    if (initialFilter.nriOnly !== undefined) setNriOnly(Boolean(initialFilter.nriOnly));
    if (initialFilter.karmaId !== undefined) setKarmaId(initialFilter.karmaId);
  }, [initialFilter]);

  const selectedKarma = useMemo(
    () => KARMA_CATALOG.find((k) => k.id === karmaId) || KARMA_CATALOG[0],
    [karmaId]
  );

  const filtered = useMemo(() => {
    return VADHYARS.filter((v) => {
      if (mode === 'express' && !v.expressReady) return false;
      if (sampradayam !== 'all' && v.sampradayam !== sampradayam) return false;
      if (sutra !== 'all' && v.sutra !== sutra) return false;
      if (panchangam !== 'all' && !v.panchangam.includes(panchangam)) return false;
      if (cityId !== 'all' && v.cityId !== cityId) return false;
      if (nriOnly && !v.nriFriendly) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${v.name} ${v.patashala} ${v.zones.join(' ')} ${v.veda} ${v.sutra} ${v.specialties.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mode, sampradayam, sutra, panchangam, cityId, nriOnly, search]);

  const resetFilters = () => {
    setMode('all');
    setSampradayam('all');
    setSutra('all');
    setPanchangam('all');
    setCityId('all');
    setNriOnly(false);
    setSearch('');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Urgent Banner if Express mode active */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
            Patashala-Verified Directory
          </p>
          <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
            Book a Verified Bruhaspathi
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#6E6E73]">
            Filter precisely by Sampradayam, Veda Sakha, Grihya Sutra, and Vakkiya / Drik alignment.
          </p>
        </div>

        {/* Karma Selector for Context Pricing */}
        <div className="apple-card rounded-2xl px-4 py-2.5 flex items-center gap-3 w-full md:w-auto min-w-0">
          <Sparkles className="w-4 h-4 text-[#B8860B] shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#6E6E73]">
              Selected Karma
            </span>
            <select
              value={karmaId}
              onChange={(e) => {
                setKarmaId(e.target.value);
                if (e.target.value === 'apara-karma') setMode('express');
              }}
              className="w-full max-w-full truncate text-base sm:text-sm font-medium text-[#1D1D1F] bg-transparent focus:outline-none cursor-pointer"
            >
              {KARMA_CATALOG.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.title} ({formatInr(k.dakshina)})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {mode === 'express' && (
        <div className="rounded-3xl bg-[#1B2A4A] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <span className="w-2 h-2 rounded-full bg-[#FF453A] animate-pulse" />
              Sankalp Express • Priority Geolocation Dispatch
            </div>
            <p className="text-sm sm:text-[15px] text-white/90 max-w-2xl">
              Showing Bruhaspathis available for immediate 2–3 hour dispatch for Apara Karmas or
              urgent peak-day backup, with coordinated Samagri runner support.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode('all')}
            className="shrink-0 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            Show All Scheduled Slots
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="apple-card rounded-3xl p-4 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex w-full sm:w-auto p-1 rounded-2xl sm:rounded-full bg-[#F5F2EB] border border-black/[0.05] gap-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'scheduled', label: 'Scheduled' },
              { id: 'express', label: 'Express' },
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
              <span>NRI Care</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FBF9F5] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-[#9E1B1B] hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div className={`${mobileFiltersOpen ? 'grid' : 'hidden'} sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3`}>
          <div className="relative lg:col-span-1">
            <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Locality, name, Patashala…"
              className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] pl-9 pr-3 py-2 text-base sm:text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#B8860B]/30"
            />
          </div>

          <select
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            className="min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F] focus:outline-none"
          >
            <option value="all">All Cities (Chennai, BLR…)</option>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={sutra}
            onChange={(e) => setSutra(e.target.value)}
            className="min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F] focus:outline-none"
          >
            <option value="all">All Vedas & Sutras</option>
            {SUTRAS.map((su) => (
              <option key={su.id} value={su.id}>
                {su.label} ({su.veda})
              </option>
            ))}
          </select>

          <select
            value={panchangam}
            onChange={(e) => setPanchangam(e.target.value)}
            className="min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F] focus:outline-none"
          >
            <option value="all">Vakkiya & Drik Panchangam</option>
            <option value="Vakkiya">Vakkiya Panchangam</option>
            <option value="Drik">Drik Ganita Panchangam</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#6E6E73]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Showing {filtered.length} verified Bruhaspathi{filtered.length === 1 ? '' : 's'}
        </span>
        <span>
          Selected Karma: <strong className="text-[#1D1D1F]">{selectedKarma.title}</strong>
        </span>
      </div>

      {/* Vadhyar Cards Grid */}
      {filtered.length === 0 ? (
        <div className="apple-card rounded-3xl p-12 text-center space-y-4">
          <p className="text-lg font-semibold text-[#1D1D1F]">
            No exact match for that Sutra & City filter combination
          </p>
          <p className="text-sm text-[#6E6E73] max-w-md mx-auto">
            Try clearing the city or Sutra filter to view Pradhana Vadhyars who travel across South
            Indian zones or assist remotely via video Sankalpam.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-full bg-[#1D1D1F] text-white text-sm font-medium cursor-pointer"
          >
            Show All Verified Vadhyars
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((v) => {
            const cityObj = CITIES.find((c) => c.id === v.cityId);
            return (
              <article
                key={v.id}
                className="apple-card apple-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FBF4E4] to-[#EFE4C8] border border-[#B8860B]/30 flex items-center justify-center shrink-0">
                        <span className="font-editorial text-lg font-bold text-[#7A5400]">
                          {v.initials}
                        </span>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
                            {v.name}
                          </h3>
                        </div>
                        <p className="text-xs font-medium text-[#9E1B1B] mt-0.5">{v.title}</p>
                        <p className="text-xs text-[#6E6E73] mt-1 flex items-start gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#B8860B] shrink-0 mt-0.5" />
                          <span>{v.patashala}</span>
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified
                    </span>
                  </div>

                  {/* Bio */}
                  <p className="text-[13.5px] text-[#6E6E73] leading-relaxed">{v.bio}</p>

                  {/* Sampradaya Matrix Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1D1D1F] text-white">
                      {v.sampradayam}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FBF9F5] border border-black/[0.08] text-[#1D1D1F]">
                      {v.veda}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FBF9F5] border border-black/[0.08] text-[#1D1D1F]">
                      {v.sutra} Sutra
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#B8860B]/10 text-[#7A5400]">
                      {v.panchangam.join(' / ')}
                    </span>
                  </div>

                  {/* Logistics Meta */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs text-[#6E6E73]">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span className="truncate">
                        {cityObj?.name}: {v.zones.slice(0, 2).join(', ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span>+{v.sahayaCount} Sahaya Sishyas</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span>{mode === 'express' && v.expressEta ? `Express ETA: ${v.expressEta}` : v.nextSlot}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Globe2 className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                      <span className="truncate">{v.languages.join(', ')}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-4 border-t border-black/[0.06] flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[10.5px] uppercase tracking-wider text-[#6E6E73]">
                      {selectedKarma.title} Dakshina
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-semibold text-[#1D1D1F]">
                        {formatInr(selectedKarma.dakshina)}
                      </span>
                      <span className="text-[11px] text-[#6E6E73]">direct UPI (GST-exempt)</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectVadhyar(v, selectedKarma, mode === 'express')}
                    className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer shadow-xs ${
                      mode === 'express' && v.expressReady
                        ? 'bg-[#9E1B1B] hover:bg-[#7F1515] text-white'
                        : 'bg-[#1D1D1F] hover:bg-[#333336] text-white'
                    }`}
                  >
                    {mode === 'express' ? 'Dispatch Now' : 'Book Sankalpam'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
