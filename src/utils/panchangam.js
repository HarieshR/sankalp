// Pure astronomical solar & Vedic Panchangam calculation engine for South Indian cities & GPS coordinates.
// Uses NOAA solar declination/equation-of-time approximations for local Sunrise/Sunset,
// sidereal/synodic lunar approximations for Tithi, Nakshatra, Tamil solar month,
// and classical 8-part Vedic day division for Rahu Kalam, Yamagandam, Kuligai & Sangava Kala.

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3]; // Sun=0 .. Sat=6 (1-indexed eighth of daylight)
const YAMA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];
const KULI_SEGMENT = [7, 6, 5, 4, 3, 2, 1];

const TITHI_NAMES = [
  'Prathama', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Pournami',
  'Prathama', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

const TITHI_NAMES_TA = [
  'பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி',
  'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி',
  'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்தசி', 'பௌர்ணமி',
  'பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி',
  'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி',
  'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்தசி', 'அமாவாசை',
];

const NAKSHATRA_NAMES = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Moola', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta',
  'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const NAKSHATRA_NAMES_TA = [
  'அஸ்வினி', 'பரணி', 'கார்த்திகை', 'ரோஹிணி', 'மிருகசீரிஷம்', 'திருவாதிரை',
  'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்',
  'ஹஸ்தம்', 'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை',
  'மூலம்', 'பூராடம்', 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்',
  'சதயம்', 'பூரட்டாதி', 'உத்திரட்டாதி', 'ரேவதி',
];

const TAMIL_MONTHS = [
  { ta: 'தை', en: 'Thai', approxStartMonth: 1, approxStartDay: 15 },
  { ta: 'மாசி', en: 'Maasi', approxStartMonth: 2, approxStartDay: 13 },
  { ta: 'பங்குனி', en: 'Panguni', approxStartMonth: 3, approxStartDay: 15 },
  { ta: 'சித்திரை', en: 'Chithirai', approxStartMonth: 4, approxStartDay: 14 },
  { ta: 'வைகாசி', en: 'Vaikasi', approxStartMonth: 5, approxStartDay: 15 },
  { ta: 'ஆனி', en: 'Aani', approxStartMonth: 6, approxStartDay: 15 },
  { ta: 'ஆடி', en: 'Aadi', approxStartMonth: 7, approxStartDay: 17 },
  { ta: 'ஆவணி', en: 'Avani', approxStartMonth: 8, approxStartDay: 17 },
  { ta: 'புரட்டாசி', en: 'Purattasi', approxStartMonth: 9, approxStartDay: 17 },
  { ta: 'ஐப்பசி', en: 'Aippasi', approxStartMonth: 10, approxStartDay: 18 },
  { ta: 'கார்த்திகை', en: 'Karthigai', approxStartMonth: 11, approxStartDay: 17 },
  { ta: 'மார்கழி', en: 'Margazhi', approxStartMonth: 12, approxStartDay: 16 },
];

const WEEKDAYS = [
  'Sunday (Bhanuvasara)',
  'Monday (Somavasara)',
  'Tuesday (Mangalavasara)',
  'Wednesday (Budhavasara)',
  'Thursday (Guruvasara)',
  'Friday (Shukravasara)',
  'Saturday (Shanivasara)',
];

const WEEKDAYS_TA = [
  'ஞாயிறு (பானுவாசரம்)',
  'திங்கள் (சோமவாசரம்)',
  'செவ்வாய் (மங்களவாசரம்)',
  'புதன் (புதவாசரம்)',
  'வியாழன் (குருவாசரம்)',
  'வெள்ளி (சுக்ரவாசரம்)',
  'சனி (சனிவாசரம்)',
];

export function formatMinutes(totalMins) {
  const m = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
}

export function formatWindow(startMin, endMin) {
  return `${formatMinutes(startMin)} – ${formatMinutes(endMin)}`;
}

export function createCustomGpsCity(lat, lng) {
  return {
    id: 'gps-current',
    name: `My Location (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E)`,
    tamil: `என் இருப்பிடம் (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E)`,
    lat,
    lng,
    zones: ['Current GPS'],
    zonesTa: ['தற்போதைய இடம்'],
  };
}

export function computeTamilMonth(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  // Build candidate month starts across y-1..y+1 to find closest preceding Sankramana
  const starts = [];
  for (const yr of [y - 1, y, y + 1]) {
    for (const tm of TAMIL_MONTHS) {
      starts.push({
        ...tm,
        ms: Date.UTC(yr, tm.approxStartMonth - 1, tm.approxStartDay),
      });
    }
  }
  starts.sort((a, b) => a.ms - b.ms);
  let active = starts[0];
  for (const s of starts) {
    if (s.ms <= targetUtc) active = s;
    else break;
  }
  const dayInMonth = Math.floor((targetUtc - active.ms) / 86400000) + 1;
  return {
    monthTa: active.ta,
    monthEn: active.en,
    day: dayInMonth,
    isMasaPirappu: dayInMonth === 1,
  };
}

