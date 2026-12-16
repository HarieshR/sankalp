// Pure astronomical solar & Vedic Panchangam calculation engine for South Indian cities.
// Uses NOAA solar declination/equation-of-time approximations for local Sunrise/Sunset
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

const WEEKDAYS = ['Sunday (Bhanuvasara)', 'Monday (Somavasara)', 'Tuesday (Mangalavasara)', 'Wednesday (Budhavasara)', 'Thursday (Guruvasara)', 'Friday (Shukravasara)', 'Saturday (Shanivasara)'];

function toMinutesFromMidnight(hoursFloat) {
  let mins = Math.round(hoursFloat * 60);
  mins = ((mins % 1440) + 1440) % 1440;
  return mins;
}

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

export function computeSolarTimes(dateStr, lat, lng, tzOffsetHours = 5.5) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const startOfYear = Date.UTC(y, 0, 0);
  const dayOfYear = Math.floor((dt.getTime() - startOfYear) / 86400000);

  // Fractional year gamma in radians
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
  // Reference New Moon: 2026-12-09 00:52 UTC (approx JD 2461383.536)
  const targetMs = Date.UTC(y, m - 1, d, 6, 30, 0); // ~12:00 IST
  const refNewMoonMs = Date.UTC(2026, 11, 9, 0, 52, 0);
  const synodicDays = 29.530588853;
  const elapsedDays = (targetMs - refNewMoonMs) / 86400000;
  const cyclePos = ((elapsedDays % synodicDays) + synodicDays) % synodicDays;

  // Vakkiya often shifts lunar phase boundary slightly (~2-4 hours relative to Drik)
  const adjustedPos = tradition === 'Vakkiya' ? (cyclePos + 0.12) % synodicDays : cyclePos;
  const tithiFloat = (adjustedPos / synodicDays) * 30;
  const tithiIndex = Math.floor(tithiFloat) % 30;
  const paksha = tithiIndex < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const name = TITHI_NAMES[tithiIndex];

  return {
    paksha,
    tithiName: name,
    tithiNumber: (tithiIndex % 15) + 1,
    isAmavasya: name === 'Amavasya',
    isPournami: name === 'Pournami',
    isEkadashi: name === 'Ekadashi',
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

  // Sandhyavandanam & Kanchi Mahaperiyava's Sangava Kala (~2.4 hrs = 1/5th of daylight)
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

  return {
    dateStr,
    tradition,
    cityName: city.name,
    weekday: WEEKDAYS[weekdayIdx],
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

// Parse a slot start time like "06:30" (24h) and duration mins to check overlap with Rahu / Yamagandam
export function checkSlotSafety(dateStr, startHour24, durationMins, city, tradition = 'Vakkiya') {
  const panchangam = getDailyPanchangam(dateStr, city, tradition);
  const [hh, mm] = startHour24.split(':').map(Number);
  const slotStart = hh * 60 + mm;
  const slotEnd = slotStart + durationMins;

  const overlaps = (w) => Math.max(slotStart, w.startMin) < Math.min(slotEnd, w.endMin);

  const warnings = [];
  if (overlaps(panchangam.rahu)) {
    warnings.push(`Overlaps Rahu Kalam (${panchangam.rahu.label})`);
  }
  if (overlaps(panchangam.yamagandam)) {
    warnings.push(`Overlaps Yamagandam (${panchangam.yamagandam.label})`);
  }

  return {
    isSafe: warnings.length === 0,
    warnings,
    panchangam,
  };
}
