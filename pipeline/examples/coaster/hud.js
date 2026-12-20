  const mph = t < 20.2 ? 0 : t < 25.1 ? Math.min(149, 13.6 * (t - 20.2) * 2.237) : t < 41.3 ? 149 : t < 43.2 ? 149 * (1 - (t - 41.3) / 1.9) : (t > 45.5 ? 149 : 0);
  const showG = (t >= 18.0 && t < 43.2) || t >= 45.5;
  if (showG) { const a = Math.min(1, t < 43.2 ? (t - 18) / 0.3 : (t - 45.5) / 0.3); const cx = RW * 0.5, cy = RH * 0.83, r = 150 * s; ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(10,12,20,0.78)'; ctx.beginPath(); ctx.arc(cx, cy, r + 18 * s, Math.PI, 0); ctx.lineTo(cx + r + 18 * s, cy + 40 * s); ctx.lineTo(cx - r - 18 * s, cy + 40 * s); ctx.closePath(); ctx.fill();
    for (let i = 0; i <= 15; i++) { const an = Math.PI + (i / 15) * Math.PI; const big = i % 5 === 0; ctx.strokeStyle = i > 11 ? '#ff3d4a' : '#ffffff'; ctx.lineWidth = (big ? 6 : 3) * s; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * (r - (big ? 26 : 14) * s), cy + Math.sin(an) * (r - (big ? 26 : 14) * s)); ctx.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); ctx.stroke(); }
    const an = Math.PI + (mph / 160) * Math.PI + 0.02 * Math.sin(t * 40) * (mph > 140 ? 1 : 0); ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * (r - 20 * s), cy + Math.sin(an) * (r - 20 * s)); ctx.stroke();
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(cx, cy, 14 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `700 ${58 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.fillText(Math.round(mph) + '', cx, cy - 34 * s); ctx.font = `700 ${24 * s}px Fredoka`; ctx.fillText('MPH', cx, cy + 30 * s); ctx.restore(); }
  for (const [t0, n] of [[18.08, '3'], [18.84, '2'], [19.52, '1']]) { const p = hudPop(t, t0, t0 + 0.68); if (!p) continue; ctx.save(); ctx.globalAlpha = p[0]; ctx.translate(RW * 0.5, RH * 0.3); ctx.scale(p[1] * 1.3, p[1] * 1.3); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 14 * s; ctx.font = `700 ${220 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.strokeText(n, 0, 70 * s); ctx.fillText(n, 0, 70 * s); ctx.restore(); }
  hudBurst(t, 20.2, 21.2, 'LAUNCH!', '#e0202c', 0.5, 0.2);
  hudBurst(t, 6.9, 8.4, 'GOGGLES?!', '#19c2b2', 0.5, 0.18);
  hudTag(t, 10.4, 13.4, 'AT 149 MPH, ONE GRAIN OF SAND', 'HITS LIKE A BULLET', '#ffd23a');
  hudTag(t, 21.0, 22.75, '0 → 60 MPH IN', '≈ 2 SECONDS', '#ff3d8b');
  hudTag(t, 30.0, 32.6, 'AS FAST AS A', 'RACE CAR', '#1f6fe0');
  hudTag(t, 33.4, 35.8, 'THE HILL IS', '17 STORIES TALL', '#ffd23a');
  hudTag(t, 36.6, 38.8, 'TURN FORCE', '4.8 G', '#ff3d4a');
  hudTag(t, 39.3, 41.3, 'YOU FEEL', '5x HEAVIER', '#ff3d4a');