export function computeSolarTimes(dateStr, lat, lng, tzOffsetHours = 5.5) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const startOfYear = Date.UTC(y, 0, 0);
  const dayOfYear = Math.floor((dt.getTime() - startOfYear) / 86400000);

  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const zenith = 90.833 * RAD;
  const latRad = lat * RAD;
  const cosH =
    Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);

  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const haDeg = Math.acos(clampedCosH) * DEG;

  const sunriseUtcMin = 720 - 4 * (lng + haDeg) - eqTime;
  const sunsetUtcMin = 720 - 4 * (lng - haDeg) - eqTime;
  const solarNoonUtcMin = 720 - 4 * lng - eqTime;

  const offsetMin = tzOffsetHours * 60;
  return {
    sunriseMin: Math.round(sunriseUtcMin + offsetMin),
    sunsetMin: Math.round(sunsetUtcMin + offsetMin),
    solarNoonMin: Math.round(solarNoonUtcMin + offsetMin),
    weekdayIdx: dt.getUTCDay(),
  };
}

export function computeLunarTithi(dateStr, tradition = 'Drik') {
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetMs = Date.UTC(y, m - 1, d, 6, 30, 0);
  const refNewMoonMs = Date.UTC(2026, 11, 9, 0, 52, 0);
  const synodicDays = 29.530588853;
  const siderealDays = 27.321661;
  const elapsedDays = (targetMs - refNewMoonMs) / 86400000;
  const cyclePos = ((elapsedDays % synodicDays) + synodicDays) % synodicDays;

  const adjustedPos = tradition === 'Vakkiya' ? (cyclePos + 0.12) % synodicDays : cyclePos;
  const tithiFloat = (adjustedPos / synodicDays) * 30;
  const tithiIndex = Math.floor(tithiFloat) % 30;
  const paksha = tithiIndex < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const pakshaTa = tithiIndex < 15 ? 'சுக்ல பக்ஷம் (வளர்பிறை)' : 'கிருஷ்ண பக்ஷம் (தேய்பிறை)';
  const name = TITHI_NAMES[tithiIndex];
  const tithiNameTa = TITHI_NAMES_TA[tithiIndex];

  // Sidereal nakshatra estimation anchored to Purva Bhadrapada/Uttara Bhadrapada around Shukla Ashtami Dec 17 2026
  const refNakIndex = 24;
  const siderealPos = ((elapsedDays % siderealDays) + siderealDays) % siderealDays;
  const nakIndex = (Math.floor((siderealPos / siderealDays) * 27) + refNakIndex - 7 + 27) % 27;

  return {
    paksha,
    pakshaTa,
    tithiName: name,
    tithiNameTa,
    tithiNumber: (tithiIndex % 15) + 1,
    nakshatra: NAKSHATRA_NAMES[nakIndex],
    nakshatraTa: NAKSHATRA_NAMES_TA[nakIndex],
    isAmavasya: name === 'Amavasya',
    isPournami: name === 'Pournami',
    isEkadashi: name === 'Ekadashi',
    isPradosham: name === 'Trayodashi',
  };
}

export function getDailyPanchangam(dateStr, city, tradition = 'Vakkiya') {
  const { sunriseMin, sunsetMin, solarNoonMin, weekdayIdx } = computeSolarTimes(dateStr, city.lat, city.lng);
  const daylight = sunsetMin - sunriseMin;
  const eighth = daylight / 8;

  const segWindow = (segNum) => {
    const start = Math.round(sunriseMin + (segNum - 1) * eighth);
    const end = Math.round(sunriseMin + segNum * eighth);
    return { startMin: start, endMin: end, label: formatWindow(start, end) };
  };

  const rahu = segWindow(RAHU_SEGMENT[weekdayIdx]);
  const yamagandam = segWindow(YAMA_SEGMENT[weekdayIdx]);
  const kuligai = segWindow(KULI_SEGMENT[weekdayIdx]);

  const brahmaMuhurtham = {
    startMin: sunriseMin - 96,
    endMin: sunriseMin - 48,
    label: formatWindow(sunriseMin - 96, sunriseMin - 48),
  };
  const pratahSandhya = {
    startMin: sunriseMin - 24,
    endMin: sunriseMin + 48,
    label: formatWindow(sunriseMin - 24, sunriseMin + 48),
  };
  const sangavaKala = {
    startMin: Math.round(sunriseMin + daylight * 0.2),
    endMin: Math.round(sunriseMin + daylight * 0.4),
    label: formatWindow(sunriseMin + daylight * 0.2, sunriseMin + daylight * 0.4),
  };
  const abhijit = {
    startMin: solarNoonMin - 24,
    endMin: solarNoonMin + 24,
    label: formatWindow(solarNoonMin - 24, solarNoonMin + 24),
  };
  const sayamSandhya = {
    startMin: sunsetMin - 24,
    endMin: sunsetMin + 36,
    label: formatWindow(sunsetMin - 24, sunsetMin + 36),
  };

  const lunar = computeLunarTithi(dateStr, tradition);
  const tamilCalendar = computeTamilMonth(dateStr);

  return {
    dateStr,
    tradition,
    tamilCalendar,
    cityName: city.name,
    cityNameTa: city.tamil || city.name,
    weekday: WEEKDAYS[weekdayIdx],
    weekdayTa: WEEKDAYS_TA[weekdayIdx],
    sunrise: formatMinutes(sunriseMin),
    sunset: formatMinutes(sunsetMin),
    sunriseMin,
    sunsetMin,
    brahmaMuhurtham,
    pratahSandhya,
    sangavaKala,
    abhijit,
    sayamSandhya,
    rahu,
    yamagandam,
    kuligai,
    lunar,
  };
}

