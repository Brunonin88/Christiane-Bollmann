/* Horoskop-Rechner – Christiane Bollmann
   Astronomische Berechnung nach P. Schlyter ("How to compute planetary positions"),
   Häuser nach Placidus (Gleiche Häuser jenseits des Polarkreises).
   Tropischer Tierkreis. Alle Berechnungen laufen nur im Browser. */
(function (root) {
  'use strict';
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;
  function rev(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sind(x) { return Math.sin(x * RAD); }
  function cosd(x) { return Math.cos(x * RAD); }
  function atan2d(y, x) { return Math.atan2(y, x) * DEG; }

  function kepler(M, e) {
    var E = M + e * DEG * sind(M) * (1 + e * cosd(M));
    for (var k = 0; k < 30; k++) {
      var dE = (E - e * DEG * sind(E) - M) / (1 - e * cosd(E));
      E -= dE;
      if (Math.abs(dE) < 1e-7) break;
    }
    return E;
  }

  function sun(d) {
    var w = 282.9404 + 4.70935e-5 * d, e = 0.016709 - 1.151e-9 * d;
    var M = rev(356.0470 + 0.9856002585 * d);
    var E = kepler(M, e);
    var xv = cosd(E) - e, yv = Math.sqrt(1 - e * e) * sind(E);
    var v = atan2d(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var lon = rev(v + w);
    return { lon: lon, r: r, x: r * cosd(lon), y: r * sind(lon), M: M, w: w };
  }

  function moon(d, s) {
    var N = 125.1228 - 0.0529538083 * d, i = 5.1454, w = 318.0634 + 0.1643573223 * d;
    var e = 0.054900, a = 60.2666, M = rev(115.3654 + 13.0649929509 * d);
    var E = kepler(M, e);
    var xv = a * (cosd(E) - e), yv = a * Math.sqrt(1 - e * e) * sind(E);
    var v = atan2d(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var xh = r * (cosd(N) * cosd(v + w) - sind(N) * sind(v + w) * cosd(i));
    var yh = r * (sind(N) * cosd(v + w) + cosd(N) * sind(v + w) * cosd(i));
    var lon = atan2d(yh, xh);
    var Ms = s.M, Ls = s.M + s.w, Lm = M + w + N, D = Lm - Ls, F = Lm - N;
    lon += -1.274 * sind(M - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Ms)
      - 0.059 * sind(2 * M - 2 * D) - 0.057 * sind(M - 2 * D + Ms) + 0.053 * sind(M + 2 * D)
      + 0.046 * sind(2 * D - Ms) + 0.041 * sind(M - Ms) - 0.035 * sind(D)
      - 0.031 * sind(M + Ms) - 0.015 * sind(2 * F - 2 * D) + 0.011 * sind(M - 4 * D);
    return { lon: rev(lon), node: rev(N) };
  }

  var EL = {
    merkur: [48.3313, 3.24587e-5, 7.0047, 5.00e-8, 29.1241, 1.01444e-5, 0.387098, 0, 0.205635, 5.59e-10, 168.6562, 4.0923344368],
    venus: [76.6799, 2.46590e-5, 3.3946, 2.75e-8, 54.8910, 1.38374e-5, 0.723330, 0, 0.006773, -1.302e-9, 48.0052, 1.6021302244],
    mars: [49.5574, 2.11081e-5, 1.8497, -1.78e-8, 286.5016, 2.92961e-5, 1.523688, 0, 0.093405, 2.516e-9, 18.6021, 0.5240207766],
    jupiter: [100.4542, 2.76854e-5, 1.3030, -1.557e-7, 273.8777, 1.64505e-5, 5.20256, 0, 0.048498, 4.469e-9, 19.8950, 0.0830853001],
    saturn: [113.6634, 2.38980e-5, 2.4886, -1.081e-7, 339.3939, 2.97661e-5, 9.55475, 0, 0.055546, -9.499e-9, 316.9670, 0.0334442282],
    uranus: [74.0005, 1.3978e-5, 0.7733, 1.9e-8, 96.6612, 3.0565e-5, 19.18171, -1.55e-8, 0.047318, 7.45e-9, 142.5905, 0.011725806],
    neptun: [131.7806, 3.0173e-5, 1.7700, -2.55e-7, 272.8461, -6.027e-6, 30.05826, 3.313e-8, 0.008606, 2.15e-9, 260.2471, 0.005995147]
  };

  function helio(name, d) {
    var p = EL[name];
    var N = p[0] + p[1] * d, i = p[2] + p[3] * d, w = p[4] + p[5] * d;
    var a = p[6] + p[7] * d, e = p[8] + p[9] * d, M = rev(p[10] + p[11] * d);
    var E = kepler(M, e);
    var xv = a * (cosd(E) - e), yv = a * Math.sqrt(1 - e * e) * sind(E);
    var v = atan2d(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var xh = r * (cosd(N) * cosd(v + w) - sind(N) * sind(v + w) * cosd(i));
    var yh = r * (sind(N) * cosd(v + w) + cosd(N) * sind(v + w) * cosd(i));
    var zh = r * sind(v + w) * sind(i);
    var lon = atan2d(yh, xh), lat = atan2d(zh, Math.sqrt(xh * xh + yh * yh));
    return { lon: lon, lat: lat, r: r, M: M };
  }

  function pluto(d) {
    var S = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
    var lon = 238.9508 + 0.00400703 * d - 19.799 * sind(P) + 19.848 * cosd(P)
      + 0.897 * sind(2 * P) - 4.956 * cosd(2 * P) + 0.610 * sind(3 * P) + 1.211 * cosd(3 * P)
      - 0.341 * sind(4 * P) - 0.190 * cosd(4 * P) + 0.128 * sind(5 * P) - 0.034 * cosd(5 * P)
      - 0.038 * sind(6 * P) + 0.031 * cosd(6 * P) + 0.020 * sind(S - P) - 0.010 * cosd(S - P);
    var lat = -3.9082 - 5.453 * sind(P) - 14.975 * cosd(P) + 3.527 * sind(2 * P) + 1.673 * cosd(2 * P)
      - 1.051 * sind(3 * P) + 0.328 * cosd(3 * P) + 0.179 * sind(4 * P) - 0.292 * cosd(4 * P)
      + 0.019 * sind(5 * P) + 0.100 * cosd(5 * P) - 0.031 * sind(6 * P) - 0.026 * cosd(6 * P)
      + 0.011 * cosd(S - P);
    var r = 40.72 + 6.68 * sind(P) + 6.90 * cosd(P) - 1.18 * sind(2 * P) - 0.03 * cosd(2 * P)
      + 0.15 * sind(3 * P) - 0.14 * cosd(3 * P);
    lon += 3.82394e-5 * d; /* Präzession von J2000 auf das Äquinoktium des Datums */
    return { lon: lon, lat: lat, r: r };
  }

  function geoLon(name, d, s) {
    if (name === 'sonne') return s.lon;
    var h;
    if (name === 'pluto') { h = pluto(d); }
    else {
      h = helio(name, d);
      if (name === 'jupiter' || name === 'saturn' || name === 'uranus') {
        var Mj = rev(19.8950 + 0.0830853001 * d), Ms = rev(316.9670 + 0.0334442282 * d), Mu = rev(142.5905 + 0.011725806 * d);
        if (name === 'jupiter') h.lon += -0.332 * sind(2 * Mj - 5 * Ms - 67.6) - 0.056 * sind(2 * Mj - 2 * Ms + 21)
          + 0.042 * sind(3 * Mj - 5 * Ms + 21) - 0.036 * sind(Mj - 2 * Ms) + 0.022 * cosd(Mj - Ms)
          + 0.023 * sind(2 * Mj - 3 * Ms + 52) - 0.016 * sind(Mj - 5 * Ms - 69);
        if (name === 'saturn') h.lon += 0.812 * sind(2 * Mj - 5 * Ms - 67.6) - 0.229 * cosd(2 * Mj - 4 * Ms - 2)
          + 0.119 * sind(Mj - 2 * Ms - 3) + 0.046 * sind(2 * Mj - 6 * Ms - 69) + 0.014 * sind(Mj - 3 * Ms + 32);
        if (name === 'uranus') h.lon += 0.040 * sind(Ms - 2 * Mu + 6) + 0.035 * sind(Ms - 3 * Mu + 33) - 0.015 * sind(Mj - Mu + 20);
      }
    }
    var xh = h.r * cosd(h.lon) * cosd(h.lat), yh = h.r * sind(h.lon) * cosd(h.lat);
    return rev(atan2d(yh + s.y, xh + s.x));
  }

  var PLANETEN = ['sonne', 'mond', 'merkur', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun', 'pluto', 'knoten'];

  function lonAt(name, d) {
    var s = sun(d);
    if (name === 'mond') return moon(d, s).lon;
    if (name === 'knoten') return moon(d, s).node;
    return geoLon(name, d, s);
  }

  function diff(a, b) { var x = rev(a - b); return x > 180 ? x - 360 : x; }

  /* d = Tage seit 2000 Jan 0.0 UT (JD - 2451543.5) */
  function dayNumber(dateUtc) { return dateUtc.getTime() / 86400000 + 2440587.5 - 2451543.5; }

  function obliquity(d) { return 23.4393 - 3.563e-7 * d; }

  function lst(d, lonEast) {
    var jd = d + 2451543.5, T = (jd - 2451545.0) / 36525;
    var gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T;
    return rev(gmst + lonEast);
  }

  function eclFromRa(ra, eps) { return rev(atan2d(sind(ra), cosd(ra) * cosd(eps))); }

  function angles(d, lat, lonEast) {
    var eps = obliquity(d), ramc = lst(d, lonEast);
    var mc = eclFromRa(ramc, eps);
    var asc = rev(atan2d(cosd(ramc), -(sind(ramc) * cosd(eps) + Math.tan(lat * RAD) * sind(eps))));
    return { asc: asc, mc: mc, ramc: ramc, eps: eps };
  }

  function placidus(an, lat) {
    var eps = an.eps, ramc = an.ramc, cusps = new Array(13), tl = Math.tan(lat * RAD);
    function cusp(fn) {
      var ra = ramc + 30, lam = eclFromRa(ra, eps);
      for (var k = 0; k < 50; k++) {
        var dec = Math.asin(sind(eps) * sind(lam)) * DEG;
        var x = tl * Math.tan(dec * RAD);
        if (Math.abs(x) >= 1) return null;
        var ad = Math.asin(x) * DEG;
        var nra = fn(90 + ad, 90 - ad);
        var nl = eclFromRa(nra, eps);
        if (Math.abs(diff(nl, lam)) < 1e-6) { lam = nl; break; }
        lam = nl;
      }
      return lam;
    }
    var c11 = cusp(function (dsa) { return ramc + dsa / 3; });
    var c12 = cusp(function (dsa) { return ramc + 2 * dsa / 3; });
    var c2 = cusp(function (dsa, nsa) { return ramc + 180 - 2 * nsa / 3; });
    var c3 = cusp(function (dsa, nsa) { return ramc + 180 - nsa / 3; });
    if (c11 === null || c12 === null || c2 === null || c3 === null) return null;
    cusps[10] = an.mc; cusps[11] = c11; cusps[12] = c12; cusps[1] = an.asc; cusps[2] = c2; cusps[3] = c3;
    cusps[4] = rev(an.mc + 180); cusps[5] = rev(c11 + 180); cusps[6] = rev(c12 + 180);
    cusps[7] = rev(an.asc + 180); cusps[8] = rev(c2 + 180); cusps[9] = rev(c3 + 180);
    return cusps;
  }

  function equalHouses(asc) {
    var c = new Array(13);
    for (var h = 1; h <= 12; h++) c[h] = rev(asc + (h - 1) * 30);
    return c;
  }

  function houseOf(lon, cusps) {
    for (var h = 1; h <= 12; h++) {
      var a = cusps[h], b = cusps[h === 12 ? 1 : h + 1];
      var span = rev(b - a), pos = rev(lon - a);
      if (pos < span) return h;
    }
    return 1;
  }

  var ASPEKTE = [
    { name: 'Konjunktion', winkel: 0, orbis: 8, sym: '☌' },
    { name: 'Sextil', winkel: 60, orbis: 4, sym: '⚹' },
    { name: 'Quadrat', winkel: 90, orbis: 7, sym: '□' },
    { name: 'Trigon', winkel: 120, orbis: 7, sym: '△' },
    { name: 'Opposition', winkel: 180, orbis: 8, sym: '☍' }
  ];

  function aspects(points) {
    var out = [];
    for (var i = 0; i < points.length; i++) {
      for (var j = i + 1; j < points.length; j++) {
        if (points[i].id === 'knoten' || points[j].id === 'knoten') continue;
        var sep = Math.abs(diff(points[i].lon, points[j].lon));
        for (var k = 0; k < ASPEKTE.length; k++) {
          var A = ASPEKTE[k], orb = Math.abs(sep - A.winkel);
          var lim = A.orbis + ((points[i].id === 'sonne' || points[i].id === 'mond' || points[j].id === 'sonne' || points[j].id === 'mond') ? 2 : 0);
          if (orb <= lim) { out.push({ a: points[i], b: points[j], typ: A, orb: orb }); break; }
        }
      }
    }
    out.sort(function (x, y) { return x.orb - y.orb; });
    return out;
  }

  /* lokale Zeit in einer IANA-Zeitzone -> UTC (inkl. historischer Sommerzeit) */
  function tzOffsetMinutes(utcMs, tz) {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var p = {}; f.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = x.value; });
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return Math.round((asUtc - utcMs) / 60000);
  }
  function localToUtc(y, mo, da, h, mi, tz) {
    var guess = Date.UTC(y, mo - 1, da, h, mi);
    var off = tzOffsetMinutes(guess, tz);
    var utc = guess - off * 60000;
    var off2 = tzOffsetMinutes(utc, tz);
    if (off2 !== off) utc = guess - off2 * 60000;
    return { date: new Date(utc), offset: off2 };
  }

  function chart(opts) {
    /* opts: {utc: Date, lat, lon, zeitBekannt} */
    var d = dayNumber(opts.utc), dPrev = d - 0.5, dNext = d + 0.5;
    var pts = PLANETEN.map(function (id) {
      var lon = lonAt(id, d);
      var speed = diff(lonAt(id, dNext), lonAt(id, dPrev));
      return { id: id, lon: lon, rueck: id !== 'sonne' && id !== 'mond' && id !== 'knoten' && speed < 0 };
    });
    var res = { punkte: pts, d: d, zeitBekannt: opts.zeitBekannt };
    if (opts.zeitBekannt) {
      var an = angles(d, opts.lat, opts.lon);
      var cusps = Math.abs(opts.lat) < 66 ? placidus(an, opts.lat) : null;
      res.system = cusps ? 'Placidus' : 'Gleiche Häuser';
      res.haeuser = cusps || equalHouses(an.asc);
      res.asc = an.asc; res.mc = an.mc;
      pts.forEach(function (p) { p.haus = houseOf(p.lon, res.haeuser); });
      res.aspekte = aspects(pts.concat([{ id: 'asc', lon: an.asc }, { id: 'mc', lon: an.mc }]));
    } else {
      res.aspekte = aspects(pts);
    }
    return res;
  }

  function moonToday(now) {
    var d = dayNumber(now), s = sun(d), m = moon(d, s);
    var elong = rev(m.lon - s.lon);
    var illum = (1 - cosd(elong)) / 2;
    return { mondLon: m.lon, sonneLon: s.lon, elong: elong, illum: illum, zunehmend: elong < 180 };
  }

  root.Horoskop = { chart: chart, localToUtc: localToUtc, moonToday: moonToday, rev: rev, diff: diff, lonAt: lonAt, dayNumber: dayNumber, angles: angles, placidus: placidus };
  if (typeof module !== 'undefined') module.exports = root.Horoskop;
})(typeof window !== 'undefined' ? window : globalThis);
