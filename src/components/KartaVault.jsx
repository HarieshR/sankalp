import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Printer,
  ChevronRight,
  Globe2,
  Save,
  Sparkles,
  Copy,
  PackageCheck,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  CalendarPlus,
  Home,
} from 'lucide-react';
import {
  SAMPRADAYAMS,
  SUTRAS,
  KARMA_CATALOG,
  GOTHRA_PRAVARA,
  NAKSHATRAS,
} from '../data/sankalpData';
import { buildIcsCalendarEvent } from '../utils/panchangam';

const CHECKLIST_STORAGE_KEY = 'sankalp_samagri_checks_v1';

function loadChecks() {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function KartaVault({
  lang,
  t,
  kartaProfile,
  onSaveProfile,
  bookings,
  onAdvanceBookingStage,
  onBrowseMarketplace,
}) {
  const [profile, setProfile] = useState(kartaProfile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedSankalp, setCopiedSankalp] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [openChecklistId, setOpenChecklistId] = useState(null);
  const [samagriChecks, setSamagriChecks] = useState(loadChecks);

  const matchedPravara = useMemo(() => {
    const g = (profile.gothram || '').trim().toLowerCase();
    if (!g) return null;
    return GOTHRA_PRAVARA.find(
      (item) =>
        item.labelEn.toLowerCase().includes(g) ||
        item.labelTa.includes((profile.gothram || '').trim()) ||
        g.includes(item.labelEn.toLowerCase())
    );
  }, [profile.gothram]);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile(profile);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const sankalpSummaryText = useMemo(() => {
    const sutraObj = SUTRAS.find((s) => s.id === profile.sutra);
    const sampObj = SAMPRADAYAMS.find((s) => s.id === profile.sampradayam);
    const pravaraStr = matchedPravara
      ? lang === 'ta'
        ? matchedPravara.pravaraTa
        : matchedPravara.pravaraEn
      : '-';

    if (lang === 'ta') {
      return [
        `சங்கல்பம் — குடும்ப குறிப்பு`,
        `கர்த்தா: ${profile.kartaName || '-'}`,
        `கோத்திரம்: ${profile.gothram || '-'}`,
        `பிரவரம்: ${pravaraStr}`,
        `நட்சத்திரம்: ${profile.nakshatram || '-'}`,
        `சம்பிரதாயம்: ${sampObj?.tamil || profile.sampradayam}`,
        `வேதம் & சூத்திரம்: ${sutraObj ? `${sutraObj.vedaTa} • ${sutraObj.labelTa}` : profile.sutra}`,
        `பஞ்சாங்கம்: ${profile.panchangam === 'Vakkiya' ? 'வாக்கிய பஞ்சாங்கம்' : 'திருக் கணித பஞ்சாங்கம்'}`,
        profile.jeerandhi ? `ஆசார குறிப்பு: ${profile.jeerandhi}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    }

    return [
      `Sankalp — Family Sankalpam Card`,
      `Karta: ${profile.kartaName || '-'}`,
      `Gothram: ${profile.gothram || '-'}`,
      `Pravara: ${pravaraStr}`,
      `Nakshatram: ${profile.nakshatram || '-'}`,
      `Sampradayam: ${sampObj?.label || profile.sampradayam}`,
      `Veda & Sutra: ${sutraObj ? `${sutraObj.veda} • ${sutraObj.label}` : profile.sutra}`,
      `Panchangam: ${profile.panchangam}`,
      profile.jeerandhi ? `Jeerandhi Notes: ${profile.jeerandhi}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [profile, matchedPravara, lang]);

  const handleCopySankalp = async () => {
    try {
      await navigator.clipboard.writeText(sankalpSummaryText);
      setCopiedSankalp(true);
      setTimeout(() => setCopiedSankalp(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleSamagriItem = (bookingId, idx) => {
    setSamagriChecks((prev) => {
      const curr = prev[bookingId] || {};
      const next = { ...prev, [bookingId]: { ...curr, [idx]: !curr[idx] } };
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const buildWhatsappUrl = (b) => {
    const title = lang === 'ta' && b.karmaTitleTa ? b.karmaTitleTa : b.karmaTitle;
    const vadhyarDisplay = lang === 'ta' && b.vadhyarNameTa ? b.vadhyarNameTa : b.vadhyarName;
    const text =
      lang === 'ta'
        ? `சங்கல்பம் முன்பதிவு (${b.id})\nகர்மா: ${title}\nபிரஹஸ்பதி: ${vadhyarDisplay}\nதேதி & நேரம்: ${b.dateStr} • ${b.slotLabel}\nகர்த்தா: ${b.kartaName} (${b.gothram})\nமுகவரி: ${b.address}\nசாமக்ரி: ${b.includeSamagri ? 'தொகுப்பு தேவை' : 'குடும்ப ஏற்பாடு'}`
        : `Sankalp Confirmation (${b.id})\nCeremony: ${title}\nVadhyar: ${vadhyarDisplay}\nDate & Slot: ${b.dateStr} • ${b.slotLabel}\nKarta: ${b.kartaName} (${b.gothram})\nAddress: ${b.address}\nSamagri: ${b.includeSamagri ? 'Kit Requested' : 'Family Arranged'}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const downloadBookingIcs = (b) => {
    const title = lang === 'ta' && b.karmaTitleTa ? b.karmaTitleTa : b.karmaTitle;
    const vadhyarDisplay = lang === 'ta' && b.vadhyarNameTa ? b.vadhyarNameTa : b.vadhyarName;
    const ics = buildIcsCalendarEvent({
      uid: `${b.id}@sankalp`,
      title: `Sankalp: ${title}`,
      description: `${vadhyarDisplay} • Karta: ${b.kartaName} (${b.gothram}) • ${b.slotLabel}`,
      location: b.address,
      dateStr: b.dateStr,
      startTime24: b.slotId || '06:30',
      durationMins: 120,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sankalp-${b.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 sm:space-y-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
          {t.vaultEyebrow}
        </p>
        <h2 className="mt-1.5 text-2xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
          {t.vaultTitle}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#6E6E73]">{t.vaultSub}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Family Profile + Quick Sankalpam Card */}
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleSave} className="apple-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                {t.familyVaultCard}
              </span>
              {savedNotice && (
                <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t.savedLocally}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.kartaName}</span>
                <input
                  type="text"
                  placeholder={t.kartaPlaceholder}
                  value={profile.kartaName}
                  onChange={(e) => setProfile({ ...profile, kartaName: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  {t.kartaPhone.replace(' *', '')}
                </span>
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder={t.kartaPhonePlaceholder}
                  value={profile.kartaPhone || ''}
                  onChange={(e) => setProfile({ ...profile, kartaPhone: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.gothram}</span>
                <input
                  type="text"
                  list="vault-gothra-list"
                  placeholder={t.gothramPlaceholder}
                  value={profile.gothram}
                  onChange={(e) => setProfile({ ...profile, gothram: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
                <datalist id="vault-gothra-list">
                  {GOTHRA_PRAVARA.map((g) => (
                    <option key={g.id} value={lang === 'ta' ? g.labelTa : g.labelEn} />
                  ))}
                </datalist>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.nakshatram}</span>
                <input
                  type="text"
                  list="vault-nakshatra-list"
                  placeholder={t.nakshatramPlaceholder}
                  value={profile.nakshatram}
                  onChange={(e) => setProfile({ ...profile, nakshatram: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
                <datalist id="vault-nakshatra-list">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  {t.labelSampradayam}
                </span>
                <select
                  value={profile.sampradayam}
                  onChange={(e) => setProfile({ ...profile, sampradayam: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                >
                  {SAMPRADAYAMS.filter((s) => s.id !== 'all').map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'ta' ? s.tamil : s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  {t.matrixSutra}
                </span>
                <select
                  value={profile.sutra}
                  onChange={(e) => setProfile({ ...profile, sutra: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                >
                  {SUTRAS.map((su) => (
                    <option key={su.id} value={su.id}>
                      {lang === 'ta' ? `${su.labelTa} (${su.vedaTa})` : `${su.id} (${su.veda})`}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  {t.matrixAlmanac}
                </span>
                <select
                  value={profile.panchangam}
                  onChange={(e) => setProfile({ ...profile, panchangam: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                >
                  <option value="Vakkiya">{t.vakkiyaOpt}</option>
                  <option value="Drik">{t.drikOpt}</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  {t.receiptAddress.replace(':', '')}
                </span>
                <input
                  type="text"
                  placeholder={t.addressPlaceholder}
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                {t.jeerandhiLabel}
              </span>
              <input
                type="text"
                placeholder={t.jeerandhiPlaceholder}
                value={profile.jeerandhi}
                onChange={(e) => setProfile({ ...profile, jeerandhi: e.target.value })}
                className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
              />
            </label>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {t.saveProfileBtn}
            </button>
          </form>

          {/* Copyable Family Sankalpam Reference Card */}
          <div className="apple-card rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#FBF4E4]/75 to-white border-[#B8860B]/25 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7A5400]">
                {t.sankalpCardTitle}
              </span>
              <button
                type="button"
                onClick={handleCopySankalp}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-black/[0.08] text-xs font-medium text-[#1D1D1F] hover:bg-[#FBF9F5] cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                {copiedSankalp ? t.sankalpCopied : t.sankalpCopyBtn}
              </button>
            </div>
            <pre className="text-xs text-[#1D1D1F] font-sans whitespace-pre-wrap leading-relaxed bg-white/80 rounded-2xl p-3.5 border border-black/[0.05]">
              {sankalpSummaryText}
            </pre>
          </div>
        </div>

        {/* Active & Past Bookings (Zero Public Prices + Interactive Samagri + WhatsApp Share) */}
        <div className="lg:col-span-7 space-y-4">
          {bookings.length === 0 ? (
            <div className="apple-card rounded-3xl p-8 sm:p-10 text-center space-y-3">
              <Sparkles className="w-7 h-7 text-[#B8860B] mx-auto" />
              <h3 className="text-lg font-semibold text-[#1D1D1F]">{t.noBookingsTitle}</h3>
              <p className="text-sm text-[#6E6E73] max-w-md mx-auto">{t.noBookingsSub}</p>
              <button
                type="button"
                onClick={onBrowseMarketplace}
                className="px-5 py-2.5 rounded-full bg-[#9E1B1B] text-white text-sm font-medium cursor-pointer"
              >
                {t.exploreVadhyarsBtn}
              </button>
            </div>
          ) : (
            bookings.map((b) => {
              const title = lang === 'ta' && b.karmaTitleTa ? b.karmaTitleTa : b.karmaTitle;
              const vadhyarDisplay = lang === 'ta' && b.vadhyarNameTa ? b.vadhyarNameTa : b.vadhyarName;
              const karmaObj = KARMA_CATALOG.find((k) => k.id === b.karmaId) || KARMA_CATALOG[0];
              const homePrepList = (lang === 'ta' ? karmaObj.homePrepTa : karmaObj.homePrep) || [];
              const samagriList = lang === 'ta' ? karmaObj.samagriTa : karmaObj.samagri;
              const checkedMap = samagriChecks[b.id] || {};
              const totalChecklistCount = homePrepList.length + samagriList.length;
              const checkedCount =
                homePrepList.filter((_, i) => Boolean(checkedMap[`prep-${i}`])).length +
                samagriList.filter((_, i) => Boolean(checkedMap[i])).length;
              const isChecklistOpen = openChecklistId === b.id;

              return (
                <div key={b.id} className="apple-card rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#9E1B1B]">{b.id}</span>
                        {b.isNriBooking && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#1B2A4A]/10 text-[#1B2A4A]">
                            <Globe2 className="w-3 h-3" /> {t.nriCare}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-[#1D1D1F] mt-0.5">{title}</h3>
                      <p className="text-xs text-[#6E6E73]">
                        {vadhyarDisplay} • {b.sampradayam} ({b.sutra}) • {b.dateStr}
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium">
                      {t.confirmedBadge}
                    </span>
                  </div>

                  {/* Live Milestone Stepper */}
                  <div className="rounded-2xl bg-[#FBF9F5] border border-black/[0.06] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1D1D1F]">
                        {t.statusPrefix} {t.stages[b.stageIndex] || t.stages[0]}
                      </span>
                      {b.stageIndex < t.stages.length - 1 && (
                        <button
                          type="button"
                          onClick={() => onAdvanceBookingStage(b.id)}
                          className="inline-flex items-center gap-1 font-medium text-[#9E1B1B] hover:underline cursor-pointer"
                        >
                          {t.nextMilestoneBtn} <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-5 gap-1.5">
                      {t.stages.map((stage, i) => (
                        <div key={stage} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              i <= b.stageIndex ? 'bg-[#9E1B1B]' : 'bg-black/[0.08]'
                            }`}
                          />
                          <p className="text-[10px] leading-tight text-[#6E6E73] hidden sm:block">
                            {stage}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Expandable Interactive Samagri Prep Checklist */}
                  <div className="rounded-2xl bg-white border border-black/[0.07] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenChecklistId(isChecklistOpen ? null : b.id)}
                      className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-medium text-[#1D1D1F] hover:bg-[#FBF9F5] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <PackageCheck className="w-4 h-4 text-[#B8860B]" />
                        {t.samagriToggleLabel}
                      </span>
                      <span className="inline-flex items-center gap-2 text-[#6E6E73]">
                        <span>{t.samagriProgress(checkedCount, totalChecklistCount)}</span>
                        {isChecklistOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </span>
                    </button>

                    {isChecklistOpen && (
                      <div className="px-4 pb-3.5 pt-2.5 border-t border-black/[0.05] space-y-3">
                        {homePrepList.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-[11px] font-semibold text-[#9E1B1B] flex items-center gap-1.5">
                              <Home className="w-3.5 h-3.5" />
                              <span>{t.homePrepTitle}</span>
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {homePrepList.map((item, idx) => (
                                <label key={item} className="flex items-start gap-2 text-xs text-[#1D1D1F] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(checkedMap[`prep-${idx}`])}
                                    onChange={() => toggleSamagriItem(b.id, `prep-${idx}`)}
                                    className="mt-0.5 rounded accent-[#9E1B1B]"
                                  />
                                  <span className={checkedMap[`prep-${idx}`] ? 'line-through text-[#86868B]' : ''}>
                                    {item}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold text-[#7A5400]">{t.kitItemsTitle}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {samagriList.map((item, idx) => (
                              <label key={item} className="flex items-start gap-2 text-xs text-[#1D1D1F] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(checkedMap[idx])}
                                  onChange={() => toggleSamagriItem(b.id, idx)}
                                  className="mt-0.5 rounded accent-[#9E1B1B]"
                                />
                                <span className={checkedMap[idx] ? 'line-through text-[#86868B]' : ''}>
                                  {item}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                    <span className="text-[#6E6E73]">
                      {t.kartaPrefix} <strong className="text-[#1D1D1F]">{b.kartaName}</strong> ({b.gothram})
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => downloadBookingIcs(b)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FBF9F5] border border-black/[0.08] text-[#5C4924] hover:border-[#B8860B]/45 font-medium cursor-pointer"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        {t.addToCalendarBtn}
                      </button>
                      <a
                        href={buildWhatsappUrl(b)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 font-medium"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {t.shareWhatsappBtn}
                      </a>
                      <button
                        type="button"
                        onClick={() => setActiveReceipt(b)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/[0.1] bg-white hover:bg-[#FBF9F5] font-medium text-[#1D1D1F] cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        {t.viewReceiptBtn}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Confirmation Sheet Modal (Zero Prices) */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-6 sm:p-7 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl border border-black/[0.08] space-y-5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-black/[0.08] pb-4 gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#9E1B1B]">
                  {t.receiptHeader}
                </p>
                <h4 className="text-xl font-semibold text-[#1D1D1F] mt-1">
                  {lang === 'ta' && activeReceipt.karmaTitleTa
                    ? activeReceipt.karmaTitleTa
                    : activeReceipt.karmaTitle}
                </h4>
                <p className="text-xs text-[#6E6E73]">
                  {t.referencePrefix} {activeReceipt.id}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium shrink-0">
                {t.confirmedBadge}
              </span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-[#1D1D1F]">
              <p>
                <strong>{t.receiptVadhyar}</strong>{' '}
                {lang === 'ta' && activeReceipt.vadhyarNameTa
                  ? activeReceipt.vadhyarNameTa
                  : activeReceipt.vadhyarName}
              </p>
              <p>
                <strong>{t.receiptLineage}</strong>{' '}
                {lang === 'ta' && activeReceipt.patashalaTa
                  ? activeReceipt.patashalaTa
                  : activeReceipt.patashala}
              </p>
              <p>
                <strong>{t.receiptKarta}</strong> {activeReceipt.kartaName} ({activeReceipt.gothram})
              </p>
              {activeReceipt.kartaPhone && (
                <p>
                  <strong>{t.kartaPhone.replace(' *', '')}:</strong> {activeReceipt.kartaPhone}
                </p>
              )}
              <p>
                <strong>{t.receiptDateSlot}</strong> {activeReceipt.dateStr} • {activeReceipt.slotLabel}
              </p>
              <p>
                <strong>{t.receiptAddress}</strong> {activeReceipt.address}
              </p>
              <p>
                <strong>{t.receiptSamagri}</strong>{' '}
                {activeReceipt.includeSamagri
                  ? t.samagriIncluded(activeReceipt.samagriCount)
                  : t.samagriOwn}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FBF9F5] p-3.5 text-xs text-[#5C4924] border border-black/[0.06]">
              {t.receiptDirectNote}
            </div>

            <div className="no-print flex flex-wrap items-center justify-end gap-2">
              <a
                href={buildWhatsappUrl(activeReceipt)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-medium"
              >
                <MessageCircle className="w-3.5 h-3.5" /> {t.shareWhatsappBtn}
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> {t.printBtn}
              </button>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="px-4 py-2 rounded-full border border-black/[0.1] text-xs font-medium text-[#1D1D1F] cursor-pointer"
              >
                {t.closeDialog}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
