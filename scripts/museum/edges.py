"""Knows which dots of a light picture belong to which flat piece, so grain at the cut edges can be cleaned. Used by denoise.py and encode.py."""
import numpy as np

def pieces(d):
    """Which corners belong to the same flat piece"""
    label = np.arange(len(d['v'])); tri = d['tri']
    while True:
        low = label[tri].min(1); new = label.copy()
        for k in range(3): np.minimum.at(new, tri[:, k], low)
        if (new == label).all(): return [np.flatnonzero(label == n) for n in np.unique(label)]
        label = new

def blur(a, s):
    r = int(s * 2.6 + 1); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2).astype(np.float32); k /= k.sum()
    for axis in (0, 1):
        pad = [(r, r) if n == axis else (0, 0) for n in range(a.ndim)]; p = np.pad(a, pad); a = np.zeros_like(a); n = a.shape[axis]
        for j, w in enumerate(k): a += w * (p[j:j + n] if axis == 0 else p[:, j:j + n])
    return a

GAP = 4  # dots kept clear round every piece, as bake.py packs them
def masks(d, size):
    """For each piece: where it sits in the picture, and the dots that are wholly or half its own"""
    of = np.empty(len(d['v']), int); all_ = pieces(d)
    for n, p in enumerate(all_): of[p] = n
    owner = of[d['tri'][:, 0]]; uv = d['uv'] * size
    for n, p in enumerate(all_):
        lo = np.maximum(np.floor(uv[p].min(0)).astype(int) - GAP, 0); hi = np.minimum(np.ceil(uv[p].max(0)).astype(int) + GAP, size)
        m = np.zeros((hi[1] - lo[1], hi[0] - lo[0]), bool)
        for t in d['tri'][owner == n]:
            a, b, c = uv[t] - lo; x0, y0 = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int), 0); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1
            area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            if abs(area) < 1e-9: continue
            box = m[y0:y1, x0:x1]; Y, X = np.mgrid[y0:y0 + box.shape[0], x0:x0 + box.shape[1]] + .5; ok = np.ones(box.shape, bool)
            for p0, p1 in ((a, b), (b, c), (c, a)): ok &= ((p1[0] - p0[0]) * (Y - p0[1]) - (p1[1] - p0[1]) * (X - p0[0])) * np.sign(area) >= -1e-6
            box |= ok
        yield slice(lo[1], hi[1]), slice(lo[0], hi[0]), m

def average(a, m, s):
    """Blurs a piece with its own dots only. Dots buried inside something else are black and hardly count."""
    w = m * np.where(a.max(-1) > .01, 1, .01).astype(np.float32); total = blur(w, s)
    return blur(a * w[..., None], s) / np.maximum(total, 1e-9)[..., None], total > 1e-6

def skirt(a, d):
    """Before the denoiser: gives every piece a calm border in place of its noisiest dots, stretched"""
    out = a.copy()
    for y, x, m in masks(d, len(a)):
        if not m.any(): continue
        mean, near = average(a[y, x], m, 4); near &= ~m; out[y, x][near] = mean[near]
    return out

def thin(a, d):
    """After it: smooths what is too narrow for the denoiser, such as the faces of the arches"""
    for y, x, m in masks(d, len(a)):
        if not m.any(): continue
        core = blur(blur(m.astype(np.float32), 5).__gt__(.93).astype(np.float32), 5) > .12
        mean, near = average(a[y, x], m, 4); fix = near & ~core; a[y, x][fix] = mean[fix]
    return a
