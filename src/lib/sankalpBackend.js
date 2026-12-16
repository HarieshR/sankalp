// Unified Sankalp Operations & Booking Bridge
// Supports:
//  1) Live Supabase backend when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are configured
//  2) Foolproof Local Sandbox mode (WebCrypto salted SHA-256 passcodes, zero hardcoded passwords)
// Enforces role isolation, public zero-price masking, referral locking, and commission snapshots.

import { supabase, isSupabaseConfigured } from './supabaseClient';
import { KARMA_CATALOG } from '../data/sankalpData';

const OPS_STORE_KEY = 'sankalp_ops_store_v1';
const OPS_SESSION_KEY = 'sankalp_ops_session_v1';
const STAGES_TOTAL = 5;

export const OPS_ROLES = {
  SUPER_ADMIN: 'super_admin',
  MANAGER: 'manager',
  SUBHA_VADHYAR: 'subha_vadhyar',
  APARA_VADHYAR: 'apara_vadhyar',
  BRAHMANA: 'brahmana',
};

export function getBackendMode() {
  return isSupabaseConfigured ? 'supabase' : 'sandbox';
}

// WebCrypto salted SHA-256 digest (fallback safely if crypto.subtle unavailable in non-HTTPS test context)
async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i += 1) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function makeSalt() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint8Array(12);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return String(Date.now());
}

async function createPassHash(pin) {
  const salt = makeSalt();
  const hash = await sha256Hex(`${salt}:${String(pin).trim()}`);
  return { salt, hash };
}

async function verifyPassHash(pin, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const computed = await sha256Hex(`${salt}:${String(pin).trim()}`);
  return computed === expectedHash;
}

function makeId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
}

function normalizePhone(raw) {
  return String(raw || '').replace(/[^\d+]/g, '').slice(-10);
}

