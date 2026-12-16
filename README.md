# சங்கல்பம் • Sankalp

Tamil-first standalone progressive web app connecting Karta households and NRI families with seasoned **Vaideega Vadhyars** and **Brahmanas**, matched strictly by **Sampradayam, Veda, Sakha, Grihya Sutra, and Muhurtham**, with an isolated role-based `/ops` console for dispatch, referrals, private particular rates, and commission tracking.

## Core Highlights
- **Tamil-Default Bilingual Experience (`தமிழ் / EN`)**: Instant language switching and senior-friendly readable sizing (`அ+`), with zero public prices displayed to families.
- **Exact Lineage Matching & Auto-Match**: Match Vadhyars by Sampradayam, Veda, Grihya Sutra, and Vakkiya / Drik alignment—or submit a 1-tap Auto-Match request without choosing a specific priest.
- **Household Preparation + Samagri Checklists**: Every Subha, Pitru, and Apara ceremony clearly distinguishes items to keep ready at home from delivered Samagri kits, backed by interactive per-booking checkboxes.
- **Astronomical Panchangam & 90-Day Tithi Planner**: Computes local or GPS-based Sunrise, Sunset, Sangava Kala, Rahu Kalam, Yamagandam, plus upcoming Amavasya, Ekadashi, Pradosham, Pournami, and Masa Pirappu dates with `.ics` Calendar download.
- **Hidden Full-Cycle `/ops` Portal + Supabase PostgreSQL Schema**: Strictly separated from public users with salted SHA-256 passcodes / Supabase Auth + RLS across Super Admin, Referral Managers, Shubha/Apara Vadhyars, and Brahmanas.

## Development
```bash
npm install
npm run dev
npm run build
```
