// Where the sun is over the Margalla Hills right now: azimuth (from north, clockwise) and altitude,
// in radians. Standard low-precision solar position (NOAA / Meeus); good to a fraction of a degree,
// which is plenty for lighting hills. No library, no network, no location permission.
const RAD = Math.PI / 180;
export const MARGALLA = { lat: 33.745, lon: 73.06 };

export function sunPosition(date = new Date(), { lat, lon } = MARGALLA) {
  const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;          // days since J2000
  const g = (357.529 + 0.98560028 * d) * RAD;                            // mean anomaly
  const q = 280.459 + 0.98564736 * d;                                    // mean longitude
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD;   // ecliptic longitude
  const e = (23.439 - 0.00000036 * d) * RAD;                             // obliquity
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;            // hours
  const ha = (gmst * 15 + lon) * RAD - ra;                               // hour angle
  const phi = lat * RAD;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(ha));
  return { az: (az + 2 * Math.PI) % (2 * Math.PI), alt };
}

// The moon over the Margalla Hills: azimuth and altitude (radians, same convention as the sun), and
// how much of it is lit (0 = new moon, 1 = full). Low-precision lunar position (Meeus, as in
// SunCalc): within about a degree, enough to light hills by moonlight.
export function moonPosition(date = new Date(), { lat, lon } = MARGALLA) {
  const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const L = (218.316 + 13.176396 * d) * RAD;              // ecliptic longitude
  const M = (134.963 + 13.064993 * d) * RAD;              // mean anomaly
  const F = (93.272 + 13.229350 * d) * RAD;               // mean distance
  const l = L + 6.289 * RAD * Math.sin(M), b = 5.128 * RAD * Math.sin(F);
  const e = 23.4397 * RAD;
  const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
  const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = (gmst * 15 + lon) * RAD - ra, phi = lat * RAD;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(ha));
  // phase: the angle between sun and moon as seen from Earth
  const g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  const Ls = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD;
  const sra = Math.atan2(Math.cos(e) * Math.sin(Ls), Math.cos(Ls)), sdec = Math.asin(Math.sin(e) * Math.sin(Ls));
  const elong = Math.acos(Math.sin(sdec) * Math.sin(dec) + Math.cos(sdec) * Math.cos(dec) * Math.cos(sra - ra));
  const sd = 149598000, md = 385001 - 20905 * Math.cos(M);
  const inc = Math.atan2(sd * Math.sin(elong), md - sd * Math.cos(elong));
  return { az: (az + 2 * Math.PI) % (2 * Math.PI), alt, lit: (1 + Math.cos(inc)) / 2 };
}
