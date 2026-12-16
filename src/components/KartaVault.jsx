import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Printer,
  ChevronRight,
  Globe2,
  Save,
  Sparkles,
} from 'lucide-react';
import { SAMPRADAYAMS, SUTRAS } from '../data/sankalpData';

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
  const [activeReceipt, setActiveReceipt] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile(profile);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Karta Profile */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 apple-card rounded-3xl p-5 sm:p-6 space-y-4 h-fit"
        >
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
              <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.gothram}</span>
              <input
                type="text"
                placeholder={t.gothramPlaceholder}
                value={profile.gothram}
                onChange={(e) => setProfile({ ...profile, gothram: e.target.value })}
                className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#6E6E73] mb-1">{t.nakshatram}</span>
              <input
                type="text"
                placeholder={t.nakshatramPlaceholder}
                value={profile.nakshatram}
                onChange={(e) => setProfile({ ...profile, nakshatram: e.target.value })}
                className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-base sm:text-sm text-[#1D1D1F]"
              />
            </label>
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          </div>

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

        {/* Active & Past Bookings (No Prices) */}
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

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                    <span className="text-[#6E6E73]">
                      {t.kartaPrefix} <strong className="text-[#1D1D1F]">{b.kartaName}</strong> ({b.gothram})
                    </span>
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
                <strong>{t.receiptPatashala}</strong>{' '}
                {lang === 'ta' && activeReceipt.patashalaTa
                  ? activeReceipt.patashalaTa
                  : activeReceipt.patashala}
              </p>
              <p>
                <strong>{t.receiptKarta}</strong> {activeReceipt.kartaName} ({activeReceipt.gothram})
              </p>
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

            <div className="no-print flex items-center justify-end gap-2">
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
