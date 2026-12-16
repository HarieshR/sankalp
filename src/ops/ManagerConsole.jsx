import React, { useState } from 'react';
import { Copy, MessageCircle, UserPlus, Coins, Users, CheckCircle2 } from 'lucide-react';
import { CITIES, SAMPRADAYAMS, SUTRAS } from '../data/sankalpData';
import { UI_TEXT } from '../data/i18n';
import { OPS_ROLES, managerReferPractitioner } from '../lib/sankalpBackend';

function formatInr(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

export default function ManagerConsole({ lang, ot, session, data, onRefresh }) {
  const publicT = UI_TEXT[lang] || UI_TEXT.ta;
  const account = data.account || session;
  const referredTeam = data.referredTeam || [];
  const bookings = data.bookings || [];
  const ledger = data.ledger || [];

  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    role: OPS_ROLES.SUBHA_VADHYAR,
    fullNameEn: '',
    fullNameTa: '',
    phone: '',
    cityId: account.cityId || 'chennai',
    sampradayam: 'Smarta',
    sutra: 'Apastamba',
    patashala: '',
    zonesText: '',
    shubhaReady: true,
    aparaReady: false,
    expressReady: false,
  });

  const shareUrl = `${window.location.origin}/ops?ref=${encodeURIComponent(account.referralCode || '')}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${account.referralCode} • ${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleReferSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const sutraObj = SUTRAS.find((s) => s.id === form.sutra);
      const res = await managerReferPractitioner(account.id, {
        ...form,
        veda: sutraObj?.veda || 'Krishna Yajurveda',
        zones: form.zonesText
          .split(',')
          .map((z) => z.trim())
          .filter(Boolean),
      });
      setForm({ ...form, fullNameEn: '', fullNameTa: '', phone: '', patashala: '', zonesText: '' });
      setNotice(
        lang === 'ta'
          ? `பரிந்துரை சமர்ப்பிக்கப்பட்டது! (தற்காலிக PIN: ${res.tempPin}) Super Admin சரிபார்ப்புக்குப் பின் நேரலையில் தோன்றும்.`
          : `Referral submitted! (Temp PIN: ${res.tempPin}) Awaiting Super Admin verification.`
      );
      onRefresh();
    } catch (err) {
      setError(err.message || 'Referral submission failed.');
    }
  };

  const totalEarned = ledger.reduce((s, l) => s + l.commissionAmountInr, 0);
  const totalPaid = ledger.filter((l) => l.payoutStatus === 'paid').reduce((s, l) => s + l.commissionAmountInr, 0);

  return (
    <div className="space-y-6">
      {/* Referral Code & Read-Only Commission Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 apple-card rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#FBF4E4]/80 to-white border-[#B8860B]/30 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7A5400]">
            {ot.mgrCodeCardTitle}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-2xl font-mono font-bold tracking-wider text-[#1D1D1F]">
              {account.referralCode}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-black/[0.1] text-xs font-medium text-[#1D1D1F] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? (lang === 'ta' ? 'நகலெடுக்கப்பட்டது' : 'Copied!') : 'Copy Referral'}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Sankalp Vaidika Partner Invite • Use Referral Code ${account.referralCode}: ${shareUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 text-white text-xs font-medium"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Invite
              </a>
            </div>
          </div>
          <p className="text-xs text-[#5C4924]">
            {ot.mgrCommissionReadOnly}{' '}
            <strong>{(account.commissionBps / 100).toFixed(1)}%</strong>
            {account.subhaCommissionBps != null && ` • Subha ${(account.subhaCommissionBps / 100).toFixed(1)}%`}
            {account.aparaCommissionBps != null && ` • Apara ${(account.aparaCommissionBps / 100).toFixed(1)}%`}
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-3 gap-3">
          <div className="apple-card rounded-2xl p-4">
            <p className="text-[11px] text-[#6E6E73]">Referred Team</p>
            <p className="mt-1 text-xl font-semibold text-[#1D1D1F]">{referredTeam.length}</p>
          </div>
          <div className="apple-card rounded-2xl p-4">
            <p className="text-[11px] text-[#6E6E73]">Commission Earned</p>
            <p className="mt-1 text-xl font-semibold text-[#9E1B1B]">{formatInr(totalEarned)}</p>
          </div>
          <div className="apple-card rounded-2xl p-4">
            <p className="text-[11px] text-[#6E6E73]">Paid Out</p>
            <p className="mt-1 text-xl font-semibold text-emerald-700">{formatInr(totalPaid)}</p>
          </div>
        </div>
      </div>

      {/* Direct Referral Form */}
      <form onSubmit={handleReferSubmit} className="apple-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#1D1D1F] flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-[#9E1B1B]" />
          {ot.mgrReferFormTitle}
        </h3>

        {notice && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs text-emerald-800">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-2xl bg-[#9E1B1B]/10 border border-[#9E1B1B]/25 px-4 py-2 text-xs text-[#9E1B1B]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.roleSelectLabel}</span>
            <select
              value={form.role}
              onChange={(e) => {
                const nextRole = e.target.value;
                setForm({
                  ...form,
                  role: nextRole,
                  aparaReady: nextRole === OPS_ROLES.APARA_VADHYAR || nextRole === OPS_ROLES.BRAHMANA,
                  expressReady: nextRole === OPS_ROLES.APARA_VADHYAR,
                });
              }}
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            >
              <option value={OPS_ROLES.SUBHA_VADHYAR}>{ot.roleNames.subha_vadhyar}</option>
              <option value={OPS_ROLES.APARA_VADHYAR}>{ot.roleNames.apara_vadhyar}</option>
              <option value={OPS_ROLES.BRAHMANA}>{ot.roleNames.brahmana}</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.adminNameLabel}</span>
            <input
              type="text"
              required
              value={form.fullNameEn}
              onChange={(e) => setForm({ ...form, fullNameEn: e.target.value })}
              placeholder="e.g. Sri Sundaram Sastri"
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            />
          </label>

          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.adminNameTaLabel}</span>
            <input
              type="text"
              value={form.fullNameTa}
              onChange={(e) => setForm({ ...form, fullNameTa: e.target.value })}
              placeholder="தமிழ் பெயர்"
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            />
          </label>

          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.phoneLabel}</span>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="98XXXXXXXX"
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            />
          </label>

          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.cityLabel}</span>
            <select
              value={form.cityId}
              onChange={(e) => setForm({ ...form, cityId: e.target.value })}
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.sampradayamLabel}</span>
            <select
              value={form.sampradayam}
              onChange={(e) => setForm({ ...form, sampradayam: e.target.value })}
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            >
              {SAMPRADAYAMS.filter((s) => s.id !== 'all').map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.sutraLabel}</span>
            <select
              value={form.sutra}
              onChange={(e) => setForm({ ...form, sutra: e.target.value })}
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            >
              {SUTRAS.map((su) => (
                <option key={su.id} value={su.id}>
                  {su.id} ({su.veda})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[11px] text-[#6E6E73] mb-1">{ot.patashalaLabel}</span>
            <input
              type="text"
              value={form.patashala}
              onChange={(e) => setForm({ ...form, patashala: e.target.value })}
              placeholder={ot.patashalaLabel}
              className="w-full min-h-[40px] rounded-xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.shubhaReady}
                onChange={(e) => setForm({ ...form, shubhaReady: e.target.checked })}
                className="accent-[#9E1B1B]"
              />
              {ot.shubhaCapable}
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.aparaReady}
                onChange={(e) => setForm({ ...form, aparaReady: e.target.checked })}
                className="accent-[#9E1B1B]"
              />
              {ot.aparaCapable}
            </label>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
          >
            {ot.mgrReferBtn}
          </button>
        </div>
      </form>

      {/* Team & Commission Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="apple-card rounded-3xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#1D1D1F] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#B8860B]" />
            {ot.mgrTeamTitle}
          </h3>
          {referredTeam.length === 0 ? (
            <p className="text-xs text-[#6E6E73]">No referrals registered yet.</p>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {referredTeam.map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#1D1D1F]">{m.fullNameEn}</p>
                    <p className="text-[#6E6E73]">
                      {ot.roleNames[m.role]} • {m.sampradayam} ({m.sutra})
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                      m.status === 'active'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {m.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="apple-card rounded-3xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#1D1D1F] flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#9E1B1B]" />
            {ot.mgrBookingsTitle}
          </h3>
          {bookings.length === 0 && ledger.length === 0 ? (
            <p className="text-xs text-[#6E6E73]">Bookings fulfilled by your referred practitioners will appear here.</p>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {bookings.map((b) => {
                const ldg = ledger.find((l) => l.bookingId === b.id);
                return (
                  <div key={b.id} className="py-2.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1D1D1F]">
                        {b.id} • {lang === 'ta' ? b.karmaTitleTa : b.karmaTitle}
                      </span>
                      <span className="text-[11px] font-medium text-[#6E6E73]">
                        {publicT.stages[b.stageIndex] || b.status}
                      </span>
                    </div>
                    <p className="text-[#6E6E73]">
                      Karta: {b.kartaName} ({b.gothram}) • {b.kartaPhone} • {b.address}
                    </p>
                    {ldg && (
                      <p className="text-emerald-800 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Commission: {formatInr(ldg.commissionAmountInr)} ({(ldg.commissionBps / 100).toFixed(1)}%) • {ldg.payoutStatus.toUpperCase()}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
