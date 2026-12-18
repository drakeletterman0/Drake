import base64, sys, time, os, subprocess
from playwright.sync_api import sync_playwright

scale = sys.argv[1] if len(sys.argv) > 1 else '1'
times = sys.argv[2] if len(sys.argv) > 2 else 'all'
outdir = sys.argv[3] if len(sys.argv) > 3 else '/home/claude/frames_out'
os.makedirs(outdir, exist_ok=True)
FPS, END = 30, float(os.environ.get('FILM_END','50.3'))

srv = subprocess.Popen(['python3', '-m', 'http.server', os.environ.get('PORT','8765')], cwd=os.environ.get('BUILD','/home/claude/build'), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True,
                              args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 400, 'height': 700})
        logs = []
        pg.on('console', lambda m: logs.append(m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERR ' + str(e)))
        pg.goto(f'http://localhost:{os.environ.get('PORT','8765')}/index.html?scale={scale}')
        t0 = time.time()
        while True:
            st = pg.evaluate('[!!window.ready, window.err||null]')
            if st[0] or st[1] or time.time() - t0 > 600: break
            time.sleep(1)
        print('setup', round(time.time() - t0, 1), 's', st[1], logs[-5:], flush=True)
        if st[1] or not st[0]: sys.exit(1)
        if times == 'all':
            frames = [(i, i / FPS) for i in range(int(round(END * FPS)))]
        elif times.startswith('range:'):
            _, a, b2 = times.split(':'); frames = [(i, i / FPS) for i in range(int(a), int(b2))]
        else:
            frames = [(int(float(x) * FPS), float(x)) for x in times.split(',')]
        STARTS = [float(x) for x in os.environ.get('SHOT_STARTS', '').split(',') if x]
        firsts = set(min((j for j, tt in frames if tt >= s0), default=-1) for s0 in STARTS)
        for n, (i, t) in enumerate(frames):
            t1 = time.time()
            if n == 0 or i in firsts or not (times == 'all' or times.startswith('range')): pg.evaluate(f'renderAt({t},{i})')
            d = pg.evaluate(f'renderAt({t},{i})')
            open(f'{outdir}/f{i:04d}.jpg', 'wb').write(base64.b64decode(d.split(',')[1]))
            if i % 30 == 0 or not (times == 'all' or times.startswith('range')): print(i, round(time.time() - t1, 2), flush=True)
        if logs: print('logs', logs[-8:])
        b.close()
finally:
    srv.terminate()
