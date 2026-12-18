"""Build a video's tail + head from the kit3 templates.
usage: python3 make_tail3.py tail.json   (run from anywhere)
tail.json: {"build": "/home/claude/bN", "end": 58.4, "fade": 58.0, "words": "words.json path",
  "trans": [[t, "zoom|zoomout|whip|sweep"], ...], "shots": [[start, end|"END", "shotFn"], ...],
  "hud": "JS body of drawHUD(t) (s = SCALE available)", "fx": "extra JS inside drawFX(t), before the fade"}
Writes BUILD/part_head.js (END set) and BUILD/part_tail.js."""
import json, sys, os
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build')
c = json.load(open(sys.argv[1])); B = c['build']
h = open(os.path.join(K, 'part_head.js')).read(); assert 'const END = 53.9;' in h
open(os.path.join(B, 'part_head.js'), 'w').write(h.replace('const END = 53.9;', 'const END = %s;' % c['end']))
t = open(os.path.join(K, 'part_tail.js')).read()
W = json.load(open(c['words']))
wrd = 'const WRD = [' + ', '.join('[%s, %.3f]' % (json.dumps(w[0]), w[1]) for w in W) + '];\n'
trans = 'const TRANS = [' + ', '.join("{ t: %s, type: '%s' }" % (a, b) for a, b in c['trans']) + '];\n'
shots = 'const SHOTS = [' + ', '.join('[%s, %s, %s]' % (a, 'END + 0.01' if b == 'END' else b, f) for a, b, f in c['shots']) + '].map(([s, e, make]) => ({ s, e, make, shot: null }));\n'
i = t.index('const WRD = ['); j = t.index('const words = '); t = t[:i] + wrd + t[j:]
i = t.index('const TRANS = ['); j = t.index('const grain'); t = t[:i] + trans + shots + t[j:]
i = t.index('function drawHUD(t) {'); j = t.index('function drawCaption(t)')
t = t[:i] + 'function drawHUD(t) { const s = SCALE;\n' + c.get('hud', '') + '\n}\n' + t[j:]
i = t.index('function drawFX(t) {'); j = t.index('function post(t, fi)')
fe = c['fade']
t = t[:i] + 'function drawFX(t) { const s = SCALE;\n' + c.get('fx', '') + '\n  if (t > %s) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - %s) / 0.38)})`; ctx.fillRect(0, 0, RW, RH); }\n}\n' % (fe, fe) + t[j:]
open(os.path.join(B, 'part_tail.js'), 'w').write(t); print('head+tail ok')
