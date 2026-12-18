import cv2, glob, sys, numpy as np
fs = sorted(glob.glob(sys.argv[1] + '/f*.jpg')); prev = None; out = []
for i, f in enumerate(fs):
    im = cv2.resize(cv2.imread(f, 0), (54, 96)).astype(np.float32); sd = im.std(); m = im.mean()
    d = np.abs(im - prev).mean() if prev is not None else 0
    if sd < 12 or m < 15: out.append((i, 'flat', round(sd, 1), round(m, 1)))
    if d > 45: out.append((i, 'jump', round(d, 1)))
    prev = im
print(len(fs), out)
