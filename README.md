# Sankalp (सङ्कल्पम् • சங்கல்பம்)

Standalone web application for connecting Karta households and NRI families with Veda-Patashala verified **Vaideega Vadhyars** (Bruhaspathis), matched strictly by **Sampradayam, Veda, Sakha, Grihya Sutra, and Muhurtham**.

Designed with an Apple-minimal sacred aesthetic and built to launch cleanly standalone while sharing a DPDP-2023-compliant identity bridge with the broader **Digital Agrahara** ecosystem.

## Core Features

- **Sampradaya Matrix Matching**: Filter verified Bruhaspathis by Sampradayam (`Smarta`, `Vadakalai`, `Thenkalai`, `Madhva`), Veda (`Krishna Yajurveda`, `Rig Veda`, `Sama Veda`, `Shukla Yajurveda`), Grihya Sutra (`Apastamba`, `Bodhayana`, `Ashvalayana`, `Drahyayana`, `Katyayana`), and Almanac (`Vakkiya` vs `Drik`).
- **Dual Booking Modes**:
  - **Scheduled Muhurtham** (85–90% volume: Grihapravesam, Ayushya Homam, Upanayanam, Amavasya Tharpanam, Srardham).
  - **Sankalp Express** (10–15% urgent volume: dignified 2–3 hour dispatch for Apara Karmas & peak-day backups).
- **Location-Aware Astronomical Panchangam**: Computes local Sunrise/Sunset, **Sangava Kala** (Kanchi Mahaperiyava's guidance for office-goers), Rahu Kalam, Yamagandam, Kuligai, and slot overlap warnings.
- **GST-Optimized Split Payment**: Separates direct UPI Dakshina to the Vadhyar (GST-exempt under Notification No. 12/2017) from the transparent Platform Seva Fee (18% GST on tech fee only).
- **Karta Vault & NRI Parent Care**: Saves family Gothram, Nakshatram, Sutra, Jeerandhi preferences, live milestone dispatch tracking, and printable Digital Dakshina Receipts.
- **For Bruhaspathis (Partner Studio)**: Patashala verification onboarding, Sahaya Vadhyar peak-day delegation planner, and direct Dakshina ledger.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

See [DEPLOY.md](./DEPLOY.md) for Vercel free hosting and future Oracle VPS deployment instructions.
