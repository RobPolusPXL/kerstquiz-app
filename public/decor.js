'use strict';
/* tv-decor: lampjes in de kerstbomen en de slee van de kerstman (enkel op het tv-scherm) */
(function () {
  const COL = { r: '#ff5a4a', y: '#ffd35c', g: '#5fe3aa', b: '#6ec6ff' };
  const LIGHT = { r: '#ffc4bc', y: '#fff6c9', g: '#d5ffec', b: '#dff3ff' };

  /* ---- bomen: coördinaten in de tekening van 200 x 130, zelfde plaats als de bomen in style.css ---- */
  /* x y straal kleur: exact op de bolletjes en sterren van de boomtekening */
  const TREES = {
    left: ['50 39 4.2 y', '55.2 79.8 2.75 b', '37.5 88.2 2.75 r', '64.6 96.6 2.7 y', '122 69 3 y', '125.5 97.2 2.25 b'],
    right: ['150 23 5 y', '156.2 71 3.25 r', '135.1 81 3.25 b', '167.4 91 3.2 y', '78 65 3 y', '81.7 95 2.25 y', '69.1 101 2.2 r']
  };
  for (const side of ['left', 'right']) {
    const box = document.createElement('div');
    box.className = 'treelights ' + side;
    TREES[side].forEach((t) => {
      const [x, y, r, c] = t.split(' ');
      const el = document.createElement('i');
      el.innerHTML = '<b></b>';
      el.style.left = (x - r) / 2 + '%'; el.style.top = (y - r) / 1.3 + '%';
      el.style.width = r + '%'; el.style.height = r * 2 / 1.3 + '%';
      el.style.setProperty('--c', COL[c]);
      el.style.setProperty('--l', LIGHT[c]);
      el.style.setProperty('--d', (1.6 + Math.random() * 2.4).toFixed(2) + 's');
      el.style.setProperty('--w', (-Math.random() * 4).toFixed(2) + 's');
      box.appendChild(el);
    });
    document.body.appendChild(box);
  }

  /* ---- slee ---- */
  const deer = (x, y) => `<g transform="translate(${x} ${y})">
    <g fill="none" stroke="#7a4f2c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M58 66 L76 76 L88 71"/><path d="M52 68 L68 84 L79 82"/><path d="M20 64 L7 78 L-4 76"/><path d="M26 68 L15 86 L4 89"/></g>
    <path d="M14 56 L6 50 L13 49 Z" fill="#f3e3cc"/>
    <ellipse cx="39" cy="58" rx="27" ry="13" fill="#9a6a3f"/>
    <path d="M50 58 L68 29 L80 37 L65 66 Z" fill="#9a6a3f"/><path d="M66 63 L78 40 L73 38 Z" fill="#f3e3cc"/>
    <ellipse cx="81" cy="32" rx="13" ry="7.5" transform="rotate(14 81 32)" fill="#9a6a3f"/><circle cx="92.5" cy="34.5" r="3" fill="#2c1a10"/><circle cx="81" cy="29.5" r="1.7" fill="#1d120b"/>
    <path d="M70 27 L61 22 L69 32 Z" fill="#7a4f2c"/>
    <g fill="none" stroke="#e6cfa6" stroke-width="3" stroke-linecap="round"><path d="M74 25 Q66 14 70 1"/><path d="M69.5 14 L60 7"/><path d="M69 8 L77 2"/><path d="M78 25 Q79 14 87 6"/><path d="M80 15 L74 9"/></g>
    <path d="M57 47 L67 68" stroke="#e0463a" stroke-width="5"/><circle cx="66" cy="70" r="3.4" fill="#ffd35c"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 160" width="100%" height="100%">
    <path d="M120 72 Q300 104 598 62" fill="none" stroke="#ffd35c" stroke-width="2.4"/>
    ${deer(500, 6)}${deer(405, 20)}${deer(310, 8)}${deer(215, 22)}
    <g>
      <path d="M22 62 Q8 22 44 20 Q80 18 76 62 Z" fill="#8a5a34"/><path d="M34 26 Q46 34 60 24" fill="none" stroke="#ffd35c" stroke-width="4"/>
      <rect x="20" y="34" width="22" height="26" fill="#4fd69c" transform="rotate(-12 31 47)"/><path d="M29 34 L33 60" stroke="#fff" stroke-width="4" transform="rotate(-12 31 47)"/>
      <path d="M72 78 Q70 40 94 38 Q120 40 118 78 Z" fill="#d93a2f"/>
      <path d="M96 52 Q112 56 126 70" fill="none" stroke="#d93a2f" stroke-width="13" stroke-linecap="round"/><path d="M119 63 L125 69" stroke="#fff" stroke-width="13"/><circle cx="130" cy="73" r="6.5" fill="#2b4d3f"/>
      <circle cx="101" cy="27" r="13" fill="#f4c7a3"/>
      <path d="M89 28 Q88 52 106 52 Q120 48 115 31 Q108 37 101 33 Q94 34 89 28 Z" fill="#fff"/>
      <circle cx="115.5" cy="28" r="3.2" fill="#e99a7c"/><circle cx="107" cy="24" r="1.8" fill="#1d120b"/>
      <path d="M87 20 Q90 0 72 4 Q62 7 60 18 Q70 12 76 18 L87 22 Z" fill="#d93a2f"/><path d="M86 21 Q100 10 115 18 L114 9 Q98 0 84 12 Z" fill="#d93a2f"/><path d="M86 21 Q101 11 116 19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="21" r="6" fill="#fff"/>
      <path d="M10 52 Q2 60 10 84 Q16 114 52 114 L124 114 Q150 112 156 84 Q158 74 168 72 Q160 62 148 70 Q138 80 122 78 L52 78 Q32 78 26 56 Q18 46 10 52 Z" fill="#b3261c"/>
      <path d="M12 56 Q10 78 24 88 Q32 92 52 92 L122 92 Q142 90 152 74" fill="none" stroke="#ffd35c" stroke-width="4"/>
      <path d="M42 114 L38 132 M118 114 L122 132" stroke="#ffd35c" stroke-width="5"/>
      <path d="M8 132 L150 132 Q176 130 172 110 Q168 102 161 109" fill="none" stroke="#ffd35c" stroke-width="6" stroke-linecap="round"/>
    </g></svg>`;
  const s = document.createElement('div');
  s.id = 'sleigh';
  s.innerHTML = `<div>${svg}</div>`;
  document.body.appendChild(s);
})();
