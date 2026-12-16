import React, { useState } from 'react';
import {
  Flame,
  CalendarClock,
  HeartHandshake,
  Globe2,
  Layers,
  Shield,
  ArrowUpRight,
  CheckCircle2,
  IndianRupee,
} from 'lucide-react';
import { SAMPRADAYAMS, SUTRAS } from '../data/sankalpData';

export default function DemandBento({ onExploreMarketplace, onOpenPartners }) {
  const [selectedSampradayam, setSelectedSampradayam] = useState('Smarta');
  const [selectedSutra, setSelectedSutra] = useState('Apastamba');
  const [selectedPanchangam, setSelectedPanchangam] = useState('Vakkiya');

  const demandLayers = [
    {
      badge: '40–45% Demand • High-Ticket',
      title: 'Shubha Samskaras & Homams',
      desc: 'Grihapravesam across OMR, ECR & Bengaluru apartments, Ayushya Homam, Ganapathi Homam, and Upanayanam with coordinated Pradhana + Sahaya Vadhyars and doorstep Samagri kits.',
      icon: Flame,
      accent: 'text-[#9E1B1B] bg-[#9E1B1B]/10',
      actionLabel: 'Browse Homam Vadhyars',
      filter: { mode: 'scheduled', karmaId: 'grihapravesam' },
    },
    {
      badge: '35–40% Demand • Recurring',
      title: 'Nitya & Naimittika Calendar',
      desc: 'Amavasya Tharpanam (12×/yr), Masa Pirappu, and Prathyabdhika Srardham. Save your family Gothram, Veda, Sutra, and Jeerandhi rules once—never re-explain them again.',
      icon: CalendarClock,
      accent: 'text-[#B8860B] bg-[#B8860B]/12',
      actionLabel: 'Schedule Tharpanam / Srardham',
      filter: { mode: 'scheduled', karmaId: 'amavasya-tharpanam' },
    },
    {
      badge: '10–15% Demand • Urgent Dispatch',
      title: 'Sankalp Express for Apara Karmas',
      desc: 'When bereavement strikes a nuclear family or a regular Vadhyar faces an emergency on a peak Amavasya morning, Sankalp dispatches a verified Bruhaspathi with dignity in 2–3 hours.',
      icon: HeartHandshake,
      accent: 'text-[#1B2A4A] bg-[#1B2A4A]/10',
      actionLabel: 'Open Express Dispatch',
      filter: { mode: 'express', karmaId: 'apara-karma' },
    },
    {
      badge: 'Diaspora • High Trust',
      title: 'NRI & Outstation Parent Care',
      desc: 'Book verified, punctual Mylapore, Adyar, or Malleswaram Vadhyars for aging parents from the US, Singapore, or Europe—complete with Samagri delivery, live milestones, and digital Dakshina receipts.',
      icon: Globe2,
      accent: 'text-emerald-700 bg-emerald-700/10',
      actionLabel: 'Explore NRI Booking',
      filter: { mode: 'scheduled', nriOnly: true },
    },
  ];

  const activeSutraObj = SUTRAS.find((s) => s.id === selectedSutra) || SUTRAS[0];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Four Demand Layers Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
            Built Around Vaidika Reality
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
            Four ritual layers. One calm interface.
          </h2>
          <p className="mt-3 text-[#6E6E73] text-base leading-relaxed">
            Pan-India apps treat priests as interchangeable commodities. Sankalp honours both
            long-term Muhurtham planning and urgent real-time dispatch with Aathu Sampradayam precision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {demandLayers.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="apple-card apple-card-hover rounded-3xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${card.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] bg-[#FBF9F5] border border-black/[0.06] px-3 py-1 rounded-full">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] text-[#6E6E73] leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-black/[0.05]">
                  <button
                    type="button"
                    onClick={() => onExploreMarketplace(card.filter)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E1B1B] hover:text-[#7A1313] cursor-pointer"
                  >
                    <span>{card.actionLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Interactive Sampradaya Matrix Moat */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="apple-card rounded-[32px] p-7 sm:p-10 lg:p-12 overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
                <Layers className="w-4 h-4" />
                <span>The Sampradaya Matrix Moat</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
                Not generic “Pandits.” Exact Sampradayam, Sakha & Sutra matching.
              </h2>
              <p className="text-[#6E6E73] text-[15px] leading-relaxed">
                Sankalp matches every Karta family strictly across four dimensions—so your Sankalpam,
                Gayatri Upadesam, and Srardha Prayogam never drift from your lineage.
              </p>

              <div className="space-y-4 pt-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] block mb-2">
                    1. Select Sampradayam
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
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] block mb-2">
                    2. Select Veda & Sutra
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
                        {su.id} ({su.veda.replace('Krishna ', 'K. ').replace('Shukla ', 'S. ')})
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] block mb-2">
                    3. Panchangam Preference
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
                        {p} Panchangam
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Matrix Preview Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-[#FBF9F5] border border-[#B8860B]/25 p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9E1B1B]">
                    Active Family Configuration
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Patashala Matched
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl p-4 border border-black/[0.06]">
                    <p className="text-[11px] uppercase tracking-wider text-[#6E6E73]">Sampradayam</p>
                    <p className="mt-1 text-base font-semibold text-[#1D1D1F]">{selectedSampradayam}</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 border border-black/[0.06]">
                    <p className="text-[11px] uppercase tracking-wider text-[#6E6E73]">Veda Sakha</p>
                    <p className="mt-1 text-base font-semibold text-[#1D1D1F]">{activeSutraObj.veda}</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 border border-black/[0.06]">
                    <p className="text-[11px] uppercase tracking-wider text-[#6E6E73]">Grihya Sutra</p>
                    <p className="mt-1 text-base font-semibold text-[#1D1D1F]">{activeSutraObj.label}</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 border border-black/[0.06]">
                    <p className="text-[11px] uppercase tracking-wider text-[#6E6E73]">Almanac</p>
                    <p className="mt-1 text-base font-semibold text-[#1D1D1F]">{selectedPanchangam}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onExploreMarketplace({
                      sampradayam: selectedSampradayam,
                      sutra: selectedSutra,
                      panchangam: selectedPanchangam,
                    })
                  }
                  className="w-full py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Match {selectedSampradayam} • {selectedSutra} Vadhyars →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Architecture & Compliance Strip (GST Split + Digital Agrahara Modular Bridge) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="apple-card rounded-3xl p-7">
            <div className="w-10 h-10 rounded-2xl bg-[#B8860B]/12 text-[#B8860B] flex items-center justify-center mb-4">
              <IndianRupee className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-[#1D1D1F]">
              GST-Optimized Direct Dakshina
            </h3>
            <p className="mt-2 text-sm text-[#6E6E73] leading-relaxed">
              Vadhyar Dakshina travels directly via UPI to the Bruhaspathi (GST-exempt religious service
              under Notification No. 12/2017). 18% GST applies strictly to Sankalp’s transparent Seva coordination fee.
            </p>
          </div>

          <div className="apple-card rounded-3xl p-7">
            <div className="w-10 h-10 rounded-2xl bg-[#9E1B1B]/10 text-[#9E1B1B] flex items-center justify-center mb-4">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-[#1D1D1F]">
              Gauravam & Sahaya Delegation
            </h3>
            <p className="mt-2 text-sm text-[#6E6E73] leading-relaxed">
              Vedic scholars are never labeled “gig workers.” Senior Pradhana Bruhaspathis link their
              own Sahaya Vadhyars / Sishyas to serve peak Amavasya & Avani Avittam morning waves cleanly.
            </p>
          </div>

          <div className="apple-card rounded-3xl p-7 flex flex-col justify-between bg-gradient-to-br from-white to-[#F7F3EA]">
            <div>
              <span className="inline-block text-[10.5px] font-semibold uppercase tracking-widest text-[#1B2A4A] bg-[#1B2A4A]/8 px-2.5 py-1 rounded-full mb-4">
                Modular Digital Agrahara Bridge
              </span>
              <h3 className="text-lg font-semibold text-[#1D1D1F]">
                Standalone Utility Today. Connected Tomorrow.
              </h3>
              <p className="mt-2 text-sm text-[#6E6E73] leading-relaxed">
                Sankalp launches independently with clean marketplace compliance and DPDP 2023 consent
                architecture—ready to connect seamlessly via unified SSO to future Digital Agrahara
                modules (Nitya Karma & Vamshavriksha).
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPartners}
              className="mt-5 text-left text-sm font-medium text-[#1D1D1F] hover:text-[#9E1B1B] cursor-pointer"
            >
              Are you a Veda Patashala Bruhaspathi? Join Sankalp →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
