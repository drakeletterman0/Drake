
// ================================================================ costume library (examples + starting points)
// The main character never has a default outfit: each video gets a costume designed for its topic.
// Build one with makeHero({ ...COSTUMES.astronaut }) or write a new entry in the same shape:
//   hair, hairStyle ('short'|'messy'|'long'|'bald'), headwear: [ 'type' | {type, color, ...} ],
//   glasses / mustache / beard / eyepatch, and costume: { base, parts:[...], shoe, sleeve, gloves, pants, boots, back(g), draw(g), overlay(g), prop(g, leftHand, rightHand) }
// Parts: zipper buttons collar vneck tie bowtie lapels belt pocket panel patch flag nameTag stripes vstripes hazard
//        scarf epaulettes sash apron suspenders vest hoodie badge medals label seams. Hats: see HATS in part_char.js.
const HERO_HAIR = { hair: '#6e4426', hairStyle: 'short' };
const COSTUMES = {
  astronaut: { ...HERO_HAIR, headwear: [{ type: 'bubble' }], costume: { base: '#eef0f5', shoe: '#9aa0ad', sole: '#4a4f5c', boots: true, gloves: '#f08a3c',
    parts: [{ type: 'collar', style: 'ring', color: '#b9bec9' }, { type: 'panel' }, { type: 'patch', x: 194, y: 420, r: 20, color: '#2f5fb0', icon: 'planet' }, { type: 'flag', x: 288, y: 404, w: 40, h: 24 },
      { type: 'nameTag', x: 286, y: 438, w: 56, h: 22, text: 'YOU', size: 14, stripe: '#f08a3c' }, { type: 'belt', y: 520, color: '#8a8fa0', buckle: '#dadde6' }, { type: 'pocket', x: 186, y: 552, w: 48, h: 36, base: '#eef0f5' }, { type: 'pocket', x: 280, y: 552, w: 48, h: 36, base: '#eef0f5' }],
    back: g => { g.fillStyle = '#c9cdd8'; g.strokeStyle = INK2; g.lineWidth = 7; g.beginPath(); g.roundRect(132, 360, 248, 190, 26); g.fill(); g.stroke(); g.fillStyle = '#8a8fa0'; g.beginPath(); g.roundRect(150, 372, 30, 160, 10); g.fill(); g.stroke(); } } },
  explorer: { ...HERO_HAIR, headwear: [{ type: 'pith' }], costume: { base: '#c9a86a', shoe: '#6b4423', boots: true,
    parts: [{ type: 'collar', color: '#d9bc80' }, { type: 'scarf', color: '#c8402e' }, { type: 'pocket', x: 182, y: 410, w: 52, h: 48, base: '#c9a86a' }, { type: 'pocket', x: 280, y: 410, w: 52, h: 48, base: '#c9a86a' },
      { type: 'buttons', ys: [480, 512], color: '#6b4423', r: 6 }, { type: 'belt', y: 528, color: '#6b4423' }],
    prop: (g, hl) => { g.fillStyle = '#1f2a36'; g.strokeStyle = INK2; g.lineWidth = 5; g.save(); g.translate(hl[0], hl[1]); g.rotate(0.5); g.beginPath(); g.roundRect(-26, -16, 22, 32, 6); g.roundRect(4, -16, 22, 32, 6); g.fill(); g.stroke(); g.restore(); } } },
  scientist: { ...HERO_HAIR, hairStyle: 'messy', headwear: [{ type: 'goggles' }], costume: { base: '#f2f3f6',
    parts: [{ type: 'vneck', color: '#8db6e0', depth: 430 }, { type: 'tie', color: '#c8402e' }, { type: 'lapels', color: '#e3e5eb', depth: 450 }, { type: 'pocket', x: 280, y: 424, w: 50, h: 40, flap: false, pens: true },
      { type: 'nameTag', x: 178, y: 418, w: 62, h: 24, text: 'DR. YOU', size: 13 }, { type: 'buttons', x: 270, ys: [490, 540], color: '#d0d3dc', r: 7 }, { type: 'pocket', x: 182, y: 520, w: 52, h: 44, flap: false }] } },
  pirate: { ...HERO_HAIR, eyepatch: true, headwear: [{ type: 'tricorn' }], costume: { base: '#b3322e', shoe: '#1c1c1e', boots: true,
    parts: [{ type: 'vneck', color: '#f4f1ea', depth: 400 }, { type: 'epaulettes' }, { type: 'buttons', x: [224, 288], ys: [420, 460, 500], color: '#e8b83a', r: 7 }, { type: 'belt', y: 528, color: '#1c1c1e' }, { type: 'sash', color: '#2f2a6e' }] } },
  detective: { ...HERO_HAIR, headwear: [{ type: 'fedora', color: '#5b4030' }], costume: { base: '#b08850', shoe: '#3a2a20',
    parts: [{ type: 'vneck', color: '#f2f2f2', depth: 410 }, { type: 'tie', color: '#3a2a20', stripes: false }, { type: 'lapels', color: '#9e7843', depth: 440 }, { type: 'belt', y: 500, color: '#8e6b3b', buckle: '#5a3e28' },
      { type: 'buttons', x: [222, 290], ys: [460, 548], color: '#4a3220', r: 7 }, { type: 'pocket', x: 178, y: 548, w: 54, h: 34, base: '#b08850' }],
    prop: (g, hl, hr) => { g.save(); g.translate(hr[0], hr[1]); g.strokeStyle = INK2; g.lineWidth = 6; g.fillStyle = 'rgba(190,225,255,0.9)'; g.beginPath(); g.arc(14, -30, 24, 0, 7); g.fill(); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(-4, -10); g.stroke(); g.restore(); } } },
  chef: { ...HERO_HAIR, mustache: true, headwear: [{ type: 'chef' }], costume: { base: '#f7f7f9', shoe: '#26272b',
    parts: [{ type: 'buttons', x: [226, 286], ys: [400, 440, 480], color: '#26272b', r: 6 }, { type: 'scarf', color: '#c8402e' }, { type: 'apron', color: '#e8e2d2' }] } },
  hazmat: { ...HERO_HAIR, headwear: [{ type: 'hood', color: '#e8c220' }, { type: 'goggles', color: '#9fd3e6' }], costume: { base: '#f2cf2a', shoe: '#2b2b2b', boots: true, gloves: '#2b2b2b',
    parts: [{ type: 'zipper', color: '#888' }, { type: 'hazard', ys: [460, 540] }, { type: 'patch', x: 300, y: 410, r: 22, color: '#1d1d22', icon: 'text', text: '☢', iconColor: '#f2cf2a', ring: '#f2cf2a' }] } },
  hoodie: { ...HERO_HAIR, costume: { base: '#2f3e5c', shoe: '#f2f2f2', sole: '#c8402e', parts: [{ type: 'hoodie' }, { type: 'patch', x: 304, y: 420, r: 16, color: '#f08a3c', ring: '#fff' }] } },
};
