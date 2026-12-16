import React, { useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  PackageCheck,
  ShieldCheck,
  Globe2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Phone,
  Users,
  Home,
  Clock,
} from 'lucide-react';
import { CITIES, KARMA_CATALOG, SAMPRADAYAMS, SUTRAS, GOTHRA_PRAVARA, NAKSHATRAS } from '../data/sankalpData';
import { checkSlotSafety } from '../utils/panchangam';

export default function BookingSheet({
  lang,
  t,
  vadhyar,
  initialKarma,
  initialDate,
  initialCityId,
  isExpressDefault,
  kartaProfile,
  onClose,
  onConfirmBooking,
}) {
  const isAutoMatch = !vadhyar;
  const [step, setStep] = useState(1);
  const [karmaId, setKarmaId] = useState(initialKarma?.id || KARMA_CATALOG[0].id);
  const [selectedCityId, setSelectedCityId] = useState(
    vadhyar?.cityId || initialCityId || kartaProfile?.cityId || 'chennai'
  );
  const [kartaName, setKartaName] = useState(kartaProfile.kartaName || '');
  const [kartaPhone, setKartaPhone] = useState(kartaProfile.kartaPhone || '');
  const [gothram, setGothram] = useState(kartaProfile.gothram || '');
  const [nakshatram, setNakshatram] = useState(kartaProfile.nakshatram || '');
  const [jeerandhiNotes, setJeerandhiNotes] = useState(kartaProfile.jeerandhi || '');
  const [isNriBooking, setIsNriBooking] = useState(Boolean(kartaProfile.isNri));
  const [nriContact, setNriContact] = useState(kartaProfile.nriLocation || '');
  const [address, setAddress] = useState(kartaProfile.address || '');
  const [stepError, setStepError] = useState('');

  const karma = useMemo(
    () => KARMA_CATALOG.find((k) => k.id === karmaId) || KARMA_CATALOG[0],
    [karmaId]
  );

  const [brahmanaCount, setBrahmanaCount] = useState(karma.brahmanasRecommended || 0);

  const todayIso = new Date().toISOString().slice(0, 10);
  const [dateStr, setDateStr] = useState(initialDate || todayIso);
  const [slotId, setSlotId] = useState(isExpressDefault ? 'express' : '06:00');
  const [tradition, setTradition] = useState(
    vadhyar?.panchangam?.[0] || kartaProfile?.panchangam || 'Vakkiya'
  );
  const [includeSamagri, setIncludeSamagri] = useState(true);

  const city = useMemo(
    () => CITIES.find((c) => c.id === selectedCityId) || CITIES[0],
    [selectedCityId]
  );

  const matchedPravara = useMemo(() => {
    const g = gothram.trim().toLowerCase();
    if (!g) return null;
    return GOTHRA_PRAVARA.find(
      (item) => item.labelEn.toLowerCase().includes(g) || item.labelTa.includes(gothram.trim()) || g.includes(item.labelEn.toLowerCase())
    );
  }, [gothram]);

  const slotOptions = t.slots;

  const slotCards = useMemo(
    () =>
      slotOptions.map((s) => ({
        ...s,
        safety:
          s.id === 'express'
            ? { isSafe: true, warnings: [], panchangam: null }
            : checkSlotSafety(dateStr, s.id, s.duration, city, tradition, lang),
      })),
    [slotOptions, dateStr, city, tradition, lang]
  );

  const slotSafety = useMemo(() => {
    return slotCards.find((s) => s.id === slotId)?.safety || { isSafe: true, warnings: [], panchangam: null };
  }, [slotCards, slotId]);

  const handleNextStep = () => {
    if (step === 1) {
      const digits = kartaPhone.replace(/\D/g, '');
      if (!kartaName.trim() || digits.length < 10 || !gothram.trim() || !address.trim()) {
        setStepError(t.validationError);
        return;
      }
      setStepError('');
    }
    setStep(step + 1);
  };

  const handleFinalize = () => {
    const slotObj = slotOptions.find((s) => s.id === slotId);
    const activeSampradayam = vadhyar?.sampradayam || kartaProfile.sampradayam || 'Smarta';
    const activeSutra = vadhyar?.sutra || kartaProfile.sutra || 'Apastamba';
    const sutraRecord = SUTRAS.find((su) => su.id === activeSutra);

    const booking = {
      id: `SKP-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      vadhyarId: vadhyar?.id || 'auto-assign',
      vadhyarName: vadhyar?.name || 'Sankalp Smart Match',
      vadhyarNameTa: vadhyar?.nameTa || 'சங்கல்பம் நேரடி நியமனம்',
      patashala: vadhyar?.patashala || 'Assigned by Sampradayam & Sutra',
      patashalaTa: vadhyar?.patashalaTa || 'சம்பிரதாயம் & சூத்திரம் அடிப்படையில் நியமனம்',
      cityId: city.id,
      sampradayam: activeSampradayam,
      veda: vadhyar?.veda || sutraRecord?.veda || 'Krishna Yajurveda',
      sutra: activeSutra,
      karmaId: karma.id,
      karmaTitle: karma.title,
      karmaTitleTa: karma.tamil,
      dateStr,
      slotId,
      slotLabel: slotObj?.label || slotId,
      tradition,
      kartaName: kartaName.trim(),
      kartaPhone: kartaPhone.trim(),
      gothram: gothram.trim(),
      nakshatram: nakshatram.trim(),
      jeerandhiNotes: jeerandhiNotes.trim(),
      brahmanaCount,
      isNriBooking,
      nriContact: isNriBooking ? nriContact.trim() : null,
      address: address.trim(),
      includeSamagri,
      samagriCount: karma.samagri.length,
      stageIndex: 0,
    };
    onConfirmBooking(booking);
  };

  const activeSampradayamId = vadhyar?.sampradayam || kartaProfile.sampradayam || 'Smarta';
  const activeSutraId = vadhyar?.sutra || kartaProfile.sutra || 'Apastamba';
  const sampradayamLabel =
    SAMPRADAYAMS.find((s) => s.id === activeSampradayamId)?.[lang === 'ta' ? 'tamil' : 'label'] ||
    activeSampradayamId;
  const sutraObj = SUTRAS.find((su) => su.id === activeSutraId);
  const sutraLabel = lang === 'ta' && sutraObj ? sutraObj.labelTa : `${activeSutraId} Sutra`;
  const karmaLabel = lang === 'ta' ? karma.tamil : karma.title;
  const homePrepItems = (lang === 'ta' ? karma.homePrepTa : karma.homePrep) || [];
  const samagriItems = lang === 'ta' ? karma.samagriTa : karma.samagri;
  const cityDisplay = lang === 'ta' ? city.tamil : city.name;
  const zoneDisplay = lang === 'ta' ? city.zonesTa[0] : city.zones[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sankalp Booking Flow"
    >
      <div className="w-full max-w-2xl bg-[#FBF9F5] rounded-t-[28px] sm:rounded-[28px] shadow-2xl border border-black/[0.08] overflow-hidden flex flex-col max-h-[92dvh] pb-[env(safe-area-inset-bottom)]">
        {/* Mobile grab handle */}
        <div className="sm:hidden bg-white pt-2.5 pb-1 flex justify-center">
          <span className="w-10 h-1 rounded-full bg-black/15" />
        </div>

        {/* Top Sheet Bar */}
        <div className="bg-white px-5 sm:px-6 py-4 border-b border-black/[0.06] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E1B1B]">
              {t.stepOf(step)}
            </p>
            <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F] truncate">
              {isAutoMatch ? t.autoAssignCardTitle : lang === 'ta' ? vadhyar.nameTa : vadhyar.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/[0.05] hover:bg-black/[0.1] flex items-center justify-center text-[#1D1D1F] cursor-pointer shrink-0"
            aria-label={t.closeDialog}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-5 sm:px-6 pt-4">
          <div className="grid grid-cols-3 gap-2">
            {t.bookingSteps.map((label, idx) => {
              const active = step === idx + 1;
              const done = step > idx + 1;
              return (
                <div
                  key={label}
                  className={`rounded-xl px-2.5 py-2 text-center text-[11px] sm:text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                      : done
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-[#6E6E73] border-black/[0.06]'
                  }`}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 flex-1 overflow-y-auto">
          {step === 1 && (
            <div className="space-y-4">
              {stepError && (
                <div className="rounded-2xl bg-[#9E1B1B]/10 border border-[#9E1B1B]/25 px-4 py-2.5 text-xs font-medium text-[#9E1B1B]">
                  {stepError}
                </div>
              )}

              <label className="block">
                <span className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                  {t.selectKarma}
                </span>
                <select
                  value={karmaId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setKarmaId(nextId);
                    const nextK = KARMA_CATALOG.find((k) => k.id === nextId);
                    if (nextK) setBrahmanaCount(nextK.brahmanasRecommended || 0);
                    if (nextId === 'apara-karma') setSlotId('express');
                  }}
                  className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#1D1D1F]"
                >
                  {KARMA_CATALOG.map((k) => (
                    <option key={k.id} value={k.id}>
                      {lang === 'ta' ? `${k.tamil} — ${k.durationTa}` : `${k.title} — ${k.duration}`}
                    </option>
                  ))}
                </select>
              </label>

              {isAutoMatch && (
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                    {t.citySelectLabel}
                  </span>
                  <select
                    value={selectedCityId}
                    onChange={(e) => setSelectedCityId(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  >
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'ta' ? c.tamil : c.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.kartaName}</span>
                  <input
                    type="text"
                    placeholder={t.kartaPlaceholder}
                    value={kartaName}
                    onChange={(e) => {
                      setKartaName(e.target.value);
                      if (stepError) setStepError('');
                    }}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#9E1B1B]" />
                    {t.kartaPhone}
                  </span>
                  <input
                    type="tel"
                    inputMode="tel"
                    placeholder={t.kartaPhonePlaceholder}
                    value={kartaPhone}
                    onChange={(e) => {
                      setKartaPhone(e.target.value);
                      if (stepError) setStepError('');
                    }}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.gothram}</span>
                  <input
                    type="text"
                    list="sankalp-gothra-list"
                    placeholder={t.gothramPlaceholder}
                    value={gothram}
                    onChange={(e) => {
                      setGothram(e.target.value);
                      if (stepError) setStepError('');
                    }}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                  <datalist id="sankalp-gothra-list">
                    {GOTHRA_PRAVARA.map((g) => (
                      <option key={g.id} value={lang === 'ta' ? g.labelTa : g.labelEn} />
                    ))}
                  </datalist>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.nakshatram}</span>
                  <input
                    type="text"
                    list="sankalp-nakshatra-list"
                    placeholder={t.nakshatramPlaceholder}
                    value={nakshatram}
                    onChange={(e) => setNakshatram(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                  <datalist id="sankalp-nakshatra-list">
                    {NAKSHATRAS.map((n) => (
                      <option key={n.en} value={lang === 'ta' ? n.ta : n.en} />
                    ))}
                  </datalist>
                </label>
              </div>

              {matchedPravara && (
                <div className="rounded-xl bg-[#FBF4E4] border border-[#B8860B]/25 px-3.5 py-2 text-xs text-[#5C4924]">
                  <strong>{t.pravaraMatchLabel}</strong>{' '}
                  {lang === 'ta' ? matchedPravara.pravaraTa : matchedPravara.pravaraEn}
                </div>
              )}

              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  {t.addressLabel(cityDisplay)}
                </span>
                <input
                  type="text"
                  placeholder={t.addressPlaceholder}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (stepError) setStepError('');
                  }}
                  className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                    {t.jeerandhiLabel}
                  </span>
                  <input
                    type="text"
                    placeholder={t.jeerandhiPlaceholder}
                    value={jeerandhiNotes}
                    onChange={(e) => setJeerandhiNotes(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1 flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#B8860B]" />
                    {t.brahmanasLabel}
                  </span>
                  <select
                    value={brahmanaCount}
                    onChange={(e) => setBrahmanaCount(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  >
                    {[0, 1, 2, 3, 4, 5].map((cnt) => (
                      <option key={cnt} value={cnt}>
                        {t.brahmanaCountText(cnt)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 space-y-2.5">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-[#B8860B] shrink-0" />
                    <span className="text-sm font-medium text-[#1D1D1F]">{t.nriCheckLabel}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isNriBooking}
                    onChange={(e) => setIsNriBooking(e.target.checked)}
                    className="w-4 h-4 accent-[#9E1B1B]"
                  />
                </label>
                {isNriBooking && (
                  <input
                    type="text"
                    value={nriContact}
                    onChange={(e) => setNriContact(e.target.value)}
                    placeholder={t.nriPlaceholder}
                    className="w-full rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2 text-base sm:text-xs text-[#1D1D1F]"
                  />
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.ceremonyDate}</span>
                  <input
                    type="date"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.almanacTradition}</span>
                  <select
                    value={tradition}
                    onChange={(e) => setTradition(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  >
                    <option value="Vakkiya">{t.vakkiyaOpt}</option>
                    <option value="Drik">{t.drikOpt}</option>
                  </select>
                </label>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#6E6E73] mb-2">
                  {t.slotWindowLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {slotCards.map((s) => {
                    const selected = slotId === s.id;
                    const isExp = s.id === 'express';
                    const isSafe = s.safety.isSafe;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlotId(s.id)}
                        className={`text-left rounded-2xl p-3 border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                          selected
                            ? 'bg-[#1D1D1F] text-white border-[#1D1D1F] shadow-sm'
                            : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:border-[#B8860B]/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold leading-snug">{s.label}</span>
                          <Clock className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${selected ? 'text-[#E9C46A]' : 'text-[#86868B]'}`} />
                        </div>
                        {!isExp && (
                          <span
                            className={`inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                              isSafe
                                ? selected
                                  ? 'bg-emerald-500/20 text-emerald-200'
                                  : 'bg-emerald-50 text-emerald-800'
                                : selected
                                ? 'bg-amber-400/20 text-amber-200'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {isSafe ? t.slotSafePill : t.slotWarnPill}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {slotId !== 'express' && (
                <div
                  className={`rounded-2xl p-4 border text-xs sm:text-[13px] flex items-start gap-3 ${
                    slotSafety.isSafe
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  {slotSafety.isSafe ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold">
                      {slotSafety.isSafe
                        ? t.clearMuhurtham(cityDisplay, tradition === 'Vakkiya' ? t.vakkiyaOpt : t.drikOpt)
                        : t.cautionMuhurtham}
                    </p>
                    {slotSafety.warnings.length > 0 ? (
                      <p>
                        {slotSafety.warnings.join(' • ')}. {t.cautionAdvice}
                      </p>
                    ) : (
                      <p>
                        {t.safeDetail(
                          slotSafety.panchangam?.rahu.label,
                          slotSafety.panchangam?.yamagandam.label,
                          lang === 'ta'
                            ? slotSafety.panchangam?.lunar.pakshaTa
                            : slotSafety.panchangam?.lunar.paksha,
                          lang === 'ta'
                            ? slotSafety.panchangam?.lunar.tithiNameTa
                            : slotSafety.panchangam?.lunar.tithiName
                        )}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Samagri Checklist Without Prices */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-[#B8860B] shrink-0" />
                    <span className="text-sm font-semibold text-[#1D1D1F]">
                      {t.samagriChecklist(karmaLabel)}
                    </span>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E1B1B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeSamagri}
                      onChange={(e) => setIncludeSamagri(e.target.checked)}
                      className="accent-[#9E1B1B]"
                    />
                    {t.deliverKit}
                  </label>
                </div>

                {homePrepItems.length > 0 && (
                  <div className="rounded-xl bg-[#FBF9F5] border border-black/[0.06] p-3 space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#9E1B1B] flex items-center gap-1.5">
                      <Home className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.homePrepTitle}</span>
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#1D1D1F]">
                      {homePrepItems.map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#9E1B1B] mt-1.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <p className="text-[11px] font-semibold text-[#7A5400] mb-1.5">{t.kitItemsTitle}</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#6E6E73]">
                    {samagriItems.map((item) => (
                      <li key={item} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B8860B] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {includeSamagri && (
                  <p className="text-[11.5px] text-emerald-800 bg-emerald-50 rounded-xl px-3 py-2">
                    {t.samagriSource(zoneDisplay)}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white border border-black/[0.08] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.confirmSummaryHeading}</span>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-[#1D1D1F] pt-1">
                  <div className="flex justify-between gap-3 py-1 border-b border-black/[0.05]">
                    <span className="text-[#6E6E73]">{t.labelKarma}</span>
                    <span className="font-medium text-right">{karmaLabel}</span>
                  </div>
                  <div className="flex justify-between gap-3 py-1 border-b border-black/[0.05]">
                    <span className="text-[#6E6E73]">{t.receiptVadhyar.replace(':', '')}</span>
                    <span className="font-medium text-right">
                      {isAutoMatch ? t.autoAssignCardTitle : lang === 'ta' ? vadhyar.nameTa : vadhyar.name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 py-1 border-b border-black/[0.05]">
                    <span className="text-[#6E6E73]">{t.receiptKarta.replace(':', '')}</span>
                    <span className="font-medium text-right">
                      {kartaName} ({gothram})
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 py-1 border-b border-black/[0.05]">
                    <span className="text-[#6E6E73]">{t.kartaPhone.replace(' *', '')}</span>
                    <span className="font-medium text-right">{kartaPhone}</span>
                  </div>
                  <div className="flex justify-between gap-3 py-1 border-b border-black/[0.05]">
                    <span className="text-[#6E6E73]">{t.receiptDateSlot.replace(':', '')}</span>
                    <span className="font-medium text-right">
                      {dateStr} • {slotOptions.find((s) => s.id === slotId)?.label || slotId}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 py-1 border-b border-black/[0.05]">
                    <span className="text-[#6E6E73]">{t.brahmanasLabel}</span>
                    <span className="font-medium text-right">{t.brahmanaCountText(brahmanaCount)}</span>
                  </div>
                  <div className="flex justify-between gap-3 py-1">
                    <span className="text-[#6E6E73]">{t.receiptSamagri.replace(':', '')}</span>
                    <span className="font-medium text-right">
                      {includeSamagri ? t.samagriIncluded(karma.samagri.length) : t.samagriOwn}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#B8860B]/25 p-4 text-xs space-y-1">
                <p className="font-semibold text-[#1D1D1F]">{t.noPublicPriceTitle}</p>
                <p className="text-[#6E6E73] leading-relaxed">{t.noPublicPriceDesc}</p>
              </div>

              <div className="rounded-2xl bg-[#F5F2EB] p-4 text-xs text-[#5C4924] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B8860B]" />
                  {t.readyConfirm(kartaName, gothram)}
                </p>
                <p>{t.readySub}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-white px-5 sm:px-6 py-4 border-t border-black/[0.06] flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-black/[0.1] text-sm font-medium text-[#1D1D1F] hover:bg-black/[0.03] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.backBtn}
            </button>
          ) : (
            <span className="text-xs text-[#6E6E73] truncate">
              {sampradayamLabel} • {sutraLabel}
            </span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium cursor-pointer shrink-0"
            >
              {t.continueBtn}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalize}
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full bg-[#9E1B1B] hover:bg-[#7F1515] text-white text-sm font-medium shadow-sm cursor-pointer shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              {t.confirmBookingBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
