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
