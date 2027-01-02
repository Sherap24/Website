"""Turns baked light into the files the site loads, and paints the oak and the lawn. See parts.ts for the reading side."""
import glob, gzip, json, math, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edges import pieces, thin

raw, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
EXPOSURE = {'in': 1.42, 'out': .62}
SOFT = {'in': 2.2, 'out': 2.6}
AREAS = json.load(open(sys.argv[3]))['areas']
where_is = lambda n: 'out' if n.startswith('front') else 'in'

def curve(x, where):
    """Exposes, then rolls the sun off gently so nothing clips. 1 is as bright as paint gets."""
    x = np.maximum(x, 0) * EXPOSURE[where]; p = SOFT[where]
    lum = x @ np.array([.2126, .7152, .0722], np.float32)
    # An eye in the room gets used to the tint of its walls and floor
    x = lum[..., None] + (x - lum[..., None]) * .34
    if where != 'out': x = x * np.array([.985, 1, 1.03], np.float32)
    k = 1 / (1 + lum ** p) ** (1 / p)
    y = x * k[..., None]
    # The very brightest light loses its tint, as it does on film
    t = np.clip((lum - 1) / 5, 0, .6)[..., None]
    return y * (1 - t) + (lum * k)[..., None] * t
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, .0031308, 1) ** (1 / 2.4) - .055)

def tidy(a, d):
    """Skirting and frames are only a few dots wide, too thin for the denoiser. Smooths them along their length."""
    size = len(a); r = 14; kernel = np.exp(-.5 * (np.arange(-r, r + 1) / 6) ** 2); kernel /= kernel.sum()
    for p in pieces(d):
        (x0, y0), (x1, y1) = d['uv'][p].min(0) * size, d['uv'][p].max(0) * size
        if min(x1 - x0, y1 - y0) > 26 or max(x1 - x0, y1 - y0) < 60: continue
        X0, X1, Y0, Y1 = int(x0) + 1, max(int(x1), int(x0) + 2), int(y0) + 1, max(int(y1), int(y0) + 2)
        strip = a[Y0:Y1, X0:X1]; axis = 1 if x1 - x0 > y1 - y0 else 0
        wide = np.pad(strip, [(r, r) if k == axis else (0, 0) for k in range(3)], mode='edge')
        strip = np.apply_along_axis(lambda v: np.convolve(v, kernel, 'valid'), axis, wide)
        a[Y0:Y1, X0:X1] = strip
        a[Y0 - 2:Y0, X0:X1] = strip[:1]; a[Y1:Y1 + 2, X0:X1] = strip[-1:]
    return a

def picture(name, where, q):
    a = np.load(f'{raw}/{name}.clean.npz')['a'].astype(np.float32)
    if not name.endswith('floor'): d = np.load(f'{raw}/{name}.npz'); a = thin(tidy(a, d), d)
    im = Image.fromarray((np.clip(srgb(curve(a, where)), 0, 1)[::-1] * 255 + .5).astype(np.uint8))
    im.save(f'{out}/{name}.webp', quality=q, method=6)

def unbury(light, at, reach=1.5):
    """A short moulding can have both its ends inside other walls, so its visible face bakes black. Those corners take the light of the nearest lit ones."""
    lum = light.mean(1); dark = lum < .01 * np.median(lum); lit = np.flatnonzero(~dark); light = light.copy()
    for i in np.flatnonzero(dark):
        far = np.linalg.norm(at[lit] - at[i], axis=1); near = np.argsort(far)[:6]
        if far[near[0]] < reach: light[i] = light[lit[near]].mean(0)
    return light

# Two degrees is baked once for each kind of lamp. The four are stored as shares of their own brightest light, side
# by side in one grey picture, and the site decides how bright and what colour each of them is.
GLOW = ('cove', 'rail', 'table', 'works')
def peaks(name):
    return [max(1e-6, float(np.percentile(np.load(f'{raw}/{name}~{g}.clean.npz')['a'].astype(np.float32).mean(-1), 99.5))) for g in GLOW]
def four(name, floor):
    d = np.load(f'{raw}/{name}.npz'); quads = []
    for g, top in zip(GLOW, peaks(name)):
        a = np.load(f'{raw}/{name}{floor}~{g}.clean.npz')['a'].astype(np.float32)
        if not floor: a = thin(tidy(a, d), d)
        quads.append(a.mean(-1) / top)
    a = np.vstack([np.hstack(quads[:2]), np.hstack(quads[2:])])
    Image.fromarray((np.clip(srgb(a), 0, 1)[::-1] * 255 + .5).astype(np.uint8)).save(f'{out}/{name}{floor}.webp', quality=90, method=6)

