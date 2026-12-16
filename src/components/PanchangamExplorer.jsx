import React, { useEffect, useMemo, useState } from 'react';
import {
  Sun,
  Sunset,
  Clock,
  AlertCircle,
  Sparkles,
  Compass,
  Calendar,
  LocateFixed,
  ArrowRight,
  Download,
} from 'lucide-react';
import { CITIES } from '../data/sankalpData';
import {
  getDailyPanchangam,
  computeUpcomingSpecialDays,
  createCustomGpsCity,
  buildIcsCalendarEvent,
} from '../utils/panchangam';

function triggerIcsDownload(filename, content) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function PanchangamExplorer({ lang, t, initialCityId, onBookMuhurtham }) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [dateStr, setDateStr] = useState(todayIso);
  const [cityId, setCityId] = useState(initialCityId || 'chennai');
  const [gpsCity, setGpsCity] = useState(null);
  const [gpsError, setGpsError] = useState('');
  const [tradition, setTradition] = useState('Vakkiya');
  const [nityaMode, setNityaMode] = useState('apadadharma');
  const [upcomingFilter, setUpcomingFilter] = useState('all');

  useEffect(() => {
    if (initialCityId) {
      setGpsCity(null);
      setCityId(initialCityId);
    }
  }, [initialCityId]);

  const city = useMemo(() => {
    if (gpsCity) return gpsCity;
    return CITIES.find((c) => c.id === cityId) || CITIES[0];
  }, [cityId, gpsCity]);

  const data = useMemo(
    () => getDailyPanchangam(dateStr, city, tradition),
    [dateStr, city, tradition]
  );

  const upcomingDays = useMemo(
    () => computeUpcomingSpecialDays(todayIso, city, tradition, 90),
    [todayIso, city, tradition]
  );

  const filteredUpcoming = useMemo(() => {
    const list =
      upcomingFilter === 'all'
        ? upcomingDays
        : upcomingDays.filter((item) => item.kind === upcomingFilter);
    return list.slice(0, 12);
  }, [upcomingDays, upcomingFilter]);

  const handleLocateGps = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError(t.gpsDeniedError);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCity(createCustomGpsCity(pos.coords.latitude, pos.coords.longitude));
      },
      () => {
        setGpsError(t.gpsDeniedError);
      },
      { timeout: 6000 }
    );
  };

  const activeMode = t.nityaModes[nityaMode] || t.nityaModes.apadadharma;
  const traditionDisplay = tradition === 'Vakkiya' ? t.vakkiyaOpt : t.drikOpt;
  const cityDisplay = lang === 'ta' ? data.cityNameTa : data.cityName;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
            {t.panEyebrow}
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
            {t.panTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#6E6E73]">{t.panSub}</p>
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
            value={gpsCity ? 'gps' : cityId}
            onChange={(e) => {
              setGpsCity(null);
              setCityId(e.target.value);
            }}
            className="min-h-[38px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-base sm:text-sm font-medium text-[#1D1D1F]"
          >
            {gpsCity && <option value="gps">{lang === 'ta' ? gpsCity.tamil : gpsCity.name}</option>}
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'ta' ? c.tamil : c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleLocateGps}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
              gpsCity
                ? 'bg-[#9E1B1B] text-white border-[#9E1B1B]'
                : 'bg-[#FBF9F5] text-[#1D1D1F] border-black/[0.08] hover:border-[#B8860B]/40'
            }`}
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>{t.useGpsBtn}</span>
          </button>

          <div className="inline-flex p-0.5 rounded-full bg-[#F5F2EB] border border-black/[0.05]">
            {['Vakkiya', 'Drik'].map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setTradition(tr)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                  tradition === tr ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#6E6E73]'
                }`}
              >
                {tr === 'Vakkiya' ? (lang === 'ta' ? 'வாக்கியம்' : 'Vakkiya') : (lang === 'ta' ? 'திருக்' : 'Drik')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {gpsError && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2 text-xs text-amber-900">
          {gpsError}
        </div>
      )}

      {/* Top Solar & Lunar Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="apple-card rounded-3xl p-5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
            {t.varaTithi(traditionDisplay)}
          </span>
          <p className="mt-1.5 text-sm font-semibold text-[#9E1B1B]">
            {lang === 'ta'
              ? `${data.tamilCalendar.monthTa} ${data.tamilCalendar.day}`
              : `${data.tamilCalendar.monthEn} ${data.tamilCalendar.day}`}
            {' • '}
            {lang === 'ta' ? data.weekdayTa : data.weekday}
          </p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-[#1D1D1F]">
            {lang === 'ta'
              ? `${data.lunar.pakshaTa} • ${data.lunar.tithiNameTa}`
              : `${data.lunar.paksha} ${data.lunar.tithiName}`}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73]">
            {t.nakshatraPrefix} {lang === 'ta' ? data.lunar.nakshatraTa : data.lunar.nakshatra}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {data.lunar.isAmavasya && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#1B2A4A]/10 text-[#1B2A4A]">
                {t.amavasyaDay}
              </span>
            )}
            {data.tamilCalendar.isMasaPirappu && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#B8860B]/15 text-[#7A5400]">
                {t.masapirappuDay}
              </span>
            )}
            {data.lunar.isEkadashi && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#9E1B1B]/10 text-[#9E1B1B]">
                {t.ekadashiDay}
              </span>
            )}
            {data.lunar.isPradosham && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-900">
                {t.pradoshamDay}
              </span>
            )}
            {data.lunar.isPournami && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#B8860B] text-white">
                {t.pournamiDay}
              </span>
            )}
          </div>
        </div>

        <div className="apple-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-[#6E6E73]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">{t.suryodayam}</span>
            <Sun className="w-4 h-4 text-[#D49B27]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F]">{data.sunrise}</p>
          <p className="mt-1 text-xs text-[#6E6E73]">
            {gpsCity ? t.gpsActiveLabel : `${t.localHorizon} • ${cityDisplay}`}
          </p>
        </div>

        <div className="apple-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-[#6E6E73]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">{t.suryastamayam}</span>
            <Sunset className="w-4 h-4 text-[#9E1B1B]" />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F]">{data.sunset}</p>
          <p className="mt-1 text-xs text-[#6E6E73]">{t.sayamNote}</p>
        </div>

        <div className="apple-card rounded-3xl p-5 bg-gradient-to-br from-[#FBF4E4] to-white border-[#B8860B]/25">
          <div className="flex items-center justify-between text-[#7A5400]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              {t.sangavaCardTitle}
            </span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="mt-2 text-xl font-semibold tracking-tight text-[#1D1D1F]">
            {data.sangavaKala.label}
          </p>
          <p className="mt-1 text-xs text-[#5C4924]">{t.sangavaCardNote}</p>
        </div>
      </div>

      {/* Sandhyavandanam & Avoid Windows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 apple-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#1D1D1F]">{t.dailyWindowsTitle}</h3>
            <span className="text-xs font-medium text-[#6E6E73]">IST (+05:30)</span>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {t.panRows.map((row) => (
              <div key={row.key} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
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
                  {data[row.key]?.label}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onBookMuhurtham({ cityId: gpsCity ? undefined : city.id })}
              className="w-full py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {t.bookMuhurthamCta(cityDisplay)}
            </button>
          </div>
        </div>

        {/* Sandhya Modes */}
        <div className="lg:col-span-5 apple-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.sandhyaEyebrow}</span>
            </div>
            <h3 className="text-xl font-semibold text-[#1D1D1F]">{t.sandhyaTitle}</h3>
            <p className="text-xs text-[#6E6E73] leading-relaxed">{t.sandhyaSub}</p>

            <div className="flex flex-wrap gap-1.5">
              {Object.entries(t.nityaModes).map(([key, val]) => (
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

          <p className="text-[11px] text-[#6E6E73]">{t.panDisclaimer}</p>
        </div>
      </div>

      {/* Upcoming Key Tithis (Next 90 Days) */}
      <div className="apple-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-[#1D1D1F]">{t.upcomingTitle}</h3>
            <p className="text-xs sm:text-sm text-[#6E6E73] mt-0.5">{t.upcomingSub}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(t.upcomingTabs).map(([key, tabLabel]) => (
            <button
              key={key}
              type="button"
              onClick={() => setUpcomingFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                upcomingFilter === key
                  ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                  : 'bg-[#FBF9F5] text-[#6E6E73] border-black/[0.08] hover:text-[#1D1D1F]'
              }`}
            >
              {tabLabel}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredUpcoming.map((item) => {
            const kindStyle = {
              amavasya: { badge: 'bg-[#1B2A4A] text-white', label: t.amavasyaDay },
              masapirappu: { badge: 'bg-emerald-700 text-white', label: t.masapirappuDay },
              ekadashi: { badge: 'bg-[#9E1B1B]/10 text-[#9E1B1B]', label: t.ekadashiDay },
              pradosham: { badge: 'bg-amber-100 text-amber-900', label: t.pradoshamDay },
              pournami: { badge: 'bg-[#B8860B] text-white', label: t.pournamiDay },
            }[item.kind] || { badge: 'bg-[#9E1B1B]/10 text-[#9E1B1B]', label: item.tithiName };

            const handleDownloadIcs = () => {
              const ics = buildIcsCalendarEvent({
                uid: `sankalp-${item.kind}-${item.dateStr}@sankalp`,
                title: `Sankalp: ${kindStyle.label} (${lang === 'ta' ? item.tamilMonthTa : item.tamilMonthEn})`,
                description: `${cityDisplay} • Sunrise ${item.sunrise} • ${lang === 'ta' ? item.pakshaTa : item.paksha} ${lang === 'ta' ? item.tithiNameTa : item.tithiName}`,
                location: cityDisplay,
                dateStr: item.dateStr,
                startTime24: item.kind === 'pradosham' ? '16:30' : '06:30',
                durationMins: 90,
              });
              triggerIcsDownload(`sankalp-${item.kind}-${item.dateStr}.ics`, ics);
            };

            return (
              <div
                key={`${item.dateStr}-${item.kind}`}
                className="rounded-2xl bg-[#FBF9F5] border border-black/[0.06] p-4 flex flex-col justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${kindStyle.badge}`}>
                      {kindStyle.label}
                    </span>
                    <span className="text-[11px] font-medium text-[#7A5400]">
                      {lang === 'ta' ? item.tamilMonthTa : item.tamilMonthEn}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1D1D1F] pt-0.5">{item.dateStr}</p>
                  <p className="text-xs text-[#6E6E73] truncate">
                    {lang === 'ta' ? item.weekdayTa : item.weekday} • {t.suryodayam} {item.sunrise}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/[0.05]">
                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-black/[0.08] text-[11px] font-medium text-[#5C4924] hover:border-[#B8860B]/45 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>{t.addToCalendarBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onBookMuhurtham({
                        cityId: gpsCity ? undefined : city.id,
                        karmaId: item.karmaId,
                        preferredDate: item.dateStr,
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1D1D1F] text-white text-[11px] font-medium hover:bg-[#323236] cursor-pointer"
                  >
                    <span>{t.upcomingBookBtn.replace(' →', '')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
