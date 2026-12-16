import React, { useMemo, useState } from 'react';
import { Sun, Sunset, Clock, AlertCircle, Sparkles, Compass, Calendar } from 'lucide-react';
import { CITIES } from '../data/sankalpData';
import { getDailyPanchangam } from '../utils/panchangam';

const NITYA_MODES = {
  vaidika: {
    title: 'Vaidika (Full)',
    subtitle: 'Traditional complete anushthanam with Rishi Nyasa, Karanyasa & 108/1008 Gayatri Japa.',
    steps: [
      'Achamanam, Pranayamam & Desha-Kala Sankalpam',
      'Marjanam, Prasanam & Punah-Marjanam',
      'Arghya Pradanam (3x) & Suryopasthanam',
      'Rishi-Chandas-Devata Nyasa, Karanyasa & Gayatri Japa',
      'Upasthanam, Dik-Devata Vandana & Abhivadanam',
    ],
  },
  apadadharma: {
    title: 'Apadadharma (Office / Laghu)',
    subtitle: 'Scripture-sanctioned essential core for working professionals & time-constrained schedules.',
    steps: [
      'Achamanam & Brief Sankalpam',
      'Mandatory Arghya Pradanam (facing Sun during Sangava Kala)',
      'Minimum 10 Gayatri Mantra repetitions with focus',
      'Brief Suryopasthanam & Kshama Prarthana',
    ],
  },
  manasika: {
    title: 'Manasika (Transit / Flight)',
    subtitle: 'Mental worship visualization when physical water or ritual purity cannot be maintained.',
    steps: [
      'Silent mental Achamanam & breath alignment',
      'Visualize sacred water offering (Manasika Arghyam) facing East',
      'Silent Manasika Gayatri Japa during transit window',
    ],
  },
};