export function computeUpcomingSpecialDays(startDateStr, city, tradition = 'Vakkiya', horizonDays = 90) {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const startUtc = Date.UTC(y, m - 1, d, 0, 0, 0);
  const results = [];

  for (let offset = 0; offset < horizonDays; offset += 1) {
    const cur = new Date(startUtc + offset * 86400000);
    const iso = cur.toISOString().slice(0, 10);
    const lunar = computeLunarTithi(iso, tradition);
    const tamilCal = computeTamilMonth(iso);

    const flags = [];
    if (lunar.isAmavasya) flags.push({ kind: 'amavasya', karmaId: 'amavasya-tharpanam' });
    if (tamilCal.isMasaPirappu) flags.push({ kind: 'masapirappu', karmaId: 'amavasya-tharpanam' });
    if (lunar.isEkadashi) flags.push({ kind: 'ekadashi', karmaId: 'ganapathi-homam' });
    if (lunar.isPradosham) flags.push({ kind: 'pradosham', karmaId: 'sudarshana-homam' });
    if (lunar.isPournami) flags.push({ kind: 'pournami', karmaId: 'sudarshana-homam' });

    if (flags.length > 0) {
      const solar = computeSolarTimes(iso, city.lat, city.lng);
      for (const fl of flags) {
        results.push({
          dateStr: iso,
          kind: fl.kind,
          karmaId: fl.karmaId,
          tamilMonthTa: `${tamilCal.monthTa} ${tamilCal.day}`,
          tamilMonthEn: `${tamilCal.monthEn} ${tamilCal.day}`,
          weekday: WEEKDAYS[solar.weekdayIdx],
          weekdayTa: WEEKDAYS_TA[solar.weekdayIdx],
          paksha: lunar.paksha,
          pakshaTa: lunar.pakshaTa,
          tithiName: lunar.tithiName,
          tithiNameTa: lunar.tithiNameTa,
          sunrise: formatMinutes(solar.sunriseMin),
        });
      }
    }
  }
  return results;
}

export function buildIcsCalendarEvent({
  uid,
  title,
  description = '',
  location = '',
  dateStr,
  startTime24 = '06:30',
  durationMins = 90,
}) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = startTime24 === 'express' ? [9, 0] : startTime24.split(':').map(Number);
  const startUtc = new Date(Date.UTC(y, m - 1, d, hh, mm, 0) - 5.5 * 3600000);
  const endUtc = new Date(startUtc.getTime() + Number(durationMins || 90) * 60000);
  const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const esc = (s) => String(s || '').replace(/\n/g, '\\n').replace(/,/g, '\\,');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sankalp//Vaideega Almanac//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid || `${dateStr}-${Date.now()}@sankalp`}`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startUtc)}`,
    `DTEND:${fmt(endUtc)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(description)}`,
    `LOCATION:${esc(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function checkSlotSafety(dateStr, startHour24, durationMins, city, tradition = 'Vakkiya', lang = 'ta') {
  const panchangam = getDailyPanchangam(dateStr, city, tradition);
  const [hh, mm] = startHour24.split(':').map(Number);
  const slotStart = hh * 60 + mm;
  const slotEnd = slotStart + durationMins;

  const overlaps = (w) => Math.max(slotStart, w.startMin) < Math.min(slotEnd, w.endMin);

  const warnings = [];
  if (overlaps(panchangam.rahu)) {
    warnings.push(
      lang === 'ta'
        ? `ராகு காலத்துடன் பொருந்துகிறது (${panchangam.rahu.label})`
        : `Overlaps Rahu Kalam (${panchangam.rahu.label})`
    );
  }
  if (overlaps(panchangam.yamagandam)) {
    warnings.push(
      lang === 'ta'
        ? `எமகண்டத்துடன் பொருந்துகிறது (${panchangam.yamagandam.label})`
        : `Overlaps Yamagandam (${panchangam.yamagandam.label})`
    );
  }

  return {
    isSafe: warnings.length === 0,
    warnings,
    panchangam,
  };
}
