import React, { useState } from 'react';
import { BookOpen, Users, CheckCircle2, IndianRupee, ShieldCheck, CalendarCheck2 } from 'lucide-react';
import { SAMPRADAYAMS, SUTRAS, CITIES } from '../data/sankalpData';
import { formatInr } from '../utils/gstSplit';

const SAMPLE_DELEGATIONS = [
  { slot: '06:00 AM – 06:45 AM', family: 'Sri Raghavan (Mylapore)', ritual: 'Thai Amavasya Tharpanam', assignee: 'Brahmashri Sundararaman (Lead)' },
  { slot: '06:15 AM – 07:00 AM', family: 'Sri Venkatraman (Adyar)', ritual: 'Thai Amavasya Tharpanam', assignee: 'Vidwan Karthik Sastri (Sahaya)' },
  { slot: '07:15 AM – 08:00 AM', family: 'Sri Krishnan (West Mambalam)', ritual: 'Bodhayana Tharpanam', assignee: 'Vidwan Arvind Ghanapati (Sahaya)' },
  { slot: '08:15 AM – 10:30 AM', family: 'Smt. Meenakshi (Velachery)', ritual: 'Ganapathi Homam', assignee: 'Lead + Sishya Pranav' },
];

export default function VadhyarPartnerStudio() {
  const [form, setForm] = useState({
    name: '',
    patashala: '',
    sampradayam: 'Smarta',
    sutra: 'Apastamba',
    cityId: 'chennai',
    upiId: '',
    sahayaCount: '2',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.patashala.trim()) return;
    setSubmitted(true);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B1B]">
          For Pradhana Bruhaspathis & Sahaya Vadhyars
        </p>
        <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
          Dignified scheduling. Zero haggling. Direct Dakshina.
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#6E6E73] leading-relaxed">
          Sankalp honours Veda Patashala scholars with full Gauravam. Set your own Dakshina bands,
          receive 100% GST-exempt direct UPI transfers, and delegate peak Amavasya & Avani Avittam
          slots to your trained Sahaya Vadhyars without double-booking.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Patashala Registration Form */}
        <div className="lg:col-span-6 apple-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8860B] mb-4">
            <BookOpen className="w-4 h-4" />
            <span>Patashala Onboarding Application</span>
          </div>

          {submitted ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Application Logged for Advisory Board Verification</span>
              </div>
              <p className="text-sm text-emerald-900/90 leading-relaxed">
                Thank you, <strong>{form.name}</strong> ({form.patashala}). Your {form.sampradayam} /{' '}
                {form.sutra} Sutra credentials and {form.sahayaCount} Sahaya Vadhyar slots have been
                prepared for Patashala alumni confirmation.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-full bg-emerald-800 text-white text-xs font-medium cursor-pointer"
              >
                Submit Another Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                    Bruhaspathi Full Name *
                  </span>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Brahmashri S. Narayanan"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-sm text-[#1D1D1F]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                    Veda Patashala / Gurukulam *
                  </span>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Kanchi / Ahobila / Sringeri"
                    value={form.patashala}
                    onChange={(e) => setForm({ ...form, patashala: e.target.value })}
                    className="w-full rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-sm text-[#1D1D1F]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Sampradayam</span>
                  <select
                    value={form.sampradayam}
                    onChange={(e) => setForm({ ...form, sampradayam: e.target.value })}
                    className="w-full rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2.5 text-sm text-[#1D1D1F]"
                  >
                    {SAMPRADAYAMS.filter((s) => s.id !== 'all').map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Sutra</span>
                  <select
                    value={form.sutra}
                    onChange={(e) => setForm({ ...form, sutra: e.target.value })}
                    className="w-full rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2.5 text-sm text-[#1D1D1F]"
                  >
                    {SUTRAS.map((su) => (
                      <option key={su.id} value={su.id}>
                        {su.id}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">Primary City</span>
                  <select
                    value={form.cityId}
                    onChange={(e) => setForm({ ...form, cityId: e.target.value })}
                    className="w-full rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3 py-2.5 text-sm text-[#1D1D1F]"
                  >
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                    Direct UPI ID (For GST-Exempt Dakshina)
                  </span>
                  <input
                    type="text"
                    placeholder="name@okicici"
                    value={form.upiId}
                    onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                    className="w-full rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-sm text-[#1D1D1F]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-[#6E6E73] mb-1">
                    Linked Sahaya Vadhyars / Sishyas
                  </span>
                  <select
                    value={form.sahayaCount}
                    onChange={(e) => setForm({ ...form, sahayaCount: e.target.value })}
                    className="w-full rounded-2xl bg-[#FBF9F5] border border-black/[0.08] px-3.5 py-2.5 text-sm text-[#1D1D1F]"
                  >
                    <option value="0">Individual Practice Only</option>
                    <option value="2">2 Sahaya Vadhyars</option>
                    <option value="4">4+ Sahaya Vadhyars (Team)</option>
                  </select>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#323236] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Request Patashala Verification →
              </button>
            </form>
          )}
        </div>

        {/* Peak-Day Delegation + Dakshina Ledger */}
        <div className="lg:col-span-6 space-y-5">
          <div className="apple-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9E1B1B]">
                <Users className="w-4 h-4" />
                <span>Sahaya Delegation • Peak Morning Wave</span>
              </div>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FBF9F5] border border-black/[0.08]">
                Amavasya / Avani Avittam
              </span>
            </div>

            <div className="divide-y divide-black/[0.06]">
              {SAMPLE_DELEGATIONS.map((d) => (
                <div key={d.family} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#1D1D1F]">
                      {d.slot} • {d.ritual}
                    </p>
                    <p className="text-[#6E6E73]">{d.family}</p>
                  </div>
                  <span className="self-start sm:self-auto shrink-0 px-2.5 py-1 rounded-full bg-[#FBF9F5] border border-black/[0.07] font-medium text-[#1D1D1F]">
                    {d.assignee}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="apple-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                <IndianRupee className="w-4 h-4" />
                <span>Sample Monthly Dakshina Ledger</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-800 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> Tax-Separated
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#FBF9F5] p-3.5 border border-black/[0.05]">
                <p className="text-[11px] text-[#6E6E73]">Direct UPI Dakshina</p>
                <p className="mt-1 text-lg font-semibold text-[#1D1D1F]">{formatInr(84500)}</p>
              </div>
              <div className="rounded-2xl bg-[#FBF9F5] p-3.5 border border-black/[0.05]">
                <p className="text-[11px] text-[#6E6E73]">Ceremonies Completed</p>
                <p className="mt-1 text-lg font-semibold text-[#1D1D1F]">18 Karmas</p>
              </div>
              <div className="rounded-2xl bg-[#FBF9F5] p-3.5 border border-black/[0.05]">
                <p className="text-[11px] text-[#6E6E73]">GST Burden on Dakshina</p>
                <p className="mt-1 text-lg font-semibold text-emerald-700">₹0 (Exempt)</p>
              </div>
            </div>

            <p className="text-xs text-[#6E6E73] flex items-center gap-1.5">
              <CalendarCheck2 className="w-3.5 h-3.5 text-[#B8860B]" />
              Automatic annual receipt statements ready for Pradhana Bruhaspathis & Sahaya splits.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
