  // field-log HUD: monospace typewriter lines in the top-left corner + thin frame ticks
  const LOG = [[0.4, 'DAY 1 — SOLO'], [7.0, 'COLDEST PLACE ON EARTH'], [15.9, 'KATABATIC WIND'], [22.6, 'ICE: >1 MILE THICK'], [25.9, '≈70% OF EARTH\'S FRESH WATER'], [34.3, 'A DESERT. ALMOST NO SNOW'], [40.1, 'SUN: NEVER SETS (SUMMER)']];
  let cur = null; for (const L of LOG) if (t >= L[0]) cur = L; if (cur && t < 48.3) { const n = Math.min(cur[1].length, Math.floor((t - cur[0]) * 28)); const a = clamp((t - cur[0]) / 0.2); ctx.save(); ctx.globalAlpha = a;
    ctx.font = `700 ${46 * s}px "Courier New", monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; const txt = cur[1].slice(0, n) + (Math.floor(t * 3) % 2 ? '▌' : ' '); const x = 56 * s, y = 96 * s;
    ctx.fillStyle = 'rgba(8,20,36,0.55)'; ctx.fillRect(x - 16 * s, y - 12 * s, ctx.measureText(cur[1] + '▌').width + 32 * s, 72 * s); ctx.fillStyle = '#d8f0ff'; ctx.fillText(txt, x, y);
    ctx.strokeStyle = 'rgba(216,240,255,0.6)'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x - 16 * s, y + 66 * s); ctx.lineTo(x + 160 * s, y + 66 * s); ctx.stroke(); ctx.restore(); }
  // thermometer (9.5 - 12.9)
  if (t >= 9.5 && t < 12.9) { const a = clamp((t - 9.5) / 0.3) * clamp((12.9 - t) / 0.2); const v = lerp(-20, -128, ease(clamp((t - 9.7) / 2.2))); const x = RW * 0.84, y0 = RH * 0.2, h = RH * 0.34; ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(8,20,36,0.6)'; ctx.beginPath(); ctx.roundRect(x - 50 * s, y0 - 40 * s, 100 * s, h + 130 * s, 30 * s); ctx.fill(); ctx.strokeStyle = '#d8f0ff'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.roundRect(x - 14 * s, y0, 28 * s, h, 14 * s); ctx.stroke();
    const f = clamp((v + 140) / 160); ctx.fillStyle = '#4fb6ff'; ctx.fillRect(x - 8 * s, y0 + h * (1 - f), 16 * s, h * f); ctx.beginPath(); ctx.arc(x, y0 + h + 22 * s, 26 * s, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = `700 ${40 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.fillText(Math.round(v) + '°F', x, y0 + h + 90 * s); ctx.restore(); }
  // wind gauge (17.4 - 20.0)
  if (t >= 17.4 && t < 20.0) { const a = clamp((t - 17.4) / 0.3) * clamp((20 - t) / 0.2); const v = Math.min(200, 200 * ease(clamp((t - 17.5) / 1.6))) + (t > 19.1 ? 4 * Math.sin(t * 40) : 0); ctx.save(); ctx.globalAlpha = a; ctx.translate(RW * 0.5, RH * 0.2);
    ctx.fillStyle = 'rgba(8,20,36,0.6)'; ctx.beginPath(); ctx.roundRect(-220 * s, -90 * s, 440 * s, 180 * s, 30 * s); ctx.fill(); ctx.fillStyle = '#d8f0ff'; ctx.font = `600 ${30 * s}px "Courier New", monospace`; ctx.textAlign = 'center'; ctx.fillText('WIND SPEED', 0, -40 * s);
    ctx.fillStyle = '#ffffff'; ctx.font = `700 ${86 * s}px Fredoka`; ctx.fillText(Math.round(v) + ' MPH', 0, 50 * s); ctx.restore(); }
  // 70% water bar (26.2 - 30.1)
  if (t >= 26.2 && t < 30.1) { const a = clamp((t - 26.2) / 0.3) * clamp((30.1 - t) / 0.2); const f = 0.7 * ease(clamp((t - 26.4) / 1.6)); const w = RW * 0.7, x = RW * 0.15, y = RH * 0.78; ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(8,20,36,0.6)'; ctx.beginPath(); ctx.roundRect(x - 20 * s, y - 80 * s, w + 40 * s, 150 * s, 24 * s); ctx.fill(); ctx.fillStyle = '#d8f0ff'; ctx.font = `600 ${28 * s}px "Courier New", monospace`; ctx.textAlign = 'left'; ctx.fillText('EARTH\'S FRESH WATER', x, y - 38 * s);
    ctx.strokeStyle = '#d8f0ff'; ctx.lineWidth = 4 * s; ctx.strokeRect(x, y, w, 44 * s); ctx.fillStyle = '#9fe0ff'; ctx.fillRect(x + 4 * s, y + 4 * s, (w - 8 * s) * f, 36 * s); ctx.fillStyle = '#fff'; ctx.font = `700 ${44 * s}px Fredoka`; ctx.textAlign = 'right'; ctx.fillText(Math.round(f * 100) + '% FROZEN HERE', x + w, y - 30 * s); ctx.restore(); }
  // frost creeping in at the screen edges (9.5 - 13)
  if (t >= 9.6 && t < 13.0) { const a = 0.55 * clamp((t - 9.6) / 1.5) * clamp((13 - t) / 0.3); const g = ctx.createRadialGradient(RW / 2, RH / 2, RH * 0.3, RW / 2, RH / 2, RH * 0.62); g.addColorStop(0, 'rgba(220,240,255,0)'); g.addColorStop(1, `rgba(220,240,255,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, RW, RH); }
  hudBurst(t, 45.3, 46.4, '...?', '#1d1f26', 0.72, 0.34);
