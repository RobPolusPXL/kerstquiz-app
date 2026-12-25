'use strict';
/* Vuurwerk (canvas) voor het winnaarsscherm; fireworks(true) start, fireworks(false) stopt. */
const fireworks = (() => {
  let cv = null, cx, raf = null, parts = [], rockets = [], next = 0, prev = 0;
  const COL = ['#ff5a4a', '#ffd35c', '#5fe3aa', '#6ec6ff', '#ff9ad5', '#fff6e0'];
  const size = () => { cv.width = window.innerWidth; cv.height = window.innerHeight; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  function launch() {
    const h = cv.height;
    rockets.push({ x: rnd(0.12, 0.88) * cv.width, y: h, vy: -h * rnd(0.75, 0.95), top: h * rnd(0.1, 0.42), c: COL[Math.floor(Math.random() * COL.length)] });
  }
  function burst(r) {
    const n = 56, sp = Math.min(cv.width, cv.height) * rnd(0.3, 0.46), c2 = Math.random() < 0.4 ? COL[Math.floor(Math.random() * COL.length)] : r.c;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, s = sp * (i % 2 ? 1 : 0.6) * rnd(0.85, 1.1);
      parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(1.1, 1.8), c: i % 2 ? r.c : c2 });
    }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now;
    // sporen langzaam laten uitdoven, zonder de achtergrond te bedekken
    cx.globalCompositeOperation = 'destination-out'; cx.globalAlpha = 1; cx.fillStyle = `rgba(0,0,0,${Math.min(0.5, dt * 7)})`; cx.fillRect(0, 0, cv.width, cv.height);
    cx.globalCompositeOperation = 'source-over';
    if (now > next && parts.length < 500) { launch(); if (Math.random() < 0.3) launch(); next = now + rnd(450, 1000); }
    const sz = Math.max(2.4, cv.height / 260);
    rockets = rockets.filter((r) => {
      r.y += r.vy * dt; cx.fillStyle = r.c; cx.fillRect(r.x - sz / 2, r.y, sz, sz * 2.5);
      if (r.y <= r.top) { burst(r); return false; }
      return true;
    });
    const drag = Math.pow(0.22, dt), g = cv.height * 0.16;
    parts = parts.filter((p) => {
      p.t += dt; if (p.t >= p.life) return false;
      p.vx *= drag; p.vy = p.vy * drag + g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      cx.globalAlpha = 1 - (p.t / p.life) ** 2; cx.fillStyle = p.c;
      cx.beginPath(); cx.arc(p.x, p.y, sz * 0.75, 0, 6.3); cx.fill();
      return true;
    });
    cx.globalAlpha = 1;
  }
  return (on) => {
    if (on && !cv) {
      cv = document.createElement('canvas'); cv.id = 'fireworks'; cx = cv.getContext('2d');
      document.body.appendChild(cv); size(); window.addEventListener('resize', size);
      parts = []; rockets = []; next = 0; prev = performance.now(); raf = requestAnimationFrame(frame);
    } else if (!on && cv) {
      cancelAnimationFrame(raf); window.removeEventListener('resize', size); cv.remove(); cv = null;
    }
  };
})();
const joinNames = (l) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1];
const ptsText = (n) => `${fmtPts(n)} ${n === 1 ? 'punt' : 'punten'}`;
