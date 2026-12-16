import React, { useState } from 'react';
import { Lock, Save, Phone, MessageCircle, CheckCircle2, UserCheck } from 'lucide-react';
import { KARMA_CATALOG } from '../data/sankalpData';
import { UI_TEXT } from '../data/i18n';
import {
  upsertPractitionerParticular,
  updateBookingAssignmentAndStage,
} from '../lib/sankalpBackend';

export default function PractitionerConsole({ lang, ot, session, data, onRefresh }) {
  const publicT = UI_TEXT[lang] || UI_TEXT.ta;
  const account = data.account || session;
  const savedParticulars = data.particulars || {};
  const assignedBookings = data.assignedBookings || [];
  const openMaskedRequests = data.openMaskedRequests || [];

  const [tab, setTab] = useState('bookings');
  const [drafts, setDrafts] = useState(() => {
    const init = {};
    for (const k of KARMA_CATALOG) {
      const existing = savedParticulars[k.id];
      init[k.id] = existing || {
        dakshinaInr: '',
        withSamagriInr: '',
        sahayaCount: k.brahmanasRecommended || 0,
        enabled: true,
        notes: '',
      };
    }
    return init;
  });
  const [savedKarmaId, setSavedKarmaId] = useState(null);
  const [error, setError] = useState('');

  const handleRateSave = async (karmaId) => {
    setError('');
    try {
      await upsertPractitionerParticular(account.id, account.id, karmaId, drafts[karmaId]);
      setSavedKarmaId(karmaId);
      setTimeout(() => setSavedKarmaId(null), 2200);
      onRefresh();
    } catch (err) {
      setError(err.message || 'Unable to save rate.');
    }
  };

  const handleClaim = async (bookingId) => {
    setError('');
    try {
      await updateBookingAssignmentAndStage(account.id, bookingId, { claimBySelf: true });
      onRefresh();
    } catch (err) {
      setError(err.message || 'Unable to claim request.');
    }
  };

  const handleAdvance = async (b) => {
    setError('');
    try {
      await updateBookingAssignmentAndStage(account.id, b.id, {
        stageIndex: Math.min(4, (b.stageIndex || 0) + 1),
      });
      onRefresh();
    } catch (err) {
      setError(err.message || 'Unable to update booking stage.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {Object.entries(ot.pracTabs).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                tab === key
                  ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                  : 'bg-white text-[#1D1D1F] border-black/[0.08]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#6E6E73]">
          {account.sampradayam} • {account.veda} ({account.sutra})
        </span>
      </div>

      {error && (
        <div className="rounded-2xl bg-[#9E1B1B]/10 border border-[#9E1B1B]/25 px-4 py-2.5 text-xs text-[#9E1B1B]">
          {error}
        </div>
      )}

      {/* TAB 1: My Assigned Ceremonies & Masked Open City Requests */}
      {tab === 'bookings' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#1D1D1F] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#9E1B1B]" />
              {ot.assignedBookingsTitle}
            </h3>

            {assignedBookings.length === 0 ? (
              <div className="apple-card rounded-3xl p-6 text-xs sm:text-sm text-[#6E6E73]">
                {lang === 'ta'
                  ? 'இன்னும் உங்களுக்கு நேரடி சடங்குகள் நியமிக்கப்படவில்லை. கீழே உள்ள நகரக் கோரிக்கைகளை ஏற்கலாம்.'
                  : 'No assigned ceremonies yet. You can accept an open request in your city below.'}
              </div>
            ) : (
              assignedBookings.map((b) => (
                <div key={b.id} className="apple-card rounded-3xl p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#9E1B1B]">{b.id}</span>
                      <h4 className="text-base font-semibold text-[#1D1D1F]">
                        {lang === 'ta' ? b.karmaTitleTa : b.karmaTitle}
                      </h4>
                      <p className="text-xs text-[#6E6E73]">
                        {b.dateStr} • {b.slotLabel}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium">
                      {publicT.stages[b.stageIndex] || b.status}
                    </span>
                  </div>

                  {/* Full Basic Customer Details */}
                  <div className="rounded-2xl bg-[#FBF9F5] border border-black/[0.06] p-4 space-y-1.5 text-xs text-[#1D1D1F]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E1B1B]">
                      {ot.customerDetailsHeading}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <p><strong>Karta:</strong> {b.kartaName} ({b.gothram})</p>
                      <p><strong>Nakshatram:</strong> {b.nakshatram || '-'}</p>
                      <p><strong>Phone:</strong> {b.kartaPhone || '-'}</p>
                      <p><strong>Samagri:</strong> {b.includeSamagri ? 'Include Kit' : 'Family Arranged'} • Brahmanas +{b.brahmanaCount || 0}</p>
                      <p className="sm:col-span-2"><strong>Address:</strong> {b.address}</p>
                      {b.jeerandhiNotes && <p className="sm:col-span-2"><strong>Jeerandhi:</strong> {b.jeerandhiNotes}</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {b.kartaPhone ? (
                      <div className="flex gap-2">
                        <a
                          href={`tel:${b.kartaPhone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-black/[0.1] bg-white text-xs font-medium"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                        <a
                          href={`https://wa.me/${b.kartaPhone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-medium"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                      </div>
                    ) : (
                      <span />
                    )}

                    {b.stageIndex < 4 && (
                      <button
                        type="button"
                        onClick={() => handleAdvance(b)}
                        className="px-4 py-2 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
                      >
                        {ot.markNextStage}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {openMaskedRequests.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#1D1D1F]">{ot.openRequestsTitle}</h3>
              {openMaskedRequests.map((b) => (
                <div key={b.id} className="apple-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-sm text-[#1D1D1F]">
                      {b.id} • {lang === 'ta' ? b.karmaTitleTa : b.karmaTitle}
                    </p>
                    <p className="text-[#6E6E73]">
                      {b.dateStr} • {b.slotLabel} • Gothram: {b.gothram}
                    </p>
                    <p className="text-[#6E6E73]">{b.address}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleClaim(b.id)}
                    className="px-4 py-2 rounded-full bg-[#9E1B1B] text-white text-xs font-medium cursor-pointer shrink-0"
                  >
                    {ot.acceptClaimBtn}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Private Particulars Rate Card */}
      {tab === 'rates' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FBF4E4] border border-[#B8860B]/30 px-4 py-3 text-xs text-[#5C4924] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#B8860B] shrink-0" />
            <span>{ot.pracPricePrivateNotice}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {KARMA_CATALOG.map((k) => {
              const row = drafts[k.id] || {};
              return (
                <div key={k.id} className="apple-card rounded-3xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#9E1B1B]">
                        {lang === 'ta' ? k.categoryTa : k.category}
                      </span>
                      <h4 className="text-sm font-semibold text-[#1D1D1F]">
                        {lang === 'ta' ? k.tamil : k.title}
                      </h4>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(row.enabled)}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [k.id]: { ...row, enabled: e.target.checked } })
                      }
                      className="accent-[#9E1B1B] mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-xs">
                    <label className="block">
                      <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.baseDakshinaLabel}</span>
                      <input
                        type="number"
                        min="0"
                        value={row.dakshinaInr}
                        onChange={(e) =>
                          setDrafts({ ...drafts, [k.id]: { ...row, dakshinaInr: e.target.value } })
                        }
                        placeholder="0"
                        className="w-full rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.withSamagriLabel}</span>
                      <input
                        type="number"
                        min="0"
                        value={row.withSamagriInr}
                        onChange={(e) =>
                          setDrafts({ ...drafts, [k.id]: { ...row, withSamagriInr: e.target.value } })
                        }
                        placeholder="0"
                        className="w-full rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.sahayaReqLabel}</span>
                      <input
                        type="number"
                        min="0"
                        max="15"
                        value={row.sahayaCount}
                        onChange={(e) =>
                          setDrafts({ ...drafts, [k.id]: { ...row, sahayaCount: e.target.value } })
                        }
                        className="w-full rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-2.5 py-1.5"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <input
                      type="text"
                      value={row.notes || ''}
                      onChange={(e) =>
                        setDrafts({ ...drafts, [k.id]: { ...row, notes: e.target.value } })
                      }
                      placeholder={lang === 'ta' ? 'குறிப்பு (எ.கா. சாமக்ரி / பிராமணர் விவரம்)' : 'Notes (Samagri / Sahaya details)'}
                      className="flex-1 rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRateSave(k.id)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer shrink-0"
                    >
                      {savedKarmaId === k.id ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                          {ot.savedTag}
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          {ot.saveRateBtn}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
