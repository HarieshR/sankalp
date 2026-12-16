import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  UserPlus,
  Coins,
  KeyRound,
  Ban,
  Copy,
  Sparkles,
  FileText,
  Lock,
  MessageCircle,
} from 'lucide-react';
import { CITIES, KARMA_CATALOG } from '../data/sankalpData';
import { UI_TEXT } from '../data/i18n';
import {
  OPS_ROLES,
  generateInviteCode,
  updateAccountGovernance,
  updateBookingAssignmentAndStage,
  settleLedgerPayout,
  seedSandboxRosterForTesting,
} from '../lib/sankalpBackend';

function formatInr(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

export default function SuperAdminConsole({ lang, ot, session, data, onRefresh }) {
  const [tab, setTab] = useState('bookings');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [inviteRole, setInviteRole] = useState(OPS_ROLES.MANAGER);
  const [inviteMgrId, setInviteMgrId] = useState('');
  const [inviteUses, setInviteUses] = useState(5);
  const [quoteEdits, setQuoteEdits] = useState({});
  const [utrEdits, setUtrEdits] = useState({});
  const [bookingFilter, setBookingFilter] = useState('all');
  const publicT = UI_TEXT[lang] || UI_TEXT.ta;

  const accounts = data.accounts || [];
  const bookings = data.bookings || [];
  const ledger = data.ledger || [];
  const managers = accounts.filter((a) => a.role === OPS_ROLES.MANAGER);
  const practitioners = accounts.filter((a) =>
    [OPS_ROLES.SUBHA_VADHYAR, OPS_ROLES.APARA_VADHYAR].includes(a.role)
  );
  const brahmanas = accounts.filter((a) => a.role === OPS_ROLES.BRAHMANA);

  const pendingCount = accounts.filter((a) => a.status === 'pending').length;
  const pendingComm = ledger.filter((l) => l.payoutStatus !== 'paid').reduce((s, l) => s + l.commissionAmountInr, 0);
  const paidComm = ledger.filter((l) => l.payoutStatus === 'paid').reduce((s, l) => s + l.commissionAmountInr, 0);

  const runAction = async (fn, successMsg) => {
    setError('');
    setNotice('');
    try {
      const res = await fn();
      if (typeof successMsg === 'function') {
        const msg = successMsg(res);
        if (msg) setNotice(msg);
      } else if (successMsg) {
        setNotice(successMsg);
      }
      onRefresh();
    } catch (e) {
      setError(e.message || 'Operation failed');
    }
  };

  const getSuggestedQuote = (pracId, karmaId, includeSamagri) => {
    const rate = data.particulars?.[pracId]?.[karmaId];
    if (!rate) return '';
    return includeSamagri ? rate.withSamagriInr || rate.dakshinaInr || '' : rate.dakshinaInr || '';
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: lang === 'ta' ? 'மொத்த முன்பதிவுகள்' : 'Total Bookings', val: bookings.length },
          { label: lang === 'ta' ? 'அனுமதி காத்திருப்பு' : 'Pending Approvals', val: pendingCount },
          { label: lang === 'ta' ? 'வாத்தியார் & பிராமணர்கள்' : 'Vadhyars & Brahmanas', val: practitioners.length + brahmanas.length },
          { label: lang === 'ta' ? 'நிலுவை கமிஷன்' : 'Pending Commission', val: formatInr(pendingComm) },
          { label: lang === 'ta' ? 'வழங்கப்பட்ட கமிஷன்' : 'Paid Out', val: formatInr(paidComm) },
        ].map((card) => (
          <div key={card.label} className="apple-card rounded-2xl p-4">
            <p className="text-[11px] font-medium text-[#6E6E73]">{card.label}</p>
            <p className="mt-1 text-xl font-semibold text-[#1D1D1F]">{card.val}</p>
          </div>
        ))}
      </div>

      {/* Security Guardrail + Optional Sandbox Seed */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 px-4 py-3 text-xs text-emerald-900">
        <span className="inline-flex items-center gap-2 font-medium">
          <Lock className="w-4 h-4 text-emerald-700" />
          {ot.publicPriceGuardOn}
        </span>
        {accounts.length <= 1 && (
          <button
            type="button"
            onClick={() =>
              runAction(
                () => seedSandboxRosterForTesting(session.id),
                (res) => (res?.samplePin ? `${ot.seedDemoDone} (Temp PIN: ${res.samplePin})` : ot.seedDemoDone)
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D49B27]" />
            {ot.seedDemoBtn}
          </button>
        )}
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-2xl bg-[#9E1B1B]/10 border border-[#9E1B1B]/25 px-4 py-2.5 text-xs font-medium text-[#9E1B1B]">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(ot.saTabs).map(([key, label]) => (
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

      {/* TAB 1: Bookings Dispatch & Assignment */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: `${ot.bookingFilterAll} (${bookings.length})` },
                {
                  id: 'unassigned',
                  label: `${ot.bookingFilterUnassigned} (${bookings.filter((x) => !x.assignedPractitionerId && x.stageIndex < 4).length})`,
                },
                {
                  id: 'active',
                  label: `${ot.bookingFilterActive} (${bookings.filter((x) => x.stageIndex < 4).length})`,
                },
                {
                  id: 'settled',
                  label: `${ot.bookingFilterSettled} (${bookings.filter((x) => x.stageIndex >= 4).length})`,
                },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBookingFilter(f.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium border cursor-pointer transition-all ${
                    bookingFilter === f.id
                      ? 'bg-[#9E1B1B] text-white border-[#9E1B1B]'
                      : 'bg-white text-[#6E6E73] border-black/[0.08] hover:text-[#1D1D1F]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {bookings.length === 0 ? (
            <div className="apple-card rounded-3xl p-8 text-center text-sm text-[#6E6E73]">
              {lang === 'ta'
                ? 'இதுவரை பொதுத் தளத்தில் முன்பதிவுகள் இல்லை. முகப்புப் பக்கத்தில் ஒரு சோதனை முன்பதிவு செய்தால் உடனடியாக இங்கே தெரியும்.'
                : 'No customer bookings yet. Submit a test reservation from the public site and it will appear here immediately.'}
            </div>
          ) : (
            bookings
              .filter((b) => {
                if (bookingFilter === 'unassigned') return !b.assignedPractitionerId && b.stageIndex < 4;
                if (bookingFilter === 'active') return b.stageIndex < 4;
                if (bookingFilter === 'settled') return b.stageIndex >= 4;
                return true;
              })
              .map((b) => {
              const assignedPracId = b.assignedPractitionerId || '';
              const assignedPrac = practitioners.find((p) => p.id === assignedPracId);
              const suggested = getSuggestedQuote(assignedPracId, b.karmaId, b.includeSamagri);
              const quoteVal = quoteEdits[b.id] ?? b.agreedAmountInr ?? suggested ?? '';
              const refMgr = accounts.find((a) => a.id === b.referringManagerId);
              const cityLabel = CITIES.find((c) => c.id === b.cityId)?.name || b.cityId;
              const waDispatchText = encodeURIComponent(
                `Sankalp Dispatch ${b.id}\n` +
                  `Karma: ${b.karmaTitle} (${b.karmaTitleTa})\n` +
                  `Date: ${b.dateStr} | Slot: ${b.slotLabel}\n` +
                  `Karta: ${b.kartaName} (${b.gothram}) • Nakshatram: ${b.nakshatram || '-'}\n` +
                  `Phone: ${b.kartaPhone || '-'}\n` +
                  `City/Address: ${cityLabel} - ${b.address}\n` +
                  `Samagri: ${b.includeSamagri ? 'Bring Kit' : 'Karta Own'} | Brahmanas: +${b.brahmanaCount || 0}` +
                  (quoteVal ? `\nSettled Dakshina: Rs.${quoteVal}` : '')
              );
              const waPhoneDigits = assignedPrac?.phone?.replace(/\D/g, '');
              const waUrl =
                waPhoneDigits && waPhoneDigits.length === 10
                  ? `https://wa.me/91${waPhoneDigits}?text=${waDispatchText}`
                  : `https://wa.me/?text=${waDispatchText}`;

              return (
                <div key={b.id} className="apple-card rounded-3xl p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#9E1B1B]">{b.id}</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-black/[0.05]">
                          {publicT.stages[b.stageIndex] || b.status}
                        </span>
                        {refMgr && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FBF4E4] text-[#7A5400]">
                            Ref: {refMgr.fullNameEn} ({(refMgr.commissionBps / 100).toFixed(1)}%)
                          </span>
                        )}
                      </div>
                      <h4 className="text-base sm:text-lg font-semibold text-[#1D1D1F] mt-1">
                        {lang === 'ta' ? b.karmaTitleTa : b.karmaTitle}
                      </h4>
                      <p className="text-xs text-[#6E6E73]">
                        {b.dateStr} • {b.slotLabel} • {CITIES.find((c) => c.id === b.cityId)?.name || b.cityId}
                      </p>
                    </div>
                  </div>

                  {/* Basic Customer Details Box */}
                  <div className="rounded-2xl bg-[#FBF9F5] border border-black/[0.06] p-3.5 text-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    <p><strong>Karta:</strong> {b.kartaName} ({b.gothram})</p>
                    <p><strong>Phone / WhatsApp:</strong> {b.kartaPhone || '-'}</p>
                    <p><strong>Nakshatram:</strong> {b.nakshatram || '-'}</p>
                    <p className="sm:col-span-2"><strong>Address:</strong> {b.address}</p>
                    <p><strong>Samagri:</strong> {b.includeSamagri ? 'Include Kit' : 'Own'} • Brahmanas: +{b.brahmanaCount || 0}</p>
                    {b.jeerandhiNotes && <p className="sm:col-span-3"><strong>Jeerandhi:</strong> {b.jeerandhiNotes}</p>}
                  </div>

                  {/* Dispatch & Quote Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
                    <label className="sm:col-span-4 block">
                      <span className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                        {ot.assignVadhyar}
                      </span>
                      <select
                        value={assignedPracId}
                        onChange={(e) =>
                          runAction(() =>
                            updateBookingAssignmentAndStage(session.id, b.id, {
                              assignedPractitionerId: e.target.value,
                            })
                          )
                        }
                        className="w-full min-h-[40px] rounded-xl bg-white border border-black/[0.1] px-3 py-1.5 text-xs text-[#1D1D1F]"
                      >
                        <option value="">{ot.unassigned}</option>
                        {practitioners.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.fullNameEn} ({p.role === OPS_ROLES.APARA_VADHYAR ? 'Apara' : 'Subha'})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="sm:col-span-3 block">
                      <span className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                        {ot.agreedQuoteLabel}
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={quoteVal}
                        onChange={(e) => setQuoteEdits({ ...quoteEdits, [b.id]: e.target.value })}
                        placeholder="e.g. 11000"
                        className="w-full min-h-[40px] rounded-xl bg-white border border-black/[0.1] px-3 py-1.5 text-xs text-[#1D1D1F]"
                      />
                    </label>

                    <div className="sm:col-span-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () =>
                              updateBookingAssignmentAndStage(session.id, b.id, {
                                agreedAmountInr: quoteVal === '' ? 0 : Number(quoteVal),
                              }),
                            'Updated quote'
                          )
                        }
                        className="px-3.5 py-2 rounded-full border border-black/[0.1] bg-white text-xs font-medium cursor-pointer"
                      >
                        {ot.saveDispatchBtn}
                      </button>

                      {b.stageIndex < 4 && (
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() =>
                              updateBookingAssignmentAndStage(session.id, b.id, {
                                stageIndex: b.stageIndex + 1,
                                agreedAmountInr: quoteVal === '' ? b.agreedAmountInr : Number(quoteVal),
                              })
                            )
                          }
                          className="px-3.5 py-2 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
                        >
                          {b.stageIndex === 3 ? ot.completeSettle : ot.markNextStage}
                        </button>
                      )}

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium hover:bg-emerald-100"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {ot.whatsappDispatchBtn}
                      </a>
                    </div>
                  </div>

                  {brahmanas.length > 0 && (
                    <div className="pt-2 border-t border-black/[0.05] flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-[11px] font-medium text-[#6E6E73]">
                        {lang === 'ta' ? 'சஹாய பிராமணர்கள்:' : 'Assign Brahmanas:'}
                      </span>
                      {brahmanas.map((brm) => {
                        const checked = (b.assignedBrahmanaIds || []).includes(brm.id);
                        return (
                          <label
                            key={brm.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border cursor-pointer ${
                              checked
                                ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                                : 'bg-[#FBF9F5] text-[#1D1D1F] border-black/[0.08]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const cur = new Set(b.assignedBrahmanaIds || []);
                                if (e.target.checked) cur.add(brm.id);
                                else cur.delete(brm.id);
                                runAction(() =>
                                  updateBookingAssignmentAndStage(session.id, b.id, {
                                    assignedBrahmanaIds: Array.from(cur),
                                  })
                                );
                              }}
                              className="sr-only"
                            />
                            <span>{brm.fullNameEn}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: Team Governance, Referral Attribution, Commission % & Invites */}
      {tab === 'team' && (
        <div className="space-y-6">
          {/* Invite Generator */}
          <div className="apple-card rounded-3xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#1D1D1F] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#B8860B]" />
              {ot.createInviteTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <label className="block">
                <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.roleSelectLabel}</span>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
                >
                  <option value={OPS_ROLES.MANAGER}>{ot.roleNames.manager}</option>
                  <option value={OPS_ROLES.SUBHA_VADHYAR}>{ot.roleNames.subha_vadhyar}</option>
                  <option value={OPS_ROLES.APARA_VADHYAR}>{ot.roleNames.apara_vadhyar}</option>
                  <option value={OPS_ROLES.BRAHMANA}>{ot.roleNames.brahmana}</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-[11px] text-[#6E6E73] mb-1">
                  {lang === 'ta' ? 'பரிந்துரை மேலாளர் (விருப்பம்)' : 'Link Manager Referral (Optional)'}
                </span>
                <select
                  value={inviteMgrId}
                  onChange={(e) => setInviteMgrId(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
                >
                  <option value="">None (Direct HQ)</option>
                  {managers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullNameEn} ({m.referralCode})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-[11px] text-[#6E6E73] mb-1">Max Uses</span>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={inviteUses}
                  onChange={(e) => setInviteUses(Number(e.target.value))}
                  className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
                />
              </label>

              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      generateInviteCode(session.id, {
                        intendedRole: inviteRole,
                        managerId: inviteMgrId || null,
                        maxUses: inviteUses,
                      }),
                    'Invite code generated'
                  )
                }
                className="min-h-[40px] rounded-xl bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
              >
                {ot.generateBtn}
              </button>
            </div>

            {data.inviteCodes?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {data.inviteCodes.slice(0, 6).map((inv) => (
                  <button
                    key={inv.code}
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(inv.code)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBF4E4] border border-[#B8860B]/30 text-xs font-mono text-[#5C4924] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {inv.code} ({inv.intendedRole} • {inv.usedCount}/{inv.maxUses})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Accounts & Commission Controls */}
          <div className="space-y-3">
            {accounts
              .filter((a) => a.role !== OPS_ROLES.SUPER_ADMIN)
              .map((acc) => {
                const refMgr = accounts.find((m) => m.id === acc.referredByManagerId);
                return (
                  <div key={acc.id} className="apple-card rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#1D1D1F]">{acc.fullNameEn}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#1B2A4A]/10 text-[#1B2A4A]">
                          {ot.roleNames[acc.role] || acc.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            acc.status === 'active'
                              ? 'bg-emerald-50 text-emerald-800'
                              : acc.status === 'pending'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {acc.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-[#6E6E73]">
                        Tel: {acc.phone} • {acc.sampradayam} ({acc.sutra}) • {acc.patashala}
                        {acc.referralCode && ` • Code: ${acc.referralCode}`}
                        {refMgr && ` • Referred by: ${refMgr.fullNameEn}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {acc.role === OPS_ROLES.MANAGER && (
                        <>
                          <label className="inline-flex items-center gap-1.5 text-xs bg-[#FBF9F5] border border-black/[0.08] rounded-xl px-2.5 py-1.5">
                            <span className="text-[#6E6E73]">{ot.commissionPctLabel}</span>
                            <input
                              type="number"
                              min="0"
                              max="40"
                              step="0.5"
                              defaultValue={(acc.commissionBps / 100).toFixed(1)}
                              onBlur={(e) =>
                                runAction(() =>
                                  updateAccountGovernance(session.id, acc.id, {
                                    commissionBps: Number(e.target.value) * 100,
                                  })
                                )
                              }
                              className="w-14 bg-transparent font-semibold text-[#1D1D1F] focus:outline-none"
                            />
                          </label>

                          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer px-2">
                            <input
                              type="checkbox"
                              checked={Boolean(acc.canViewCustomerContact)}
                              onChange={(e) =>
                                runAction(() =>
                                  updateAccountGovernance(session.id, acc.id, {
                                    canViewCustomerContact: e.target.checked,
                                  })
                                )
                              }
                              className="accent-[#9E1B1B]"
                            />
                            <span>{ot.contactVisibleLabel}</span>
                          </label>
                        </>
                      )}

                      {acc.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() => updateAccountGovernance(session.id, acc.id, { status: 'active' }), 'Approved')
                          }
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-medium cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> {ot.approveBtn}
                        </button>
                      )}

                      {acc.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() => updateAccountGovernance(session.id, acc.id, { status: 'suspended' }), 'Suspended')
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-red-200 text-red-700 text-xs font-medium cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" /> {ot.suspendBtn}
                        </button>
                      ) : acc.status === 'suspended' ? (
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() => updateAccountGovernance(session.id, acc.id, { status: 'active' }), 'Reactivated')
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
                        >
                          {ot.reactivateBtn}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 3: Commission Ledger */}
      {tab === 'ledger' && (
        <div className="space-y-3">
          {ledger.length === 0 ? (
            <div className="apple-card rounded-3xl p-8 text-center text-sm text-[#6E6E73]">
              {lang === 'ta'
                ? 'ஒரு பரிந்துரை வாத்தியாரின் சடங்கு பூர்ணாஹுதி நிறைவுக்கு (Completed) வரும்போது கமிஷன் தானாக இங்கே பதிவாகும்.'
                : 'Commission snapshots appear automatically once a referred Vadhyar booking is marked Completed.'}
            </div>
          ) : (
            ledger.map((item) => (
              <div key={item.id} className="apple-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-[#B8860B]" />
                    <span className="text-xs font-bold text-[#9E1B1B]">{item.bookingRef}</span>
                    <span className="text-xs font-semibold text-[#1D1D1F]">
                      {lang === 'ta' ? item.karmaTitleTa : item.karmaTitle}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E6E73] mt-1">
                    Manager: <strong>{item.managerName}</strong> • Practitioner: {item.practitionerName}
                  </p>
                  <p className="text-xs text-[#1D1D1F] mt-1">
                    Gross {formatInr(item.grossAmountInr)} × {(item.commissionBps / 100).toFixed(1)}% ={' '}
                    <strong className="text-[#9E1B1B]">{formatInr(item.commissionAmountInr)}</strong>
                    {item.payoutRef && ` • Ref: ${item.payoutRef}`}
                  </p>
                </div>

                {item.payoutStatus !== 'paid' ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={ot.utrPromptPlaceholder}
                      value={utrEdits[item.id] || ''}
                      onChange={(e) => setUtrEdits({ ...utrEdits, [item.id]: e.target.value })}
                      className="rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () => settleLedgerPayout(session.id, item.id, 'paid', utrEdits[item.id] || 'UPI-SETTLED'),
                          'Marked Commission Paid'
                        )
                      }
                      className="px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-medium cursor-pointer shrink-0"
                    >
                      {ot.markPaidBtn}
                    </button>
                  </div>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                    PAID • {item.payoutRef}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: Audit Log */}
      {tab === 'audit' && (
        <div className="apple-card rounded-3xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#1D1D1F] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#B8860B]" />
            {ot.saTabs.audit}
          </h3>
          <div className="divide-y divide-black/[0.06] text-xs">
            {(data.auditLogs || []).slice(0, 30).map((log) => (
              <div key={log.id} className="py-2 flex flex-wrap justify-between gap-2">
                <span>
                  <strong className="text-[#9E1B1B]">{log.action}</strong> • {log.actorRole} • {log.detail}
                </span>
                <span className="text-[#6E6E73]">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