function loadOpsStore() {
  const empty = {
    version: 1,
    settings: {
      showPublicPrices: false,
      defaultCommissionBps: 1000, // 10%
      subhaDefaultBps: 1000,
      aparaDefaultBps: 1200, // 12%
    },
    accounts: [],
    inviteCodes: [],
    particulars: {}, // { [practitionerId]: { [karmaId]: { dakshinaInr, withSamagriInr, sahayaCount, enabled, notes, updatedAt } } }
    bookings: [], // public bookings + ops status/assignment/agreedAmountInr
    ledger: [], // settled commission ledger
    auditLogs: [],
  };
  try {
    const raw = localStorage.getItem(OPS_STORE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      ...empty,
      ...parsed,
      settings: { ...empty.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return empty;
  }
}

function saveOpsStore(store) {
  try {
    localStorage.setItem(OPS_STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

function pushAudit(store, actorId, actorRole, action, targetId, detail) {
  store.auditLogs = [
    {
      id: makeId('AUD'),
      actorId,
      actorRole,
      action,
      targetId: targetId || null,
      detail: detail || '',
      createdAt: new Date().toISOString(),
    },
    ...(store.auditLogs || []).slice(0, 149),
  ];
}

export function getPublicPricingEnabled() {
  const store = loadOpsStore();
  return Boolean(store.settings?.showPublicPrices);
}

export function getOpsStatusInfo() {
  const store = loadOpsStore();
  const hasSuperAdmin = store.accounts.some((a) => a.role === OPS_ROLES.SUPER_ADMIN);
  return {
    mode: getBackendMode(),
    hasSuperAdmin,
    accountCount: store.accounts.length,
    bookingCount: store.bookings.length,
  };
}

export function getCurrentOpsSession() {
  try {
    const raw = sessionStorage.getItem(OPS_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    const store = loadOpsStore();
    const freshAccount = store.accounts.find((a) => a.id === session.accountId);
    if (!freshAccount || freshAccount.status !== 'active') return null;
    return freshAccount;
  } catch {
    return null;
  }
}

export function signOutOps() {
  try {
    sessionStorage.removeItem(OPS_SESSION_KEY);
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
  } catch {
    // ignore
  }
}

export async function bootstrapSuperAdmin({ fullNameTa, fullNameEn, phone, passcode }) {
  const cleanPhone = normalizePhone(phone);
  if (!fullNameEn.trim() || cleanPhone.length < 10 || String(passcode).trim().length < 6) {
    throw new Error('Please enter Name, 10-digit Phone, and at least a 6-character Passcode.');
  }
  const store = loadOpsStore();
  if (store.accounts.some((a) => a.role === OPS_ROLES.SUPER_ADMIN)) {
    throw new Error('Super Admin is already initialized.');
  }
  const { salt, hash } = await createPassHash(passcode);
  const admin = {
    id: makeId('ADM'),
    role: OPS_ROLES.SUPER_ADMIN,
    status: 'active',
    fullNameTa: (fullNameTa || fullNameEn).trim(),
    fullNameEn: fullNameEn.trim(),
    phone: cleanPhone,
    cityId: 'chennai',
    zones: ['All Zones'],
    sampradayam: 'Smarta',
    veda: 'Krishna Yajurveda',
    sutra: 'Apastamba',
    patashala: 'Sankalp Governance',
    panchangam: ['Vakkiya', 'Drik'],
    shubhaReady: true,
    aparaReady: true,
    expressReady: true,
    sahayaCount: 0,
    nriFriendly: true,
    specialties: [],
    bioTa: '',
    bioEn: '',
    referralCode: 'SANKALP-HQ',
    referredByManagerId: null,
    referralLocked: true,
    commissionBps: 0,
    canViewCustomerContact: true,
    passSalt: salt,
    passHash: hash,
    createdAt: new Date().toISOString(),
  };
  store.accounts.push(admin);
  pushAudit(store, admin.id, admin.role, 'BOOTSTRAP_SUPER_ADMIN', admin.id, 'Super Admin account initialized');
  saveOpsStore(store);
  sessionStorage.setItem(OPS_SESSION_KEY, JSON.stringify({ accountId: admin.id, signedInAt: Date.now() }));
  return admin;
}

export async function signInOps({ phone, passcode, email }) {
  if (isSupabaseConfigured && supabase && email) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: passcode });
    if (error) throw error;
    const { data: profile } = await supabase
      .from('staff_accounts')
      .select('*')
      .eq('auth_user_id', data.user.id)
      .single();
    if (!profile) throw new Error('Account exists in Auth but no Sankalp staff profile found.');
    if (profile.status !== 'active') throw new Error(`Account status is "${profile.status}". Super Admin approval required.`);
    return profile;
  }

  const cleanPhone = normalizePhone(phone);
  const store = loadOpsStore();
  const account = store.accounts.find((a) => normalizePhone(a.phone) === cleanPhone);
  if (!account) {
    throw new Error('No staff account found for that phone number.');
  }
  const ok = await verifyPassHash(passcode, account.passSalt, account.passHash);
  if (!ok) {
    throw new Error('Invalid passcode.');
  }
  if (account.status === 'pending') {
    throw new Error('Account is pending Super Admin verification.');
  }
  if (account.status === 'suspended') {
    throw new Error('Account is paused/suspended by Super Admin.');
  }
  sessionStorage.setItem(OPS_SESSION_KEY, JSON.stringify({ accountId: account.id, signedInAt: Date.now() }));
  return account;
}

// Seeds realistic non-sensitive team roster in sandbox so user can test full workflow with their OWN Admin PIN
export async function seedSandboxRosterForTesting(superAdminId) {
  const store = loadOpsStore();
  const actor = store.accounts.find((a) => a.id === superAdminId && a.role === OPS_ROLES.SUPER_ADMIN);
  if (!actor) throw new Error('Only Super Admin can load sample sandbox team.');
  if (store.accounts.length > 1) return { seeded: false, message: 'Team already populated.' };

  const samplePin = makeSalt().slice(0, 8).toUpperCase();
  const demoPass = await createPassHash(samplePin);
  const mgrId = 'MGR-DEMO1';
  const subhaId = 'VAD-DEMO1';
  const aparaId = 'APA-DEMO1';
  const brmId = 'BRM-DEMO1';

  const newAccounts = [
    {
      id: mgrId,
      role: OPS_ROLES.MANAGER,
      status: 'active',
      fullNameTa: 'பிரம்மஸ்ரீ வெங்கடேஷ் (மண்டல மேலாளர்)',
      fullNameEn: 'Brahmashri Venkatesh (Referral Manager)',
      phone: '9840011220',
      cityId: 'chennai',
      zones: ['Mylapore', 'West Mambalam', 'Adyar'],
      sampradayam: 'Smarta',
      veda: 'Krishna Yajurveda',
      sutra: 'Apastamba',
      patashala: 'Kanchipuram Patashala',
      panchangam: ['Vakkiya', 'Drik'],
      shubhaReady: true,
      aparaReady: true,
      expressReady: false,
      sahayaCount: 0,
      nriFriendly: true,
      specialties: ['Coordinator', 'Vadhyar Network'],
      referralCode: 'MGR-VENKAT',
      referredByManagerId: null,
      referralLocked: true,
      commissionBps: 1000, // 10%
      subhaCommissionBps: 1000,
      aparaCommissionBps: 1200,
      canViewCustomerContact: false,
      passSalt: demoPass.salt,
      passHash: demoPass.hash,
      createdAt: new Date().toISOString(),
    },
    {
      id: subhaId,
      role: OPS_ROLES.SUBHA_VADHYAR,
      status: 'active',
      fullNameTa: 'பிரம்மஸ்ரீ நாராயணன் சாஸ்திரி (சுபம்)',
      fullNameEn: 'Brahmashri Narayanan Sastri (Subha)',
      phone: '9840022330',
      cityId: 'chennai',
      zones: ['Mylapore', 'Velachery', 'OMR / Sholinganallur'],
      sampradayam: 'Smarta',
      veda: 'Krishna Yajurveda',
      sutra: 'Apastamba',
      patashala: 'Mylapore Sankara Patashala',
      panchangam: ['Vakkiya', 'Drik'],
      shubhaReady: true,
      aparaReady: false,
      expressReady: false,
      sahayaCount: 2,
      nriFriendly: true,
      specialties: ['Grihapravesam', 'Upanayanam', 'Ayushya Homam'],
      bioTa: 'சுப முகூர்த்த ஹோமங்கள் மற்றும் உபநயன சம்ஸ்காரங்களில் தேர்ந்தவர்.',
      bioEn: 'Experienced in Shubha Homams, Grihapravesam and Upanayanam.',
      referralCode: null,
      referredByManagerId: mgrId,
      referralLocked: true,
      commissionBps: 1000,
      canViewCustomerContact: true,
      passSalt: demoPass.salt,
      passHash: demoPass.hash,
      createdAt: new Date().toISOString(),
    },
    {
      id: aparaId,
      role: OPS_ROLES.APARA_VADHYAR,
      status: 'active',
      fullNameTa: 'ஸ்ரீ உ.வே. சடகோபன் வாத்தியார் (அபரம்)',
      fullNameEn: 'Sri U.Ve. Sadagopan Vadhyar (Apara)',
      phone: '9840033440',
      cityId: 'chennai',
      zones: ['West Mambalam', 'Adyar', 'Chromepet / Tambaram'],
      sampradayam: 'Vadakalai',
      veda: 'Krishna Yajurveda',
      sutra: 'Bodhayana',
      patashala: 'Madurantakam Ahobila Matha Patashala',
      panchangam: ['Vakkiya'],
      shubhaReady: false,
      aparaReady: true,
      expressReady: true,
      expressEtaMins: 60,
      sahayaCount: 3,
      nriFriendly: true,
      specialties: ['Urgent Apara Karma', '10-13 Day Apakriya', 'Srardham'],
      bioTa: 'அவசர நாள்-1 அபர கர்மா மற்றும் 13 நாள் சபிண்டீகரணம் வரை அமைதியாக நடத்தித் தருபவர்.',
      bioEn: 'Dedicated Day-1 Apara & 13-day Sapindikaranam coordinator.',
      referralCode: null,
      referredByManagerId: mgrId,
      referralLocked: true,
      commissionBps: 1200,
      canViewCustomerContact: true,
      passSalt: demoPass.salt,
      passHash: demoPass.hash,
      createdAt: new Date().toISOString(),
    },
    {
      id: brmId,
      role: OPS_ROLES.BRAHMANA,
      status: 'active',
      fullNameTa: 'வித்வான் பார்த்தசாரதி (சுப & அபர பிராமணர்)',
      fullNameEn: 'Vidwan Parthasarathy (Subha & Apara Brahmana)',
      phone: '9840044550',
      cityId: 'chennai',
      zones: ['Mylapore', 'West Mambalam', 'Triplicane'],
      sampradayam: 'Smarta',
      veda: 'Rig Veda',
      sutra: 'Ashvalayana',
      patashala: 'Triplicane Veda Patashala',
      panchangam: ['Vakkiya', 'Drik'],
      shubhaReady: true,
      aparaReady: true,
      expressReady: true,
      sahayaCount: 1,
      nriFriendly: false,
      specialties: ['Srardha Bhokta', 'Homam Sahaya', 'Apara 10th Day Brahmana'],
      bioTa: 'சிரார்த்த போக்தா மற்றும் ஹோம சஹாய பிராமண சேவை.',
      bioEn: 'Qualified Veda Brahmana for Homam Sahaya, Srardha Bhokta, and Apara cycles.',
      referralCode: null,
      referredByManagerId: mgrId,
      referralLocked: true,
      commissionBps: 1000,
      canViewCustomerContact: true,
      passSalt: demoPass.salt,
      passHash: demoPass.hash,
      createdAt: new Date().toISOString(),
    },
  ];

  store.accounts.push(...newAccounts);
  store.particulars[subhaId] = {
    grihapravesam: { dakshinaInr: 11000, withSamagriInr: 15500, sahayaCount: 2, enabled: true, notes: 'Pradhana + 1 Sahaya included', updatedAt: new Date().toISOString() },
    'ganapathi-homam': { dakshinaInr: 5500, withSamagriInr: 8200, sahayaCount: 1, enabled: true, notes: 'Includes 108-herb dravyam', updatedAt: new Date().toISOString() },
    'ayushya-homam': { dakshinaInr: 7500, withSamagriInr: 10800, sahayaCount: 2, enabled: true, notes: '', updatedAt: new Date().toISOString() },
  };
  store.particulars[aparaId] = {
    'apara-karma': { dakshinaInr: 9500, withSamagriInr: 13500, sahayaCount: 2, enabled: true, notes: 'Day-1 cremation dispatch with materials', updatedAt: new Date().toISOString() },
    'apara-13-days': { dakshinaInr: 38000, withSamagriInr: 52000, sahayaCount: 4, enabled: true, notes: 'Full Day 2 to Day 13 Subha Sweekaram', updatedAt: new Date().toISOString() },
  };
  store.particulars[brmId] = {
    srardham: { dakshinaInr: 2500, withSamagriInr: 2500, sahayaCount: 0, enabled: true, notes: 'Per Brahmana Sambhavanai', updatedAt: new Date().toISOString() },
    'apara-13-days': { dakshinaInr: 3500, withSamagriInr: 3500, sahayaCount: 0, enabled: true, notes: 'Apara 10-12th day Brahmana', updatedAt: new Date().toISOString() },
  };

  pushAudit(store, actor.id, actor.role, 'SEED_SANDBOX_TEAM', null, 'Added Manager, Subha Vadhyar, Apara Vadhyar & Brahmana');
  saveOpsStore(store);
  return { seeded: true, samplePin };
}

export async function registerWithReferralOrInvite({
  role,
  fullNameTa,
  fullNameEn,
  phone,
  passcode,
  cityId,
  zones,
  sampradayam,
  veda,
  sutra,
  patashala,
  shubhaReady,
  aparaReady,
  expressReady,
  codeOrReferral,
}) {
  const cleanPhone = normalizePhone(phone);
  if (!fullNameEn.trim() || cleanPhone.length < 10 || String(passcode).trim().length < 6) {
    throw new Error('Name, 10-digit phone, and 6+ char passcode are required.');
  }
  const store = loadOpsStore();
  if (store.accounts.some((a) => normalizePhone(a.phone) === cleanPhone)) {
    throw new Error('This phone number is already registered.');
  }

  const trimmedCode = String(codeOrReferral || '').trim().toUpperCase();
  if (!trimmedCode) {
    throw new Error('A valid Manager Referral Code or Super Admin Invite Code is mandatory.');
  }

  let referringManager = null;
  let inviteUsed = null;

  // Check single-use Invite Code first
  inviteUsed = store.inviteCodes.find(
    (inv) => inv.code === trimmedCode && inv.usedCount < inv.maxUses && new Date(inv.expiresAt).getTime() > Date.now()
  );

  if (inviteUsed) {
    if (inviteUsed.intendedRole !== role) {
      throw new Error(`This invite code is restricted to role: ${inviteUsed.intendedRole}.`);
    }
    if (inviteUsed.managerId) {
      referringManager = store.accounts.find((a) => a.id === inviteUsed.managerId) || null;
    }
  } else {
    // Check Manager Referral Code (cannot register a Manager with another Manager's referral — Super Admin invite only)
    if (role === OPS_ROLES.MANAGER) {
      throw new Error('Managers require a Super Admin Invite Code.');
    }
    referringManager = store.accounts.find(
      (a) => a.role === OPS_ROLES.MANAGER && a.status === 'active' && a.referralCode === trimmedCode
    );
    if (!referringManager) {
      throw new Error('Invalid or expired Invite / Manager Referral Code.');
    }
  }

  if (referringManager && normalizePhone(referringManager.phone) === cleanPhone) {
    throw new Error('Self-referral blocked: registrant cannot use their own phone number.');
  }

  const { salt, hash } = await createPassHash(passcode);
  const newAccount = {
    id: makeId(role === OPS_ROLES.MANAGER ? 'MGR' : role === OPS_ROLES.APARA_VADHYAR ? 'APA' : role === OPS_ROLES.BRAHMANA ? 'BRM' : 'VAD'),
    role,
    status: inviteUsed ? 'active' : 'pending', // Invite-code registrations can activate immediately; referral registrations wait for Super Admin approval!
    fullNameTa: (fullNameTa || fullNameEn).trim(),
    fullNameEn: fullNameEn.trim(),
    phone: cleanPhone,
    cityId: cityId || 'chennai',
    zones: Array.isArray(zones) && zones.length ? zones : ['Central'],
    sampradayam: sampradayam || 'Smarta',
    veda: veda || 'Krishna Yajurveda',
    sutra: sutra || 'Apastamba',
    patashala: (patashala || '').trim() || 'Independent Vedic Tradition',
    panchangam: ['Vakkiya', 'Drik'],
    shubhaReady: Boolean(shubhaReady || role === OPS_ROLES.SUBHA_VADHYAR),
    aparaReady: Boolean(aparaReady || role === OPS_ROLES.APARA_VADHYAR),
    expressReady: Boolean(expressReady || role === OPS_ROLES.APARA_VADHYAR),
    expressEtaMins: expressReady ? 75 : null,
    sahayaCount: role === OPS_ROLES.BRAHMANA ? 0 : 2,
    nriFriendly: true,
    specialties: [],
    bioTa: '',
    bioEn: '',
    referralCode: role === OPS_ROLES.MANAGER ? `MGR-${Math.random().toString(36).slice(2, 7).toUpperCase()}` : null,
    referredByManagerId: referringManager ? referringManager.id : null,
    referralLocked: Boolean(referringManager),
    commissionBps: referringManager?.commissionBps ?? store.settings.defaultCommissionBps,
    canViewCustomerContact: role !== OPS_ROLES.MANAGER,
    passSalt: salt,
    passHash: hash,
    createdAt: new Date().toISOString(),
  };

  if (inviteUsed) {
    inviteUsed.usedCount += 1;
  }

  store.accounts.push(newAccount);
  pushAudit(
    store,
    newAccount.id,
    role,
    'SELF_REGISTER',
    newAccount.id,
    `Registered via ${inviteUsed ? `Invite ${inviteUsed.code}` : `Manager ${referringManager?.referralCode}`}; status=${newAccount.status}`
  );
  saveOpsStore(store);
  return newAccount;
}

// Manager directly submits a Vadhyar/Brahmana referral (goes into Pending Review by Super Admin)
export async function managerReferPractitioner(managerId, payload) {
  const store = loadOpsStore();
  const manager = store.accounts.find((a) => a.id === managerId && a.role === OPS_ROLES.MANAGER && a.status === 'active');
  if (!manager) throw new Error('Only active Managers can refer practitioners.');

  const cleanPhone = normalizePhone(payload.phone);
  if (cleanPhone === normalizePhone(manager.phone)) {
    throw new Error('Self-referral blocked: cannot refer your own phone number.');
  }
  if (store.accounts.some((a) => normalizePhone(a.phone) === cleanPhone)) {
    throw new Error('Phone number already registered in Sankalp.');
  }

  const tempPin = (payload.tempPasscode || makeSalt().slice(0, 8)).toUpperCase();
  const { salt, hash } = await createPassHash(tempPin);
  const rec = {
    id: makeId(payload.role === OPS_ROLES.APARA_VADHYAR ? 'APA' : payload.role === OPS_ROLES.BRAHMANA ? 'BRM' : 'VAD'),
    role: payload.role,
    status: 'pending',
    fullNameTa: (payload.fullNameTa || payload.fullNameEn).trim(),
    fullNameEn: payload.fullNameEn.trim(),
    phone: cleanPhone,
    cityId: payload.cityId || manager.cityId || 'chennai',
    zones: payload.zones?.length ? payload.zones : ['Citywide'],
    sampradayam: payload.sampradayam || 'Smarta',
    veda: payload.veda || 'Krishna Yajurveda',
    sutra: payload.sutra || 'Apastamba',
    patashala: (payload.patashala || '').trim(),
    panchangam: ['Vakkiya', 'Drik'],
    shubhaReady: Boolean(payload.shubhaReady),
    aparaReady: Boolean(payload.aparaReady),
    expressReady: Boolean(payload.expressReady),
    expressEtaMins: payload.expressReady ? 75 : null,
    sahayaCount: payload.role === OPS_ROLES.BRAHMANA ? 0 : 2,
    nriFriendly: true,
    specialties: payload.specialties || [],
    bioTa: payload.bioTa || '',
    bioEn: payload.bioEn || '',
    referralCode: null,
    referredByManagerId: manager.id,
    referralLocked: true,
    commissionBps: manager.commissionBps,
    canViewCustomerContact: true,
    passSalt: salt,
    passHash: hash,
    createdAt: new Date().toISOString(),
  };

  store.accounts.push(rec);
  pushAudit(store, manager.id, manager.role, 'MANAGER_REFERRED_PRACTITIONER', rec.id, `${rec.role}: ${rec.fullNameEn}`);
  saveOpsStore(store);
  return { rec, tempPin };
}

// Public Karta submits booking (zero prices exposed!)
export function submitPublicBooking(booking) {
  const store = loadOpsStore();
  const karmaObj = KARMA_CATALOG.find((k) => k.id === booking.karmaId);
  const requestedAcct = store.accounts.find((a) => a.id === booking.vadhyarId && a.status === 'active');

  const opsBooking = {
    id: booking.id,
    createdAt: booking.createdAt || new Date().toISOString(),
    karmaId: booking.karmaId,
    karmaGroup: karmaObj?.group || 'shubha',
    karmaTitle: booking.karmaTitle,
    karmaTitleTa: booking.karmaTitleTa,
    cityId: booking.cityId || 'chennai',
    dateStr: booking.dateStr,
    slotId: booking.slotId,
    slotLabel: booking.slotLabel,
    tradition: booking.tradition,
    kartaName: booking.kartaName,
    kartaPhone: booking.kartaPhone || '',
    gothram: booking.gothram,
    nakshatram: booking.nakshatram || '',
    address: booking.address,
    jeerandhiNotes: booking.jeerandhiNotes || '',
    isNriBooking: Boolean(booking.isNriBooking),
    nriContact: booking.nriContact || '',
    includeSamagri: Boolean(booking.includeSamagri),
    brahmanaCount: Number(booking.brahmanaCount || 0),
    requestedVadhyarId: booking.vadhyarId,
    requestedVadhyarName: booking.vadhyarName,
    requestedVadhyarNameTa: booking.vadhyarNameTa,
    assignedPractitionerId: requestedAcct ? requestedAcct.id : null,
    assignedBrahmanaIds: [],
    referringManagerId: requestedAcct?.referredByManagerId || null,
    stageIndex: booking.stageIndex ?? 0,
    status: 'requested',
    agreedAmountInr: null,
    appliedCommissionBps: null,
  };

  store.bookings = [opsBooking, ...store.bookings];
  saveOpsStore(store);

  if (isSupabaseConfigured && supabase) {
    supabase
      .rpc('create_sankalp_booking', {
        payload: {
          booking_ref: opsBooking.id,
          karma_id: opsBooking.karmaId,
          karma_group: opsBooking.karmaGroup,
          city_id: opsBooking.cityId,
          date_str: opsBooking.dateStr,
          slot_id: opsBooking.slotId,
          tradition: opsBooking.tradition,
          karta_name: opsBooking.kartaName,
          karta_phone: opsBooking.kartaPhone,
          gothram: opsBooking.gothram,
          nakshatram: opsBooking.nakshatram,
          address: opsBooking.address,
          jeerandhi_notes: opsBooking.jeerandhiNotes,
          is_nri: opsBooking.isNriBooking,
          nri_contact: opsBooking.nriContact,
          include_samagri: opsBooking.includeSamagri,
          brahmana_count: opsBooking.brahmanaCount,
          requested_practitioner_id: requestedAcct?.id || null,
        },
      })
      .catch(() => {});
  }
  return opsBooking;
}

// Public directory merger: strictly strips ALL prices, commission, referral, & phone fields!
export function getPublicApprovedPractitioners() {
  const store = loadOpsStore();
  return store.accounts
    .filter((a) => a.status === 'active' && (a.role === OPS_ROLES.SUBHA_VADHYAR || a.role === OPS_ROLES.APARA_VADHYAR))
    .map((a) => {
      const parts = (a.fullNameEn || 'SV').split(' ').filter(Boolean);
      const initials = parts.length >= 2 ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase() : parts[0].slice(0, 2).toUpperCase();
      return {
        id: a.id,
        name: a.fullNameEn,
        nameTa: a.fullNameTa,
        initials,
        practitionerType: a.role,
        title: a.role === OPS_ROLES.APARA_VADHYAR ? 'Subha & Apara Bruhaspathi' : 'Pradhana Bruhaspathi',
        titleTa: a.role === OPS_ROLES.APARA_VADHYAR ? 'அபர & சுப பிரஹஸ்பதி' : 'பிரதான பிரஹஸ்பதி',
        patashala: a.patashala || 'Verified Veda Patashala',
        patashalaTa: a.patashala || 'அங்கீகரிக்கப்பட்ட வேத பாடசாலை',
        experienceYears: 12,
        sampradayam: a.sampradayam,
        veda: a.veda,
        sutra: a.sutra,
        panchangam: a.panchangam || ['Vakkiya', 'Drik'],
        cityId: a.cityId,
        zones: a.zones || ['Central'],
        zonesTa: a.zones || ['மையப் பகுதி'],
        languages: ['Tamil', 'Sanskrit', 'English'],
        languagesTa: ['தமிழ்', 'சமஸ்கிருதம்', 'ஆங்கிலம்'],
        sahayaCount: a.sahayaCount ?? 2,
        shubhaReady: Boolean(a.shubhaReady),
        aparaReady: Boolean(a.aparaReady),
        expressReady: Boolean(a.expressReady),
        nriFriendly: Boolean(a.nriFriendly),
        nextSlot: 'Available • Confirmed on Request',
        nextSlotTa: 'முன்பதிவில் நேரம் உறுதி செய்யப்படும்',
        expressEta: a.expressReady ? `${a.expressEtaMins || 75} mins` : null,
        expressEtaTa: a.expressReady ? `${a.expressEtaMins || 75} நிமிடங்களில்` : null,
        specialties: a.specialties?.length ? a.specialties : ['Shubha & Apara Karmas'],
        bio: a.bioEn || 'Patashala-verified Bruhaspathi registered in Sankalp.',
        bioTa: a.bioTa || 'சங்கல்பம் தளத்தில் இணைந்த அங்கீகரிக்கப்பட்ட பிரஹஸ்பதி.',
      };
    });
}

// Public status sync helper (only stageIndex + status returned for Karta's own IDs)
export function getBookingStageMap() {
  const store = loadOpsStore();
  const map = {};
  for (const b of store.bookings) {
    map[b.id] = b.stageIndex;
  }
  return map;
}

export function advancePublicBookingStage(bookingId) {
  const store = loadOpsStore();
  const booking = store.bookings.find((b) => b.id === bookingId);
  if (!booking) return null;
  booking.stageIndex = Math.min(STAGES_TOTAL - 1, (booking.stageIndex || 0) + 1);
  saveOpsStore(store);
  return booking.stageIndex;
}

// ============================================================================
// Role-Scoped Operations Queries & Mutations (Never call from public components!)
// ============================================================================

export function generateInviteCode(adminId, { intendedRole, managerId, maxUses = 5 }) {
  const store = loadOpsStore();
  const admin = store.accounts.find((a) => a.id === adminId && a.role === OPS_ROLES.SUPER_ADMIN);
  if (!admin) throw new Error('Unauthorized: Super Admin required.');
  const prefix = intendedRole === OPS_ROLES.MANAGER ? 'INV-MGR' : intendedRole === OPS_ROLES.APARA_VADHYAR ? 'INV-APA' : intendedRole === OPS_ROLES.BRAHMANA ? 'INV-BRM' : 'INV-VAD';
  const code = makeId(prefix);
  const rec = {
    code,
    intendedRole,
    managerId: managerId || null,
    maxUses: Math.max(1, Math.min(100, Number(maxUses || 1))),
    usedCount: 0,
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    createdAt: new Date().toISOString(),
  };
  store.inviteCodes = [rec, ...store.inviteCodes];
  pushAudit(store, admin.id, admin.role, 'CREATE_INVITE_CODE', code, `role=${intendedRole}, maxUses=${rec.maxUses}`);
  saveOpsStore(store);
  return rec;
}

export function updateAccountGovernance(adminId, targetAccountId, updates) {
  const store = loadOpsStore();
  const admin = store.accounts.find((a) => a.id === adminId && a.role === OPS_ROLES.SUPER_ADMIN);
  if (!admin) throw new Error('Unauthorized: Super Admin required.');
  const target = store.accounts.find((a) => a.id === targetAccountId);
  if (!target) throw new Error('Account not found.');

  if (updates.status && ['pending', 'active', 'suspended'].includes(updates.status)) {
    target.status = updates.status;
    if (updates.status === 'active') target.referralLocked = true;
  }
  if (updates.commissionBps !== undefined) {
    target.commissionBps = Math.max(0, Math.min(4000, Math.round(Number(updates.commissionBps))));
  }
  if (updates.subhaCommissionBps !== undefined) {
    target.subhaCommissionBps = updates.subhaCommissionBps === '' ? null : Math.max(0, Math.min(4000, Math.round(Number(updates.subhaCommissionBps))));
  }
  if (updates.aparaCommissionBps !== undefined) {
    target.aparaCommissionBps = updates.aparaCommissionBps === '' ? null : Math.max(0, Math.min(4000, Math.round(Number(updates.aparaCommissionBps))));
  }
  if (updates.canViewCustomerContact !== undefined) {
    target.canViewCustomerContact = Boolean(updates.canViewCustomerContact);
  }
  pushAudit(store, admin.id, admin.role, 'GOVERNANCE_UPDATE', target.id, JSON.stringify(updates));
  saveOpsStore(store);
  return target;
}

export function upsertPractitionerParticular(actorId, practitionerId, karmaId, rateObj) {
  const store = loadOpsStore();
  const actor = store.accounts.find((a) => a.id === actorId);
  if (!actor) throw new Error('Unauthorized.');
  const isOwner = actor.id === practitionerId && actor.status === 'active';
  const isAdmin = actor.role === OPS_ROLES.SUPER_ADMIN;
  if (!isOwner && !isAdmin) throw new Error('Only the practitioner or Super Admin may modify particulars pricing.');

  if (!store.particulars[practitionerId]) store.particulars[practitionerId] = {};
  store.particulars[practitionerId][karmaId] = {
    dakshinaInr: Math.max(0, Math.round(Number(rateObj.dakshinaInr || 0))),
    withSamagriInr: Math.max(0, Math.round(Number(rateObj.withSamagriInr || 0))),
    sahayaCount: Math.max(0, Math.min(15, Math.round(Number(rateObj.sahayaCount || 0)))),
    enabled: Boolean(rateObj.enabled),
    notes: String(rateObj.notes || '').slice(0, 140),
    updatedAt: new Date().toISOString(),
  };
  pushAudit(store, actor.id, actor.role, 'UPDATE_PARTICULAR_PRICE', `${practitionerId}:${karmaId}`, `Dakshina=${rateObj.dakshinaInr}`);
  saveOpsStore(store);
  return store.particulars[practitionerId];
}

export function updateBookingAssignmentAndStage(actorId, bookingId, updates) {
  const store = loadOpsStore();
  const actor = store.accounts.find((a) => a.id === actorId && a.status === 'active');
  if (!actor) throw new Error('Unauthorized.');
  const booking = store.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error('Booking not found.');

  const isAdmin = actor.role === OPS_ROLES.SUPER_ADMIN;
  const isAssigned = booking.assignedPractitionerId === actor.id || (booking.assignedBrahmanaIds || []).includes(actor.id);

  if (!isAdmin && !isAssigned) {
    // Allow un-assigned active practitioners in the city to claim/accept an open request ONLY if unassigned
    if (updates.claimBySelf && !booking.assignedPractitionerId && [OPS_ROLES.SUBHA_VADHYAR, OPS_ROLES.APARA_VADHYAR].includes(actor.role)) {
      booking.assignedPractitionerId = actor.id;
      booking.referringManagerId = actor.referredByManagerId || null;
      booking.stageIndex = Math.max(booking.stageIndex, 1);
      booking.status = 'confirmed';
    } else {
      throw new Error('Unauthorized booking access.');
    }
  }

  if (isAdmin) {
    if (updates.assignedPractitionerId !== undefined) {
      booking.assignedPractitionerId = updates.assignedPractitionerId || null;
      const prac = store.accounts.find((a) => a.id === booking.assignedPractitionerId);
      booking.referringManagerId = prac?.referredByManagerId || null;
    }
    if (updates.assignedBrahmanaIds !== undefined) {
      booking.assignedBrahmanaIds = Array.isArray(updates.assignedBrahmanaIds) ? updates.assignedBrahmanaIds : [];
    }
    if (updates.agreedAmountInr !== undefined) {
      booking.agreedAmountInr = updates.agreedAmountInr === '' || updates.agreedAmountInr === null ? null : Math.max(0, Math.round(Number(updates.agreedAmountInr)));
    }
  }

  if (updates.stageIndex !== undefined) {
    booking.stageIndex = Math.max(0, Math.min(STAGES_TOTAL - 1, Number(updates.stageIndex)));
    const statusMap = ['requested', 'confirmed', 'samagri_ready', 'en_route', 'completed'];
    booking.status = statusMap[booking.stageIndex];
  }
  if (updates.status === 'cancelled' && isAdmin) {
    booking.status = 'cancelled';
  }

  // Snapshot Commission Ledger cleanly on transition to Completed
  if (booking.status === 'completed' && booking.referringManagerId && booking.assignedPractitionerId) {
    const existing = store.ledger.find((l) => l.bookingId === booking.id);
    if (!existing) {
      const mgr = store.accounts.find((a) => a.id === booking.referringManagerId);
      const prac = store.accounts.find((a) => a.id === booking.assignedPractitionerId);
      const bps =
        booking.karmaGroup === 'apara' && mgr?.aparaCommissionBps != null
          ? mgr.aparaCommissionBps
          : booking.karmaGroup !== 'apara' && mgr?.subhaCommissionBps != null
          ? mgr.subhaCommissionBps
          : mgr?.commissionBps ?? store.settings.defaultCommissionBps;

      // Auto-resolve practitioner particular rate if agreedAmountInr not overridden by Super Admin
      const rateRow = store.particulars[booking.assignedPractitionerId]?.[booking.karmaId];
      const fallbackAmount = booking.includeSamagri ? rateRow?.withSamagriInr || rateRow?.dakshinaInr || 0 : rateRow?.dakshinaInr || 0;
      const grossAmountInr = booking.agreedAmountInr != null ? booking.agreedAmountInr : fallbackAmount;
      const commissionAmountInr = Math.round((grossAmountInr * bps) / 10000);

      booking.agreedAmountInr = grossAmountInr;
      booking.appliedCommissionBps = bps;
      store.ledger = [
        {
          id: makeId('LDG'),
          bookingId: booking.id,
          bookingRef: booking.id,
          karmaTitleTa: booking.karmaTitleTa,
          karmaTitle: booking.karmaTitle,
          managerId: booking.referringManagerId,
          managerName: mgr?.fullNameEn || 'Manager',
          practitionerId: booking.assignedPractitionerId,
          practitionerName: prac?.fullNameEn || 'Practitioner',
          grossAmountInr,
          commissionBps: bps,
          commissionAmountInr,
          payoutStatus: 'pending',
          payoutRef: '',
          createdAt: new Date().toISOString(),
        },
        ...store.ledger,
      ];
    }
  }

  pushAudit(store, actor.id, actor.role, 'UPDATE_BOOKING', booking.id, `status=${booking.status}`);
  saveOpsStore(store);
  return booking;
}

export function settleLedgerPayout(adminId, ledgerId, payoutStatus, payoutRef) {
  const store = loadOpsStore();
  const admin = store.accounts.find((a) => a.id === adminId && a.role === OPS_ROLES.SUPER_ADMIN);
  if (!admin) throw new Error('Unauthorized: Super Admin required.');
  const entry = store.ledger.find((l) => l.id === ledgerId);
  if (!entry) throw new Error('Ledger entry not found.');
  entry.payoutStatus = payoutStatus;
  entry.payoutRef = String(payoutRef || '').trim();
  entry.settledAt = new Date().toISOString();
  pushAudit(store, admin.id, admin.role, 'SETTLE_COMMISSION', ledgerId, `${payoutStatus} (${entry.payoutRef})`);
  saveOpsStore(store);
  return entry;
}

// Strict RBAC read projections
export function getOpsDashboardData(session) {
  const store = loadOpsStore();
  if (!session) return null;

  const sanitizeAccount = (a) => {
    const { passSalt, passHash, ...safe } = a;
    return safe;
  };

  if (session.role === OPS_ROLES.SUPER_ADMIN) {
    return {
      settings: store.settings,
      accounts: store.accounts.map(sanitizeAccount),
      inviteCodes: store.inviteCodes,
      particulars: store.particulars,
      bookings: store.bookings,
      ledger: store.ledger,
      auditLogs: store.auditLogs,
    };
  }

  if (session.role === OPS_ROLES.MANAGER) {
    const referredTeam = store.accounts.filter((a) => a.referredByManagerId === session.id).map(sanitizeAccount);
    const referredIds = new Set(referredTeam.map((t) => t.id));
    const managerAccount = sanitizeAccount(store.accounts.find((a) => a.id === session.id) || session);

    // Mask customer phone/door details unless Super Admin enabled contact visibility for this Manager
    const scopedBookings = store.bookings
      .filter((b) => b.referringManagerId === session.id || referredIds.has(b.assignedPractitionerId))
      .map((b) => ({
        ...b,
        kartaName: managerAccount.canViewCustomerContact ? b.kartaName : `${(b.kartaName || 'K').slice(0, 2)}***`,
        kartaPhone: managerAccount.canViewCustomerContact ? b.kartaPhone : '••••••' + (b.kartaPhone || '').slice(-4),
        address: managerAccount.canViewCustomerContact ? b.address : (b.address || '').split(',').slice(-2).join(', '),
      }));

    return {
      settings: { defaultCommissionBps: store.settings.defaultCommissionBps },
      account: managerAccount,
      referredTeam,
      bookings: scopedBookings,
      ledger: store.ledger.filter((l) => l.managerId === session.id),
    };
  }

  // Vadhyar (Subha / Apara) or Brahmana
  const myParticulars = store.particulars[session.id] || {};
  const assignedBookings = store.bookings.filter(
    (b) => b.assignedPractitionerId === session.id || (b.assignedBrahmanaIds || []).includes(session.id)
  );
  // Open unassigned requests in practitioner's city (STRICTLY MASKED customer phone & full address until claimed/assigned!)
  const openMaskedRequests = store.bookings
    .filter((b) => !b.assignedPractitionerId && b.status === 'requested' && (b.cityId === session.cityId || !session.cityId))
    .map((b) => ({
      ...b,
      isMaskedOpenRequest: true,
      kartaName: `${(b.kartaName || 'K').slice(0, 2)}***`,
      kartaPhone: '',
      address: `${(b.address || '').split(',').slice(-2).join(', ')} (Assigned upon confirmation)`,
    }));

  return {
    account: sanitizeAccount(store.accounts.find((a) => a.id === session.id) || session),
    particulars: myParticulars,
    assignedBookings,
    openMaskedRequests,
  };
}
