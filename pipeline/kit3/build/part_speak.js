// ================================================================ who is talking (pipeline addition)
// tools/vo_env.py ... speakers.json appends window.SPEAKERS = [[start, end, 'N'|'M'], ...] to vo_env.js.
// Call lipSync(t, hero, mocker) in every shot's update: the narrator's mouth moves on his lines, the mocker's on his quotes.
function speakerAt(t) { const S = window.SPEAKERS; if (!S) return 'N'; for (const [a, b, w] of S) if (t >= a - 0.04 && t < b + 0.08) return w; return null; }
function lipSync(t, hero, mocker, heroOnCamera = true) { const w = speakerAt(t); if (hero) hero.talking = heroOnCamera && w === 'N'; if (mocker) mocker.talking = w === 'M'; }