export default function PanchangamExplorer({ onBookMuhurtham }) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [dateStr, setDateStr] = useState(todayIso);
  const [cityId, setCityId] = useState('chennai');
  const [tradition, setTradition] = useState('Vakkiya');
  const [nityaMode, setNityaMode] = useState('apadadharma');

  const city = useMemo(() => CITIES.find((c) => c.id === cityId) || CITIES[0], [cityId]);
  const data = useMemo(
    () => getDailyPanchangam(dateStr, city, tradition),
    [dateStr, city, tradition]
  );

  const activeMode = NITYA_MODES[nityaMode];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
            Location-Aware Astronomical Engine
          </p>
          <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
            Muhurtham & Panchangam Explorer
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#6E6E73]">
            Precise local Sunrise, Sangava Kala, Rahu Kalam, and Yamagandam computed for your city’s coordinates.
          </p>
        </div>

        {/* Controls */}
        <div className="apple-card rounded-2xl p-2.5 flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 px-2 min-h-[38px]">
            <Calendar className="w-4 h-4 text-[#86868B] shrink-0" />
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="text-base sm:text-sm font-medium text-[#1D1D1F] bg-transparent focus:outline-none"
            />
          </div>

          <select
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            className="min-h-[38px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-base sm:text-sm font-medium text-[#1D1D1F]"
          >
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="inline-flex p-0.5 rounded-full bg-[#F5F2EB] border border-black/[0.05]">
            {['Vakkiya', 'Drik'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTradition(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                  tradition === t ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#6E6E73]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top Solar & Lunar Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="apple-card rounded-3xl p-5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
            Vara & Lunar Tithi ({tradition})
          </span>
          <p className="mt-2 text-lg font-semibold text-[#1D1D1F]">
            {data.lunar.paksha} {data.lunar.tithiName}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73]">{data.weekday}</p>
          {(data.lunar.isAmavasya || data.lunar.isEkadashi || data.lunar.isPournami) && (
            <span className="mt-2 inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#9E1B1B]/10 text-[#9E1B1B]">
              {data.lunar.isAmavasya
                ? 'Amavasya Tharpanam Day'
                : data.lunar.isEkadashi
                ? 'Ekadashi Upavasa'
                : 'Pournami Puja Day'}
            </span>
          )}
        </div>

        <div className="apple-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-[#6E6E73]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Suryodayam</span>
            <Sun className="w-4 h-4 text-[#D49B27]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F]">{data.sunrise}</p>
          <p className="mt-1 text-xs text-[#6E6E73]">Local solar horizon • {data.cityName}</p>
        </div>

        <div className="apple-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-[#6E6E73]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Suryastamayam</span>
            <Sunset className="w-4 h-4 text-[#9E1B1B]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F]">{data.sunset}</p>
          <p className="mt-1 text-xs text-[#6E6E73]">Sayam Sandhya begins 24m prior</p>
        </div>

        <div className="apple-card rounded-3xl p-5 bg-gradient-to-br from-[#FBF4E4] to-white border-[#B8860B]/25">
          <div className="flex items-center justify-between text-[#7A5400]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Sangava Kala (Office Window)
            </span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="mt-2 text-xl font-semibold tracking-tight text-[#1D1D1F]">
            {data.sangavaKala.label}
          </p>
          <p className="mt-1 text-xs text-[#5C4924]">
            Permissible midday window per Kanchi Mahaperiyava’s guidance.
          </p>
        </div>
      </div>

      {/* Sandhyavandanam & Avoid Windows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 apple-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#1D1D1F]">
              Daily Muhurtham & Sandhya Windows
            </h3>
            <span className="text-xs font-medium text-[#6E6E73]">IST (+05:30)</span>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {[
              { label: 'Brahma Muhurtham (Meditation & Japa)', time: data.brahmaMuhurtham.label, tone: 'good' },
              { label: 'Pratah Sandhyavandanam', time: data.pratahSandhya.label, tone: 'good' },
              { label: 'Sangava Kala (Permissible Madhyahnikam)', time: data.sangavaKala.label, tone: 'good' },
              { label: 'Abhijit Muhurtham (Shubha Karma Noon)', time: data.abhijit.label, tone: 'good' },
              { label: 'Kuligai Kalam (Auspicious Growth)', time: data.kuligai.label, tone: 'good' },
              { label: 'Sayam Sandhyavandanam', time: data.sayamSandhya.label, tone: 'good' },
              { label: 'Rahu Kalam (Avoid Starting Shubha Karma)', time: data.rahu.label, tone: 'warn' },
              { label: 'Yamagandam (Avoid New Ceremonies)', time: data.yamagandam.label, tone: 'warn' },
            ].map((row) => (
              <div key={row.label} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-2.5">
                  {row.tone === 'warn' ? (
                    <AlertCircle className="w-4 h-4 text-[#9E1B1B] shrink-0" />
                  ) : (
                    <Compass className="w-4 h-4 text-[#B8860B] shrink-0" />
                  )}
                  <span className={row.tone === 'warn' ? 'text-[#9E1B1B] font-medium' : 'text-[#1D1D1F]'}>
                    {row.label}
                  </span>
                </div>
                <span className="font-semibold tabular-nums text-[#1D1D1F] shrink-0">
                  {row.time}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onBookMuhurtham}
              className="w-full py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Book a Vadhyar for an Auspicious Slot in {city.name} →
            </button>
          </div>
        </div>

        {/* Nitya Karma Time-Available Preview (from PDF §2.2) */}
        <div className="lg:col-span-5 apple-card rounded-3xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nitya Karma Companion Preview</span>
            </div>
            <h3 className="text-xl font-semibold text-[#1D1D1F]">
              “Time-Available” Sandhya Mode
            </h3>
            <p className="text-xs text-[#6E6E73] leading-relaxed">
              Bridging daily practice for busy office-goers without compromising scriptural validity.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {Object.entries(NITYA_MODES).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setNityaMode(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                    nityaMode === key
                      ? 'bg-[#9E1B1B] text-white'
                      : 'bg-[#FBF9F5] border border-black/[0.08] text-[#1D1D1F]'
                  }`}
                >
                  {val.title}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-[#FBF9F5] border border-black/[0.06] p-4 space-y-3">
              <p className="text-xs font-medium text-[#5C4924]">{activeMode.subtitle}</p>
              <ol className="space-y-2 text-xs text-[#1D1D1F]">
                {activeMode.steps.map((s, idx) => (
                  <li key={s} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-white border border-black/[0.08] flex items-center justify-center text-[10.5px] font-semibold shrink-0">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <p className="text-[11px] text-[#6E6E73]">
            Note: Lunar Tithi timings are astronomical estimates; consult your Kula Vadhyar or
            printed Vakkiya Panchangam for Srardham Tithi transitions.
          </p>
        </div>
      </div>
    </section>
  );
}
