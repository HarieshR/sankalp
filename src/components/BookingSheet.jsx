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
} from 'lucide-react';
import { CITIES, KARMA_CATALOG } from '../data/sankalpData';
import { checkSlotSafety } from '../utils/panchangam';
import { calculateSplitSettlement, formatInr } from '../utils/gstSplit';

const SLOT_OPTIONS = [
  { id: '06:00', label: '06:00 AM — Early Pratah Tharpanam / Puja (60 mins)', duration: 60 },
  { id: '06:30', label: '06:30 AM — Sunrise Shubha Lagnam (150 mins)', duration: 150 },
  { id: '09:30', label: '09:30 AM — Sangava / Mid-Morning Window (120 mins)', duration: 120 },
  { id: '16:30', label: '04:30 PM — Sayam Sandhya Window (90 mins)', duration: 90 },
  { id: 'express', label: 'Immediate Express Dispatch (Within 90–150 mins)', duration: 120 },
];

export default function BookingSheet({
  vadhyar,
  initialKarma,
  isExpressDefault,
  kartaProfile,
  onClose,
  onConfirmBooking,
}) {
  const [step, setStep] = useState(1);
  const [karmaId, setKarmaId] = useState(initialKarma?.id || KARMA_CATALOG[0].id);
  const [kartaName, setKartaName] = useState(kartaProfile.kartaName || 'Sri Hariharan V.');
  const [gothram, setGothram] = useState(kartaProfile.gothram || 'Koushika');
  const [nakshatram, setNakshatram] = useState(kartaProfile.nakshatram || 'Punarvasu');
  const [jeerandhiNotes, setJeerandhiNotes] = useState(kartaProfile.jeerandhi || 'No onion/garlic; Vakkiya Sankalpam');
  const [isNriBooking, setIsNriBooking] = useState(Boolean(kartaProfile.isNri));
  const [nriContact, setNriContact] = useState(kartaProfile.nriLocation || 'San Jose, CA • WhatsApp Updates');
  const [address, setAddress] = useState(
    kartaProfile.address || 'Flat 4B, Kapaleeshwarar Enclave, Mylapore, Chennai 600004'
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const [dateStr, setDateStr] = useState(todayIso);
  const [slotId, setSlotId] = useState(isExpressDefault ? 'express' : '06:00');
  const [tradition, setTradition] = useState(vadhyar.panchangam[0] || 'Vakkiya');
  const [includeSamagri, setIncludeSamagri] = useState(true);

  const karma = useMemo(
    () => KARMA_CATALOG.find((k) => k.id === karmaId) || KARMA_CATALOG[0],
    [karmaId]
  );

  const city = useMemo(
    () => CITIES.find((c) => c.id === vadhyar.cityId) || CITIES[0],
    [vadhyar.cityId]
  );

  const slotSafety = useMemo(() => {
    if (slotId === 'express') {
      return { isSafe: true, warnings: [], panchangam: null };
    }
    const slotObj = SLOT_OPTIONS.find((s) => s.id === slotId) || SLOT_OPTIONS[0];
    return checkSlotSafety(dateStr, slotObj.id, slotObj.duration, city, tradition);
  }, [dateStr, slotId, city, tradition]);

  const split = useMemo(
    () =>
      calculateSplitSettlement({
        dakshina: karma.dakshina,
        platformFee: karma.platformFee,
        samagriPrice: karma.samagriPrice,
        includeSamagri,
      }),
    [karma, includeSamagri]
  );

  const handleFinalize = () => {
    const booking = {
      id: `SKP-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      vadhyarId: vadhyar.id,
      vadhyarName: vadhyar.name,
      patashala: vadhyar.patashala,
      sampradayam: vadhyar.sampradayam,
      veda: vadhyar.veda,
      sutra: vadhyar.sutra,
      karmaTitle: karma.title,
      dateStr,
      slotLabel: SLOT_OPTIONS.find((s) => s.id === slotId)?.label || slotId,
      tradition,
      kartaName,
      gothram,
      nakshatram,
      jeerandhiNotes,
      isNriBooking,
      nriContact: isNriBooking ? nriContact : null,
      address,
      includeSamagri,
      samagriCount: karma.samagri.length,
      split,
      stageIndex: 1, // 0: Requested, 1: Vadhyar Confirmed, 2: Samagri Ready, 3: En Route, 4: Completed
    };
    onConfirmBooking(booking);
  };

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
        <div className="bg-white px-6 py-4 border-b border-black/[0.06] flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E1B1B]">
              Step {step} of 3 • Sankalp Reservation
            </p>
            <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F] truncate">
              {vadhyar.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/[0.05] hover:bg-black/[0.1] flex items-center justify-center text-[#1D1D1F] cursor-pointer"
            aria-label="Close booking dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-2">
            {['1. Karta & Karma', '2. Muhurtham & Samagri', '3. Split Dakshina'].map((label, idx) => {
              const active = step === idx + 1;
              const done = step > idx + 1;
              return (
                <div
                  key={label}
                  className={`rounded-xl px-3 py-2 text-center text-xs font-medium border transition-colors ${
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
              <label className="block">
                <span className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                  Select Karma / Ceremony
                </span>
                <select
                  value={karmaId}
                  onChange={(e) => setKarmaId(e.target.value)}
                  className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#1D1D1F]"
                >
                  {KARMA_CATALOG.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.title} — {k.duration} ({formatInr(k.dakshina)})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Karta Name</span>
                  <input
                    type="text"
                    value={kartaName}
                    onChange={(e) => setKartaName(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Gothram</span>
                  <input
                    type="text"
                    value={gothram}
                    onChange={(e) => setGothram(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Janma Nakshatram</span>
                  <input
                    type="text"
                    value={nakshatram}
                    onChange={(e) => setNakshatram(e.target.value)}
                    className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  Ceremony Address ({city.name})
                </span>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  Acharam / Jeerandhi Notes (Auto-shared with Vadhyar)
                </span>
                <input
                  type="text"
                  value={jeerandhiNotes}
                  onChange={(e) => setJeerandhiNotes(e.target.value)}
                  className="w-full min-h-[44px] rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
                />
              </label>

              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 space-y-2.5">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-[#B8860B]" />
                    <span className="text-sm font-medium text-[#1D1D1F]">
                      NRI / Outstation Booking for Parents
                    </span>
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
                    placeholder="Overseas city & WhatsApp/email for live milestones"
                    className="w-full rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2 text-xs text-[#1D1D1F]"
                  />
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Ceremony Date</span>
                  <input
                    type="date"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    className="w-full rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-sm text-[#1D1D1F]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Almanac Tradition</span>
                  <select
                    value={tradition}
                    onChange={(e) => setTradition(e.target.value)}
                    className="w-full rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2 text-sm text-[#1D1D1F]"
                  >
                    <option value="Vakkiya">Vakkiya Panchangam</option>
                    <option value="Drik">Drik Ganita Panchangam</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                  Muhurtham / Dispatch Window
                </span>
                <select
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-black/[0.1] px-3.5 py-2.5 text-sm text-[#1D1D1F]"
                >
                  {SLOT_OPTIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>

              {/* Dynamic Muhurtha Safety Alert */}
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
                        ? `Clear Muhurtham in ${city.name} (${tradition})`
                        : 'Muhurtham Caution — Rahu / Yamagandam Overlap'}
                    </p>
                    {slotSafety.warnings.length > 0 ? (
                      <p>{slotSafety.warnings.join(' • ')}. Consider choosing an earlier or later slot for Shubha Karmas.</p>
                    ) : (
                      <p>
                        Avoids Rahu Kalam ({slotSafety.panchangam?.rahu.label}) & Yamagandam (
                        {slotSafety.panchangam?.yamagandam.label}). Tithi:{' '}
                        {slotSafety.panchangam?.lunar.paksha} {slotSafety.panchangam?.lunar.tithiName}.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Automated Samagri Checklist & Hyperlocal Kit */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-[#B8860B]" />
                    <span className="text-sm font-semibold text-[#1D1D1F]">
                      {karma.title} Samagri Checklist
                    </span>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E1B1B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeSamagri}
                      onChange={(e) => setIncludeSamagri(e.target.checked)}
                      className="accent-[#9E1B1B]"
                    />
                    Deliver Kit (+{formatInr(karma.samagriPrice)})
                  </label>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#6E6E73]">
                  {karma.samagri.map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B8860B]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {includeSamagri && (
                  <p className="text-[11.5px] text-emerald-800 bg-emerald-50 rounded-xl px-3 py-2">
                    Sourced fresh from verified Vaidika stores in {city.zones[0]} & delivered 2 hours prior.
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
                  <span>GST-Optimized Split Settlement (Notification No. 12/2017)</span>
                </div>

                <div className="space-y-2.5 text-sm pt-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#1D1D1F]">
                        Vadhyar Dakshina (Direct UPI to {vadhyar.initials})
                      </p>
                      <p className="text-[11.5px] text-emerald-700">
                        100% exempt from GST — flows directly to the Bruhaspathi
                      </p>
                    </div>
                    <span className="font-semibold text-[#1D1D1F]">{formatInr(split.directDakshina)}</span>
                  </div>

                  {includeSamagri && (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-[#1D1D1F]">Hyperlocal Samagri Kit</p>
                        <p className="text-[11.5px] text-[#6E6E73]">Packed & delivered prior to arrival</p>
                      </div>
                      <span className="font-medium text-[#1D1D1F]">{formatInr(split.samagriTotal)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#1D1D1F]">Sankalp Seva & Coordination Fee</p>
                      <p className="text-[11.5px] text-[#6E6E73]">
                        Platform tech facilitation + 18% GST ({formatInr(split.techFeeGst)}) applied only here
                      </p>
                    </div>
                    <span className="font-medium text-[#1D1D1F]">{formatInr(split.platformTotal)}</span>
                  </div>

                  <div className="pt-3 border-t border-black/[0.08] flex items-center justify-between text-base font-semibold text-[#1D1D1F]">
                    <span>Total Sankalp Value</span>
                    <span>{formatInr(split.grandTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F2EB] p-4 text-xs text-[#5C4924] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B8860B]" />
                  Ready to Confirm for {kartaName} ({gothram} Gothram)
                </p>
                <p>
                  You will receive a live dispatch milestone tracker and a downloadable Digital Seva &
                  Dakshina Receipt in your Karta Vault.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-white px-6 py-4 border-t border-black/[0.06] flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-black/[0.1] text-sm font-medium text-[#1D1D1F] hover:bg-black/[0.03] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <span className="text-xs text-[#6E6E73]">
              {vadhyar.sampradayam} • {vadhyar.sutra} Sutra
            </span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium cursor-pointer"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalize}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#9E1B1B] hover:bg-[#7F1515] text-white text-sm font-medium shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirm Sankalp & Generate Receipt
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