STEP = 1 / 500  # metres
def part(f):
    name = os.path.basename(f)[:-4]; where = where_is(name)
    d = np.load(f)
    to3 = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)  # Blender's axes to three.js's
    v, pv = to3(d['v']), to3(d['pv'])
    # Read a dot in from each edge, clear of the half-lit ones
    dark = os.path.exists(f'{raw}/{name}~cove.npy')
    uv = d['uv'].copy(); size = len(np.load(f'{raw}/{name}{"~cove" if dark else ""}.npy', mmap_mode='r'))
    for p in pieces(d):
        lo, hi = uv[p].min(0), uv[p].max(0); span = np.maximum(hi - lo, 1e-9); by = np.minimum(1.2 / size, span * .3)
        uv[p] = lo + by + (uv[p] - lo) * (span - 2 * by) / span
    z = 0 if name in ('front', 'stairs') else sum(AREAS[name]['z']) / 2
    head = {'z': z, 'step': STEP, 'groups': {}}; blobs = []; at = 0
    def add(a, dtype):
        nonlocal at
        b = np.ascontiguousarray(a, dtype=dtype).tobytes(); b += b'\0' * (-len(b) % 4)
        blobs.append(b); here = [at, a.size]; at += len(b); return here
    pos = lambda p: np.round((p - [0, 0, z]) / STEP)
    col = lambda c: np.round(np.clip(srgb(c), 0, 1) * 255)
    for tag in dict.fromkeys(d['tags']):
        tri = d['tri'][d['tags'][d['tri'][:, 0]] == tag]; used, idx = np.unique(tri, return_inverse=True)
        head['groups'][str(tag)] = {'position': add(pos(v[used]), 'i2'), 'uv': add(np.round(uv[used] * 65535), 'u2'), 'color': add(col(d['col'][used]), 'u1'), 'index': add(idx.reshape(-1), 'u2')}
    light = d['plight'].astype(np.float32)
    glow = unbury(light, pv) / np.array(peaks(name), np.float32) if dark else None
    light = d['pcol'] if dark else curve(unbury(light, pv) if where == 'in' else light, where) * d['pcol']
    # Leaves are apart from the rest, because the site moves them
    still = int(d['still']); tri = d['ptri']; loose = tri[:, 0] >= still
    for key, lo, hi, t in (('props', 0, still, tri[~loose]), ('leaves', still, len(pv), tri[loose] - still)):
        if not len(t): continue
        assert hi - lo < 65536, f'{name} {key}: too many corners to count in 16 bits'
        head['groups'][key] = {'position': add(pos(pv[lo:hi]), 'i2'), 'color': add(col(light[lo:hi]), 'u1'), 'index': add(t.reshape(-1), 'u2')}
        if dark: head['groups'][key]['glow'] = add(col(glow[lo:hi]), 'u1')
    h = json.dumps(head).encode(); h += b' ' * (-(len(h) + 4) % 4)
    open(f'{out}/{name}.bin', 'wb').write(gzip.compress(len(h).to_bytes(4, 'little') + h + b''.join(blobs), 9, mtime=0))

def noise(h, w, sy, sx, rng):
    """Tiling noise, stretched along the grain"""
    a = np.fft.fft2(rng.standard_normal((h, w))); fy, fx = np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None]
    a = np.real(np.fft.ifft2(a * np.exp(-2 * (math.pi ** 2) * ((fy * sy) ** 2 + (fx * sx) ** 2)))); return (a - a.mean()) / a.std()
def oak(size=1024, rows=16):
    """Boards running away from you: 2.8 metres of them a side"""
    rng = np.random.default_rng(4); base = np.array([201, 156, 108.]); img = np.zeros((size, size, 3)); bw = size // rows
    grain = noise(size, size, 60, .7, rng) * .5 + noise(size, size, 160, 2.2, rng) * .5; wave = noise(size, size, 90, 9, rng)
    for r in range(rows):
        cuts = sorted((rng.uniform(0, size) + k * size / 2 + rng.uniform(-90, 90)) % size for k in range(2)); x0 = r * bw
        for k in range(2):
            y0, y1 = int(cuts[k]), int(cuts[(k + 1) % 2]); ys = np.arange(y0, y1 if y1 > y0 else y1 + size) % size
            tone = 1 + rng.normal(0, .07); warm = rng.normal(0, .02); shift = rng.integers(size)
            g = grain[(ys + shift) % size][:, x0:x0 + bw]; q = wave[(ys + shift) % size][:, x0:x0 + bw]
            img[ys, x0:x0 + bw] = base * np.array([1 + warm, 1, 1 - warm]) * (tone + .035 * g + .04 * q)[..., None]
            img[ys[0], x0:x0 + bw] *= .62; img[ys[-1], x0:x0 + bw] *= .86
        img[:, x0] *= .62; img[:, x0 + bw - 1] *= .86
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(f'{out}/oak.webp', quality=82, method=6)
def grass(size=1024):
    """Mown in stripes, like a pitch: 6 metres a side"""
    rng = np.random.default_rng(9); n = noise(size, size, 3.4, .8, rng) * .55 + noise(size, size, 1.6, .7, rng) * .45; big = noise(size, size, 60, 60, rng)
    u = np.arange(size) / size; stripe = 1 / (1 + np.exp(-np.sin(2 * math.pi * u) * 30)); tone = (.93 + .15 * stripe)[None, :] * (1 + .10 * n + .03 * big)
    Image.fromarray(np.clip(np.array([128, 172, 92.]) * tone[..., None], 0, 255).astype(np.uint8)).save(f'{out}/grass.webp', quality=74, method=6)

for f in sorted(glob.glob(f'{raw}/*.npz')):
    if not f.endswith('.clean.npz'): part(f)
for f in sorted(glob.glob(f'{raw}/*.clean.npz')):
    n = os.path.basename(f)[:-10]
    if '~' not in n: picture(n, where_is(n), 90)
if os.path.exists(f'{raw}/degrees~cove.npy'): four('degrees', ''); four('degrees', '-floor')
oak(); grass()
