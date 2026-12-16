import React, { useState } from 'react';
import {
  Flame,
  CalendarClock,
  HeartHandshake,
  Globe2,
  Layers,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import { SAMPRADAYAMS, SUTRAS } from '../data/sankalpData';

export default function DemandBento({ lang, t, onExploreMarketplace, onSaveAndExplore }) {
  const [selectedSampradayam, setSelectedSampradayam] = useState('Smarta');
  const [selectedSutra, setSelectedSutra] = useState('Apastamba');
  const [selectedPanchangam, setSelectedPanchangam] = useState('Vakkiya');

  const cardMeta = [
    {
      icon: Flame,
      accent: 'text-[#9E1B1B] bg-[#9E1B1B]/10',
      filter: { mode: 'scheduled', karmaGroup: 'shubha', karmaId: 'grihapravesam' },
    },
    {
      icon: CalendarClock,
      accent: 'text-[#B8860B] bg-[#B8860B]/12',
      filter: { mode: 'scheduled', karmaGroup: 'pitru', karmaId: 'amavasya-tharpanam' },
    },
    {
      icon: HeartHandshake,
      accent: 'text-[#1B2A4A] bg-[#1B2A4A]/10',
      filter: { mode: 'express', karmaGroup: 'apara', karmaId: 'apara-karma' },
    },
    {
      icon: Globe2,
      accent: 'text-emerald-700 bg-emerald-700/10',
      filter: { mode: 'scheduled', nriOnly: true },
    },
  ];

  const activeSampradayamObj =
    SAMPRADAYAMS.find((s) => s.id === selectedSampradayam) || SAMPRADAYAMS[1];
  const activeSutraObj = SUTRAS.find((s) => s.id === selectedSutra) || SUTRAS[0];

  return (
    <div className="space-y-16 sm:space-y-20 pb-16 sm:pb-20">
      {/* 1. Four Clean Service Layers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
            {t.bentoEyebrow}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
            {t.bentoTitle}
          </h2>
          <p className="mt-3 text-[#6E6E73] text-sm sm:text-base leading-relaxed">
            {t.bentoSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {t.bentoCards.map((card, idx) => {
            const meta = cardMeta[idx];
            const Icon = meta.icon;
            return (
              <div
                key={card.title}
                className="apple-card apple-card-hover rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${meta.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold tracking-wider text-[#6E6E73] bg-[#FBF9F5] border border-black/[0.06] px-3 py-1 rounded-full">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#1D1D1F]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[14px] sm:text-[14.5px] text-[#6E6E73] leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-black/[0.05]">
                  <button
                    type="button"
                    onClick={() => onExploreMarketplace(meta.filter)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E1B1B] hover:text-[#7A1313] cursor-pointer"
                  >
                    <span>{card.action}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Interactive Sampradaya Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="apple-card rounded-[32px] p-6 sm:p-10 lg:p-12 overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
                <Layers className="w-4 h-4" />
                <span>{t.matrixEyebrow}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
                {t.matrixTitle}
              </h2>
              <p className="text-[#6E6E73] text-sm sm:text-[15px] leading-relaxed">
                {t.matrixSub}
              </p>

              <div className="space-y-4 pt-1">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] block mb-2">
                    {t.matrixStep1}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SAMPRADAYAMS.filter((s) => s.id !== 'all').map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedSampradayam(s.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                          selectedSampradayam === s.id
                            ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                            : 'bg-[#FBF9F5] text-[#1D1D1F] border-black/[0.08] hover:border-[#B8860B]/40'
                        }`}
                      >
                        {lang === 'ta' ? s.tamil : s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] block mb-2">
                    {t.matrixStep2}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SUTRAS.map((su) => (
                      <button
                        key={su.id}
                        type="button"
                        onClick={() => setSelectedSutra(su.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                          selectedSutra === su.id
                            ? 'bg-[#9E1B1B] text-white border-[#9E1B1B]'
                            : 'bg-[#FBF9F5] text-[#1D1D1F] border-black/[0.08] hover:border-[#9E1B1B]/35'
                        }`}
                      >
                        {lang === 'ta' ? `${su.labelTa} (${su.vedaTa})` : `${su.id} (${su.veda})`}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] block mb-2">
                    {t.matrixStep3}
                  </span>
                  <div className="inline-flex p-1 rounded-full bg-[#F5F2EB] border border-black/[0.05]">
                    {['Vakkiya', 'Drik'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSelectedPanchangam(p)}
                        className={`px-4 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          selectedPanchangam === p
                            ? 'bg-white text-[#1D1D1F] shadow-xs'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        {p === 'Vakkiya' ? t.vakkiyaOpt : t.drikOpt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Matrix Preview Card (Silk & Zari Heritage Showcase) */}
            <div className="lg:col-span-6">
              <div className="silk-velvet-card rounded-3xl p-5 sm:p-8 space-y-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#E9C46A]">
                    {t.matrixPreviewEyebrow}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-200 bg-emerald-500/20 border border-emerald-300/30 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {t.matrixMatchedBadge}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white/[0.07] rounded-2xl p-4 border border-white/[0.12]">
                    <p className="text-[11px] uppercase tracking-wider text-white/65">{t.matrixSampradayam}</p>
                    <p className="mt-1 text-sm sm:text-base font-semibold text-white">
                      {lang === 'ta' ? activeSampradayamObj.tamil : activeSampradayamObj.label}
                    </p>
                  </div>
                  <div className="bg-white/[0.07] rounded-2xl p-4 border border-white/[0.12]">
                    <p className="text-[11px] uppercase tracking-wider text-white/65">{t.matrixVeda}</p>
                    <p className="mt-1 text-sm sm:text-base font-semibold text-white">
                      {lang === 'ta' ? activeSutraObj.vedaTa : activeSutraObj.veda}
                    </p>
                  </div>
                  <div className="bg-white/[0.07] rounded-2xl p-4 border border-white/[0.12]">
                    <p className="text-[11px] uppercase tracking-wider text-white/65">{t.matrixSutra}</p>
                    <p className="mt-1 text-sm sm:text-base font-semibold text-white">
                      {lang === 'ta' ? activeSutraObj.labelTa : activeSutraObj.label}
                    </p>
                  </div>
                  <div className="bg-white/[0.07] rounded-2xl p-4 border border-white/[0.12]">
                    <p className="text-[11px] uppercase tracking-wider text-white/65">{t.matrixAlmanac}</p>
                    <p className="mt-1 text-sm sm:text-base font-semibold text-white">
                      {selectedPanchangam === 'Vakkiya' ? t.vakkiyaOpt : t.drikOpt}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    (onSaveAndExplore || onExploreMarketplace)({
                      sampradayam: selectedSampradayam,
                      sutra: selectedSutra,
                      panchangam: selectedPanchangam,
                    })
                  }
                  className="kumkum-btn w-full py-3 rounded-2xl text-white text-sm font-medium transition-all cursor-pointer"
                >
                  {t.matrixCta}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
