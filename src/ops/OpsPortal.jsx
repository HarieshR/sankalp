import React, { useEffect, useState, useCallback } from 'react';
import { Globe, LogOut, ShieldCheck, ArrowLeft } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { CITIES, SAMPRADAYAMS, SUTRAS } from '../data/sankalpData';
import { OPS_TEXT } from './opsI18n';
import {
  OPS_ROLES,
  getOpsStatusInfo,
  getCurrentOpsSession,
  bootstrapSuperAdmin,
  signInOps,
  signOutOps,
  registerWithReferralOrInvite,
  getOpsDashboardData,
} from '../lib/sankalpBackend';
import SuperAdminConsole from './SuperAdminConsole';
import ManagerConsole from './ManagerConsole';
import PractitionerConsole from './PractitionerConsole';

export default function OpsPortal({ lang, onToggleLang, onExitToPublic }) {
  const ot = OPS_TEXT[lang] || OPS_TEXT.ta;
  const [statusInfo, setStatusInfo] = useState(getOpsStatusInfo);
  const [session, setSession] = useState(getCurrentOpsSession);
  const [dashData, setDashData] = useState(() => (session ? getOpsDashboardData(session) : null));
  const [authTab, setAuthTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('ref') || params.get('invite') ? 'register' : 'login';
  });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // First-time Super Admin Setup form
  const [adminForm, setAdminForm] = useState({
    fullNameEn: '',
    fullNameTa: '',
    phone: '',
    passcode: '',
  });

  // Login form
  const [loginForm, setLoginForm] = useState({ phone: '', passcode: '' });

  // Registration with Referral/Invite Code
  const [regForm, setRegForm] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      role: OPS_ROLES.SUBHA_VADHYAR,
      codeOrReferral: params.get('ref') || params.get('invite') || '',
      fullNameEn: '',
      fullNameTa: '',
      phone: '',
      passcode: '',
      cityId: 'chennai',
      sampradayam: 'Smarta',
      sutra: 'Apastamba',
      patashala: '',
      zonesText: '',
      shubhaReady: true,
      aparaReady: false,
      expressReady: false,
    };
  });

  // Ensure search engines never index the hidden ops route
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const refreshAll = useCallback(() => {
    setStatusInfo(getOpsStatusInfo());
    const current = getCurrentOpsSession();
    setSession(current);
    setDashData(current ? getOpsDashboardData(current) : null);
  }, []);

  const handleAdminSetup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await bootstrapSuperAdmin(adminForm);
      setSession(created);
      refreshAll();
    } catch (err) {
      setError(err.message || 'Setup failed');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const acc = await signInOps(loginForm);
      setSession(acc);
      refreshAll();
    } catch (err) {
      setError(err.message || 'Sign in failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const sutraObj = SUTRAS.find((s) => s.id === regForm.sutra);
      const created = await registerWithReferralOrInvite({
        ...regForm,
        veda: sutraObj?.veda || 'Krishna Yajurveda',
        zones: regForm.zonesText
          .split(',')
          .map((z) => z.trim())
          .filter(Boolean),
      });
      setNotice(created.status === 'active' ? ot.regActiveMsg : ot.regPendingMsg);
      setAuthTab('login');
      setLoginForm({ phone: created.phone, passcode: '' });
      refreshAll();
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1D1D1F] flex flex-col">
      {/* Hidden Portal Top Bar */}
      <header className="bg-white/90 backdrop-blur-xl border-b border-black/[0.06] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 min-h-14 sm:min-h-16 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark size={30} className="shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-semibold text-[#1D1D1F] truncate">
                  {ot.portalTitle}
                </h1>
                <span className="hidden md:inline-block px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#1B2A4A]/10 text-[#1B2A4A]">
                  {statusInfo.mode === 'supabase' ? ot.cloudBadge : ot.sandboxBadge}
                </span>
              </div>
              <p className="text-[11px] text-[#6E6E73] hidden sm:block">{ot.portalSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium border border-black/[0.08] bg-white cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#B8860B] shrink-0" />
              <span>{lang === 'ta' ? 'EN' : 'தமிழ்'}</span>
            </button>

            <button
              type="button"
              onClick={onExitToPublic}
              title={ot.backPublic}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium border border-black/[0.08] bg-[#FBF9F5] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">{ot.backPublic}</span>
            </button>

            {session && (
              <button
                type="button"
                onClick={() => {
                  signOutOps();
                  refreshAll();
                }}
                title={ot.signOut}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium bg-[#9E1B1B] text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>{ot.signOut}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!session ? (
          <div className="max-w-lg mx-auto apple-card rounded-3xl p-6 sm:p-8 space-y-5">
            {!statusInfo.hasSuperAdmin ? (
              /* First-time Super Admin Bootstrap */
              <form onSubmit={handleAdminSetup} className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9E1B1B]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>First-Time Setup</span>
                </div>
                <h2 className="text-xl font-semibold text-[#1D1D1F]">{ot.setupAdminTitle}</h2>
                <p className="text-xs text-[#6E6E73] leading-relaxed">{ot.setupAdminSub}</p>

                {error && (
                  <div className="rounded-2xl bg-[#9E1B1B]/10 border border-[#9E1B1B]/25 px-4 py-2 text-xs text-[#9E1B1B]">
                    {error}
                  </div>
                )}

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.adminNameLabel}</span>
                  <input
                    type="text"
                    required
                    value={adminForm.fullNameEn}
                    onChange={(e) => setAdminForm({ ...adminForm, fullNameEn: e.target.value })}
                    className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.adminNameTaLabel}</span>
                  <input
                    type="text"
                    value={adminForm.fullNameTa}
                    onChange={(e) => setAdminForm({ ...adminForm, fullNameTa: e.target.value })}
                    className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.phoneLabel}</span>
                  <input
                    type="tel"
                    required
                    value={adminForm.phone}
                    onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                    placeholder="98XXXXXXXX"
                    className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.passcodeLabel}</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={adminForm.passcode}
                    onChange={(e) => setAdminForm({ ...adminForm, passcode: e.target.value })}
                    className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-[#1D1D1F] text-white text-sm font-medium cursor-pointer"
                >
                  {ot.createAdminBtn}
                </button>
              </form>
            ) : (
              /* Login or Referral Registration */
              <>
                <div className="flex p-1 rounded-full bg-[#F5F2EB] border border-black/[0.05]">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      setError('');
                    }}
                    className={`flex-1 py-2 rounded-full text-xs font-medium cursor-pointer transition-all ${
                      authTab === 'login' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#6E6E73]'
                    }`}
                  >
                    {ot.loginTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('register');
                      setError('');
                    }}
                    className={`flex-1 py-2 rounded-full text-xs font-medium cursor-pointer transition-all ${
                      authTab === 'register' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#6E6E73]'
                    }`}
                  >
                    {ot.registerTab}
                  </button>
                </div>

                {notice && (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800">
                    {notice}
                  </div>
                )}
                {error && (
                  <div className="rounded-2xl bg-[#9E1B1B]/10 border border-[#9E1B1B]/25 px-4 py-2.5 text-xs text-[#9E1B1B]">
                    {error}
                  </div>
                )}

                {authTab === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <label className="block">
                      <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.phoneLabel}</span>
                      <input
                        type="tel"
                        required
                        value={loginForm.phone}
                        onChange={(e) => setLoginForm({ ...loginForm, phone: e.target.value })}
                        placeholder="10-digit mobile"
                        className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.passcodeLabel}</span>
                      <input
                        type="password"
                        required
                        value={loginForm.passcode}
                        onChange={(e) => setLoginForm({ ...loginForm, passcode: e.target.value })}
                        className="w-full min-h-[44px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm"
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium cursor-pointer"
                    >
                      {ot.loginBtn}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-3.5">
                    <label className="block">
                      <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                        {ot.referralCodeLabel}
                      </span>
                      <input
                        type="text"
                        required
                        value={regForm.codeOrReferral}
                        onChange={(e) => setRegForm({ ...regForm, codeOrReferral: e.target.value })}
                        placeholder="e.g. MGR-VENKAT or INV-..."
                        className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm font-mono uppercase"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.roleSelectLabel}</span>
                      <select
                        value={regForm.role}
                        onChange={(e) => {
                          const r = e.target.value;
                          setRegForm({
                            ...regForm,
                            role: r,
                            aparaReady: r === OPS_ROLES.APARA_VADHYAR || r === OPS_ROLES.BRAHMANA,
                            expressReady: r === OPS_ROLES.APARA_VADHYAR,
                          });
                        }}
                        className="w-full min-h-[42px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-sm"
                      >
                        <option value={OPS_ROLES.SUBHA_VADHYAR}>{ot.roleNames.subha_vadhyar}</option>
                        <option value={OPS_ROLES.APARA_VADHYAR}>{ot.roleNames.apara_vadhyar}</option>
                        <option value={OPS_ROLES.BRAHMANA}>{ot.roleNames.brahmana}</option>
                        <option value={OPS_ROLES.MANAGER}>{ot.roleNames.manager}</option>
                      </select>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.adminNameLabel}</span>
                        <input
                          type="text"
                          required
                          value={regForm.fullNameEn}
                          onChange={(e) => setRegForm({ ...regForm, fullNameEn: e.target.value })}
                          className="w-full min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.adminNameTaLabel}</span>
                        <input
                          type="text"
                          value={regForm.fullNameTa}
                          onChange={(e) => setRegForm({ ...regForm, fullNameTa: e.target.value })}
                          className="w-full min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2 text-sm"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.phoneLabel}</span>
                        <input
                          type="tel"
                          required
                          value={regForm.phone}
                          onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                          className="w-full min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-xs font-medium text-[#6E6E73] mb-1">{ot.passcodeLabel}</span>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={regForm.passcode}
                          onChange={(e) => setRegForm({ ...regForm, passcode: e.target.value })}
                          className="w-full min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2 text-sm"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <select
                        value={regForm.cityId}
                        onChange={(e) => setRegForm({ ...regForm, cityId: e.target.value })}
                        className="min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
                      >
                        {CITIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={regForm.sampradayam}
                        onChange={(e) => setRegForm({ ...regForm, sampradayam: e.target.value })}
                        className="min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
                      >
                        {SAMPRADAYAMS.filter((s) => s.id !== 'all').map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={regForm.sutra}
                        onChange={(e) => setRegForm({ ...regForm, sutra: e.target.value })}
                        className="min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-1.5 text-xs"
                      >
                        {SUTRAS.map((su) => (
                          <option key={su.id} value={su.id}>
                            {su.id}
                          </option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="text"
                      value={regForm.patashala}
                      onChange={(e) => setRegForm({ ...regForm, patashala: e.target.value })}
                      placeholder={ot.patashalaLabel}
                      className="w-full min-h-[40px] rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2 text-xs"
                    />

                    <div className="flex flex-wrap gap-3 text-xs pt-1">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={regForm.shubhaReady}
                          onChange={(e) => setRegForm({ ...regForm, shubhaReady: e.target.checked })}
                          className="accent-[#9E1B1B]"
                        />
                        {ot.shubhaCapable}
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={regForm.aparaReady}
                          onChange={(e) => setRegForm({ ...regForm, aparaReady: e.target.checked })}
                          className="accent-[#9E1B1B]"
                        />
                        {ot.aparaCapable}
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-2xl bg-[#9E1B1B] text-white text-sm font-medium cursor-pointer"
                    >
                      {ot.registerBtn}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        ) : (
          /* Signed-in Role Workspace */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black/[0.06]">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9E1B1B]">
                  {ot.roleNames[session.role] || session.role}
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F]">
                  {lang === 'ta' ? session.fullNameTa : session.fullNameEn}
                </h2>
              </div>
              <span className="text-xs text-[#6E6E73]">{session.phone}</span>
            </div>

            {session.role === OPS_ROLES.SUPER_ADMIN && dashData && (
              <SuperAdminConsole lang={lang} ot={ot} session={session} data={dashData} onRefresh={refreshAll} />
            )}

            {session.role === OPS_ROLES.MANAGER && dashData && (
              <ManagerConsole lang={lang} ot={ot} session={session} data={dashData} onRefresh={refreshAll} />
            )}

            {[OPS_ROLES.SUBHA_VADHYAR, OPS_ROLES.APARA_VADHYAR, OPS_ROLES.BRAHMANA].includes(session.role) &&
              dashData && (
                <PractitionerConsole lang={lang} ot={ot} session={session} data={dashData} onRefresh={refreshAll} />
              )}
          </div>
        )}
      </main>
    </div>
  );
}
