// ================================================================ costumes for "stuck in the mud" (video-specific)
const TRUCKER = { ...HERO_HAIR, headwear: [{ type: 'cap', color: '#2f6b3a' }], costume: { base: '#b8352a', shoe: '#5a3a22', sole: '#2b1d12', boots: true, pants: '#3d5a80',
  parts: [{ type: 'collar', color: '#8e2820' }, { type: 'vest', color: '#7a5a32' }, { type: 'buttons', ys: [400, 440, 480, 520], color: '#f2e6d0', r: 6 },
    { type: 'pocket', x: 150, y: 420, w: 44, h: 40, color: 'rgba(60,40,20,0.35)' }, { type: 'pocket', x: 318, y: 420, w: 44, h: 40, color: 'rgba(60,40,20,0.35)' },
    { type: 'patch', x: 336, y: 500, r: 18, color: '#f2c230', icon: 'text', text: '4x4', iconColor: '#1d1d22', ring: '#1d1d22' }, { type: 'belt', y: 556, color: '#4a2f1a', buckle: '#d9b44a' }],
  // flannel plaid under the vest + mud splashes on the boots
  draw: g => { g.globalAlpha = 0.28; g.fillStyle = '#1d1d22'; for (let x = 120; x < 400; x += 34) g.fillRect(x, 300, 9, 330); for (let y = 300; y < 630; y += 34) g.fillRect(120, y, 280, 9); g.globalAlpha = 0.18; g.fillStyle = '#ffd9a0'; for (let x = 136; x < 400; x += 34) g.fillRect(x, 300, 3, 330); g.globalAlpha = 1; },
  overlay: g => { g.fillStyle = '#5a3f24'; const R = rng(4); for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(150 + R() * 210, 600 + R() * 30, 3 + R() * 6, 0, 7); g.fill(); } },
  // pencil tire gauge in his right hand
  prop: (g, hl, hr) => { g.save(); g.translate(hr[0], hr[1]); g.rotate(-0.5); g.strokeStyle = INK2; g.lineWidth = 4; g.fillStyle = '#d9dde3'; g.beginPath(); g.roundRect(-7, -62, 14, 64, 5); g.fill(); g.stroke();
    g.fillStyle = '#f4f1e8'; g.fillRect(-4, -84, 8, 24); g.strokeRect(-4, -84, 8, 24); g.fillStyle = '#c8402e'; g.fillRect(-4, -76, 8, 3); g.fillStyle = '#8a8f99'; g.beginPath(); g.roundRect(-9, -4, 18, 12, 4); g.fill(); g.stroke(); g.restore(); } } };
const TOWGUY = { hair: '#2a2a2e', hairStyle: 'bald', mustache: '#2a2a2e', glasses: true, headwear: [{ type: 'cap', color: '#f2b822' }], signText: '$300', signNo: 'TOW FEE',
  costume: { base: '#2c3e66', shoe: '#1c1c1e', boots: true, pants: '#2c3e66', gloves: '#f2b822',
    parts: [{ type: 'collar', color: '#22304f' }, { type: 'zipper', color: '#aab' }, { type: 'nameTag', x: 280, y: 412, w: 70, h: 26, text: 'TOW', size: 16, stripe: '#f2b822' },
      { type: 'patch', x: 196, y: 420, r: 22, color: '#f2b822', icon: 'text', text: '🪝', iconColor: '#1d1d22', ring: '#1d1d22' }, { type: 'stripes', color: '#e8eaf0', from: 470, step: 400, w: 14 },
      { type: 'pocket', x: 172, y: 520, w: 50, h: 44, color: 'rgba(0,0,0,0.18)' }, { type: 'pocket', x: 290, y: 520, w: 50, h: 44, color: 'rgba(0,0,0,0.18)' }, { type: 'belt', y: 506, color: '#1c1c1e', buckle: '#c9ccd1' }],
    overlay: (g, st) => { if (!TOWGUY.muddy) return; g.fillStyle = '#5a3f24'; const R = rng(9); for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(150 + R() * 210, 330 + R() * 290, 6 + R() * 16, 4 + R() * 12, R() * 3, 0, 7); g.fill(); } } } };
