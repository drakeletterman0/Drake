import json, sys
cfg = json.load(open(sys.argv[1])); t = open('/home/claude/base/tail_tpl.js').read()
W = json.load(open(cfg['words']))
t = t.replace('__WRD__', ", ".join("[%s, %.3f]" % (json.dumps(w), s) for w, s in W))
i = t.index("const TRANS = ["); j = t.index("const grain")
trans = ", ".join("{ t: %s, type: '%s' }" % (a, b) for a, b in cfg['trans'])
shots = ", ".join("[%s, %s, %s]" % (a, ('END + 0.01' if b == 'END' else b), c) for a, b, c in cfg['shots'])
t = t[:i] + "const TRANS = [%s];\nconst SHOTS = [%s].map(([s, e, make]) => ({ s, e, make, shot: null }));\n" % (trans, shots) + t[j:]
i = t.index("function drawHUD(t) {"); j = t.index("function drawCaption(t)")
lab = r"""function label(t, t0, t1, top, big, col) { const s = SCALE; if (t < t0 || t >= t1) return; const [a, sc] = popIn(t, t0, t1); ctx.save(); ctx.globalAlpha = a; ctx.translate(RW / 2, 260 * s); ctx.scale(sc, sc);
  ctx.font = `700 ${84 * s}px Fredoka`; const w = Math.max(560 * s, ctx.measureText(big).width + 120 * s); panel(0, 0, w, 200 * s, s, col);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.font = `700 ${40 * s}px Fredoka`; ctx.fillText(top, 0, -50 * s); ctx.fillStyle = '#fff'; ctx.font = `700 ${84 * s}px Fredoka`; ctx.fillText(big, 0, 32 * s); ctx.restore(); }
function burst(t, t0, t1, txt, col, x, y) { const s = SCALE; if (t < t0 || t >= t1) return; const [a, sc] = popIn(t, t0, t1); ctx.save(); ctx.globalAlpha = a; ctx.translate(RW * x, RH * y); ctx.rotate(-0.1); ctx.scale(sc * 1.1, sc * 1.1);
  ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#111'; ctx.lineWidth = 9 * s; ctx.beginPath(); for (let i = 0; i < 24; i++) { const r = (i % 2 ? 120 : 175) * s, an = i / 24 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * 1.35, Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.font = `700 ${86 * s}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6 * s); ctx.restore(); }
"""
t = t[:i] + lab + "function drawHUD(t) { const s = SCALE;\n" + cfg['hud'] + "\n}\n" + t[j:]
t = t.replace("/^(sun|ghost|black|zero|gravity|moon|star|noon|fog|liquid|mirror)/i", "/^(%s)/i" % cfg['hi'])
fe = cfg['fade']
t = t.replace("if (!w || t > 49.85) return;", "if (!w || t > %s) return;" % fe)
t = t.replace("""  if (t >= 11.55 && t < 11.7) { ctx.fillStyle = `rgba(0,0,0,${0.9 * (1 - (t - 11.55) / 0.15)})`; ctx.fillRect(0, 0, RW, RH); }
  if (t > 49.85) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - 49.85) / 0.4)})`; ctx.fillRect(0, 0, RW, RH); }""", cfg.get('fx', '') + "\n  if (t > %s) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - %s) / 0.4)})`; ctx.fillRect(0, 0, RW, RH); }" % (fe, fe))
open(cfg['out'], 'w').write(t); print('tail ok')
