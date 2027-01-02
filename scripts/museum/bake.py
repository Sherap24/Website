"""Builds the museum in Blender, lights it with a real sun, and bakes that light into the files the site loads.

    node scripts/museum/run.mjs           # everything, about half an hour on four cores
    node scripts/museum/run.mjs --draft   # small and grainy, a few minutes

Coordinates are three.js ones (x right, y up, -z into the building) and turned to Blender's only when a mesh is made.
"""
import bpy, json, math, os, random, sys, time
import numpy as np
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, '..', '..', 'public')
plan = json.load(open(sys.argv[1]))
RAW = sys.argv[2]
SIZE, SPP = int(sys.argv[3]), int(sys.argv[4])
ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None
os.makedirs(RAW, exist_ok=True)

DOOR, SPRING, UP, T = 3.0, 2.2, plan['UP'], 0.2  # the front door, the height of the upper floor, half a wall's thickness
PINE, WHITE, ORANGE, PINK, ROSE = '#0f4a38', '#fcf8f4', '#ff6a3d', '#f4b6cd', '#f3bccf'
OAK, GOLD = '#b98352', '#e0a93e'
NIGHT, VELVET = '#4a4062', '#a3203a'  # Two degrees is the one dark room
SUN = (math.radians(40), math.radians(-17), 0)

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.samples = SPP
S.cycles.max_bounces = 8
S.cycles.diffuse_bounces = 6
S.cycles.sample_clamp_indirect = 6
S.cycles.use_denoising = False

# ── Materials: only what the light needs to know, which is colour ──
mats = {}
def mat(color, image=None):
    key = image or color
    if key in mats: return mats[key]
    m = bpy.data.materials.new(key); m.use_nodes = True
    t = m.node_tree; t.nodes.clear()
    out = t.nodes.new('ShaderNodeOutputMaterial'); d = t.nodes.new('ShaderNodeBsdfDiffuse')
    d.inputs[0].default_value = (*lin(color), 1)
    t.links.new(d.outputs[0], out.inputs[0])
    if image:
        i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(image); t.links.new(i.outputs[0], d.inputs[0])
        if image.endswith(('.webp', '.png')):
            mix = t.nodes.new('ShaderNodeMixShader'); clear = t.nodes.new('ShaderNodeBsdfTransparent')
            t.links.new(i.outputs[1], mix.inputs[0]); t.links.new(clear.outputs[0], mix.inputs[1]); t.links.new(d.outputs[0], mix.inputs[2]); t.links.new(mix.outputs[0], out.inputs[0])
    n = t.nodes.new('ShaderNodeTexImage'); n.name = 'TARGET'
    mats[key] = m
    return m

def place(x=0, y=0, z=0, turn=0):
    c, s = math.cos(turn), math.sin(turn)
    return lambda a, b, d=0: (x + a * c + d * s, y + b, z - a * s + d * c)

# ── A set is one part of the museum: surfaces share a light picture, props carry light on their corners ──
class Set:
    def __init__(self, name): self.name, self.surfaces, self.props, self.ends = name, [], [], {}
    def surface(self, pts, faces, uv, w, h, color, tag='room', dens=1, smooth=False, paint=None):
        self.surfaces.append(dict(p=pts, f=faces, uv=uv, w=w, h=h, color=color, tag=tag, dens=dens, smooth=smooth, paint=paint or color))
    def grid(self, fn, nu, nv, w, h, color, prop=False, **k):
        """Faces the way u × v points"""
        pts = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
        uv = [(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
        n = nu + 1
        faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(nv) for i in range(nu)]
        if prop:
            self.props.append((pts, faces, color, k.get('smooth', True)))
            # Ends that stick into the next wall bake black. They take the light of the corner beside them.
            if k.get('ends') == 'u' and nu > 2: self.ends[id(pts)] = [(j * n + i, j * n + k_) for j in range(nv + 1) for i, k_ in ((0, 1), (nu, nu - 1))]
            if k.get('ends') == 'v' and nv > 2: self.ends[id(pts)] = [(j * n + i, k_ * n + i) for i in range(n) for j, k_ in ((0, 1), (nv, nv - 1))]
        else: self.surface(pts, faces, uv, w, h, color, **k)
    def flat(self, at, w, h, color, **k):
        self.grid(lambda u, v: at((u - .5) * w, (v - .5) * h), 1, 1, w, h, color, **k)
    def poly(self, at, outline, color, holes=(), **k):
        loops = [list(outline)] + [list(x) for x in holes]
        flat = [p for l in loops for p in l]
        faces = []
        for t in tessellate_polygon([[Vector((a, b, 0)) for a, b in l] for l in loops]):
            (ax, ay), (bx, by), (cx, cy) = (flat[i] for i in t)
            faces.append(t if (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) > 0 else (t[0], t[2], t[1]))
        xs, ys = [p[0] for p in flat], [p[1] for p in flat]
        w, h = max(xs) - min(xs), max(ys) - min(ys)
        self.surface([at(*p) for p in flat], faces, [((a - min(xs)) / w, (b - min(ys)) / h) for a, b in flat], w, h, color, **k)
    def box(self, w, h, d, color, at, skip='', **k):
        """Local centre at the origin of `at`. Faces: f(ront) b(ack) l r t(op) u(nder)"""
        side = {
            'f': (w, h, lambda u, v: at((u - .5) * w, (v - .5) * h, d / 2)),
            'b': (w, h, lambda u, v: at((.5 - u) * w, (v - .5) * h, -d / 2)),
            'r': (d, h, lambda u, v: at(w / 2, (v - .5) * h, (.5 - u) * d)),
            'l': (d, h, lambda u, v: at(-w / 2, (v - .5) * h, (u - .5) * d)),
            't': (w, d, lambda u, v: at((u - .5) * w, h / 2, (.5 - v) * d)),
            'u': (w, d, lambda u, v: at((u - .5) * w, -h / 2, (v - .5) * d)),
        }
        for key, (a, b, fn) in side.items():
            if key not in skip: self.grid(fn, 1, 1, a, b, color, **k)
    def lathe(self, profile, color, at, n=40, a0=0, a1=2 * math.pi, prop=True, flute=None, **k):
        """profile: (radius, height) from the bottom up"""
        m = len(profile) - 1
        def fn(u, v):
            r, y = profile[round(v * m)]
            a = a0 + (a1 - a0) * u
            if flute: r -= flute(a)
            return at(math.sin(a) * r, y, math.cos(a) * r)
        length = sum(math.dist(p, q) for p, q in zip(profile, profile[1:]))
        self.grid(fn, n, m, max(r for r, _ in profile) * (a1 - a0), length, color, prop=prop, smooth=True, **k)
    def strip(self, at, pts, d0, d1, color, **k):
        """A band that follows pts and is as deep as d0..d1. Faces the right-hand side of the path."""
        length = [0]
        for p, q in zip(pts, pts[1:]): length.append(length[-1] + math.dist(p, q))
        n = len(pts)
        P = [at(*p, d) for d in (d0, d1) for p in pts]
        uv = [(l / length[-1], j) for j in (0, 1) for l in length]
        self.surface(P, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], uv, length[-1], abs(d1 - d0), color, **k)
    def words(self, text, size, color, at, most=99, deep=.045):
        c = bpy.data.curves.new('t', 'FONT'); c.body = text; c.size = size; c.extrude = deep / 2; c.resolution_u = 4
        c.font = bpy.data.fonts.load(os.path.join(HERE, 'archivo.ttf'), check_existing=True)
        c.space_character = .95; c.align_x = 'CENTER'; c.align_y = 'CENTER'
        o = bpy.data.objects.new('t', c); S.collection.objects.link(o); bpy.context.view_layer.update()
        m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        v = np.array([x.co[:] for x in m.vertices]); mid = (v[:, 0].max() + v[:, 0].min()) / 2; k = min(1, most / np.ptp(v[:, 0]))
        front, side = [], []
        for f in m.polygons: (front if f.normal.z > .9 else side if abs(f.normal.z) < .5 else []).append(list(f.vertices))
        for faces, is_front in ((front, True), (side, False)):
            used = sorted({i for f in faces for i in f}); at_ = {i: n for n, i in enumerate(used)}
            pts = [at((v[i][0] - mid) * k, v[i][1] * k, v[i][2] + deep / 2 + .012) for i in used]
            faces = [tuple(at_[i] for i in f) for f in faces]
            if is_front:
                a, b = v[used][:, 0], v[used][:, 1]
                self.surface(pts, faces, list(zip((a - a.min()) / np.ptp(a), (b - b.min()) / np.ptp(b))), np.ptp(a) * k, np.ptp(b) * k, color)
            else: self.props.append((pts, faces, color, False))
        bpy.data.objects.remove(o)
    def tree(self, x, z, s=1, seed=1, leaves=620, fine=1, y=0):
        at = place(x, y, z)
        self.lathe([(.2 * s, 0), (.25 * s, .06 * s), (.33 * s, .52 * s), (.355 * s, .53 * s), (.355 * s, .58 * s), (.31 * s, .58 * s), (.3 * s, .5 * s), (0, .5 * s)], ORANGE, at, 28)
        self.lathe([(.04 * s, .48 * s), (.032 * s, 1 * s), (.028 * s, 1.6 * s)], '#5a3d2a', at, 8)
        r = random.Random(seed); g = lambda: Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
        c = Vector((0, 1.95 * s, 0))
        self.lathe([(.5 * s * math.sin(a), 1.95 * s - .5 * s * math.cos(a)) for a in np.linspace(0, math.pi, 9)], '#1d4a30', at, 14)
        tones = ['#2c6b42', '#357a4a', '#25603a', '#3f8652']
        for tone in range(4):
            pts, faces = [], []
            for _ in range(leaves // 4):
                n = g(); p = c + n * (.62 * s * (.82 + .18 * r.random()))
                a = (g() + n * .3).normalized(); a = (a - n * a.dot(n) * .55).normalized(); b = n.cross(a).normalized()
                L = .125 * s * fine * (.75 + r.random() * .5); i = len(pts)
                pts += [at(*(p - a * L)), at(*(p + b * L * .42 + n * .012)), at(*(p + a * L)), at(*(p - b * L * .42 + n * .012))]
                faces.append((i, i + 3, i + 2, i + 1))
            self.props.append((pts, faces, tones[tone], False, True))

def arch(w=DOOR, sp=SPRING, n=32, base=0):
    r = w / 2
    return [(-r, base)] + [(-r * math.cos(math.pi * i / n), sp + r * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(r, base)]
circle = lambda r, n=72: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]
rect = lambda x0, x1, y0, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
move = lambda pts, dx, dy=0: [(a + dx, b + dy) for a, b in pts]

def extrude(s, at, profile, a0, a1, color, step=.3):
    """A moulding: profile (out, up) run along a wall from a0 to a1. Its light sits on its corners."""
    n = max(1, round((a1 - a0) / step))
    for (d0, b0), (d1, b1) in zip(profile, profile[1:]):
        s.grid(lambda u, v: at(a0 + (a1 - a0) * u, b0 + (b1 - b0) * v, d0 + (d1 - d0) * v), n, 1, 1, 1, color, prop=True, smooth=False, ends='u')
def beam(s, w, h, d, color, at, cuts=1, skip=''):
    """A box whose light sits on its corners, for anything small. `cuts` divides its length."""
    side = {
        'f': (cuts, lambda u, v: at((u - .5) * w, (v - .5) * h, d / 2)), 'b': (cuts, lambda u, v: at((.5 - u) * w, (v - .5) * h, -d / 2)),
        'r': (1, lambda u, v: at(w / 2, (v - .5) * h, (.5 - u) * d)), 'l': (1, lambda u, v: at(-w / 2, (v - .5) * h, (u - .5) * d)),
        't': (cuts, lambda u, v: at((u - .5) * w, h / 2, (.5 - v) * d)), 'u': (cuts, lambda u, v: at((u - .5) * w, -h / 2, (v - .5) * d)),
    }
    for key, (n, fn) in side.items():
        if key not in skip: s.grid(fn, n, 1, 1, 1, color, prop=True, smooth=False, ends='u')
def tube(s, pts, r, color, n=8):
    """Round bar through pts"""
    P = [Vector(p) for p in pts]; rings = []
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); side = t.cross(Vector((0, 1, 0)) if abs(t.y) < .95 else Vector((1, 0, 0))).normalized(); up = side.cross(t)
        rings.append((p, side, up))
    def fn(u, v):
        p, a, b = rings[round(v * (len(P) - 1))]; t = 2 * math.pi * u; q = p + a * math.cos(t) * r - b * math.sin(t) * r
        return tuple(q)
    s.grid(fn, n, len(P) - 1, 1, 1, color, prop=True, ends='v')
def bent(at, k):
    return lambda a, b, d=0: at(a, b, d + k)

BAND = .16
class Room:
    """Four walls, a ceiling with a lantern, and the joinery on the walls. Sides are N S E W.
    A door is dict(a=where along the wall in x or z, w=width, top=spring, base=sill, y0=bottom) with a round head."""
    def __init__(self, s, x, z, y, top, paint=WHITE, doors={}, low={}, skip='', dado=None, rail=None, cornice=True, lantern=None, up=.6, slope=None, gaps={}, ceiling=WHITE, skirt=True):
        self.s, self.y, self.top = s, y, top
        (x0, x1), (z0, z1) = x, z; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        self.sides = {'N': (place(cx, 0, z1, 0), x1 - x0, lambda q: q - cx), 'S': (place(cx, 0, z0, math.pi), x1 - x0, lambda q: cx - q),
                      'W': (place(x0, 0, cz, math.pi / 2), z0 - z1, lambda q: cz - q), 'E': (place(x1, 0, cz, -math.pi / 2), z0 - z1, lambda q: q - cz)}
        for key, (at, L, along) in self.sides.items():
            if key in skip: continue
            bottom = low.get(key, y); holes, cuts, runs = [], [], doors.get(key, [])
            for d in runs:
                a = along(d['a']); base = d.get('base', y)
                shape = move(d['shape'], a) if 'shape' in d else move(arch(d['w'], d['top'], 24, base), a)
                holes.append(shape)
                if 'shape' not in d:
                    if d.get('band', True): self.band(at, d, a, base)
                    if d.get('deep'): self.reveal(at, d, a, base)
                if base < y + .6 and bottom < y + 1: cuts.append((a - d['w'] / 2 - BAND, a + d['w'] / 2 + BAND))
            s.poly(at, rect(-L / 2, L / 2, bottom, top), paint, holes)
            if bottom > y + .5: continue
            edges = [-L / 2] + [v for c in sorted(cuts) for v in c] + [L / 2]
            for a0, a1 in zip(edges[::2], edges[1::2]):
                if a1 - a0 < .12: continue
                if dado: self.dado(at, a0, a1, dado, self.labels(key, along, x, z))
                if skirt: extrude(s, bent(at, .035 if dado else 0), [(0, y), (.03, y), (.03, y + .14), (0, y + .14)][1:], a0, a1, dado or paint)
            free = lambda level, a0=-L / 2, a1=L / 2, key=key: self.free(level, a0, a1, holes, gaps.get(key, []), along)
            if rail:
                for a0, a1 in free(rail): extrude(s, at, [(0, rail), (.03, rail + .02), (.03, rail + .07), (0, rail + .09)], a0, a1, paint)
            if cornice:
                for a0, a1 in free(top - .1): extrude(s, at, [(0, top - .3), (.05, top - .3), (.05, top - .22), (.12, top - .12), (.18, top - .06), (.18, top)], a0, a1, WHITE)
        hole = []
        if lantern:
            (lx0, lx1), (lz0, lz1) = lantern; hole = [rect(lx0, lx1, -lz0, -lz1)]
        flat_ = lambda level: (lambda a, b, d=0: (a, level - d, -b))
        if slope:  # the walls lean in to the lantern
            (lx0, lx1), (lz0, lz1) = lantern; b = slope; t = top + .0
            C = [(x0, b, z0), (x1, b, z0), (x1, b, z1), (x0, b, z1)]; I = [(lx0, t, lz0), (lx1, t, lz0), (lx1, t, lz1), (lx0, t, lz1)]
            for i in range(4):
                j = (i + 1) % 4; q = [C[i], C[j], I[j], I[i]]
                s.surface(q, [(3, 2, 1, 0)], [(0, 0), (1, 0), (1, 1), (0, 1)], math.dist(C[i], C[j]), math.dist(C[i], I[i]), paint, dens=.7)
        elif ceiling:
            s.poly(flat_(top), rect(x0, x1, -z0, -z1), ceiling, hole, dens=.55)
            s.surfaces[-1]['f'] = [f[::-1] for f in s.surfaces[-1]['f']]
        if lantern:
            loop = [(lx0, -lz0), (lx1, -lz0), (lx1, -lz1), (lx0, -lz1), (lx0, -lz0)]
            s.strip(lambda a, b, d=0: (a, top + d, -b), loop[::-1], 0, up, WHITE, dens=.4)
            long_ = lx1 - lx0 if lx1 - lx0 > lz0 - lz1 else 0; n = max(2, round((long_ or lz0 - lz1) / 1.1))
            for k in range(1, n):
                if long_: beam(s, .06, .14, lz0 - lz1, WHITE, place(lx0 + k * long_ / n, top + up * .7, (lz0 + lz1) / 2))
                else: beam(s, lx1 - lx0, .14, .06, WHITE, place((lx0 + lx1) / 2, top + up * .7, lz0 - k * (lz0 - lz1) / n))
            lamp('AREA', ((lx0 + lx1) / 2, top + up - .04, (lz0 + lz1) / 2), 28 * (lx1 - lx0) * (lz0 - lz1), '#e9f3ff', lx1 - lx0, lz0 - lz1, rot=(0, 0, 0))
    def free(self, level, a0, a1, holes, gaps, along):
        """The stretches of a wall with no opening at this height"""
        cuts = [(min(p[0] for p in h) - .02, max(p[0] for p in h) + .02) for h in holes if min(p[1] for p in h) < level < max(p[1] for p in h) + .05] + [tuple(sorted((along(p), along(q)))) for p, q in gaps]
        out_, at_ = [], a0
        for c0, c1 in sorted(cuts):
            if c0 > at_: out_.append((at_, c0))
            at_ = max(at_, c1)
        return out_ + ([(at_, a1)] if a1 > at_ else [])
    def band(self, at, d, a, base):
        """A raised band round an opening"""
        w, sp = d['w'], d['top']; q = bent(at, .04); outer, inner = arch(w + 2 * BAND, sp, 24, base), arch(w, sp, 24, base)
        ring = move(outer + inner[::-1], a); col = d.get('trim', WHITE)
        self.s.poly(q, ring, col, dens=.8)
        self.s.strip(at, move(outer, a)[::-1], 0, .04, col, dens=.5); self.s.strip(at, move(inner, a), 0, .04, col, dens=.5)
        if base > self.y + .5: extrude(self.s, at, [(0, base - .1), (.1, base - .1), (.1, base - .02), (0, base - .02)], a - w / 2 - BAND - .06, a + w / 2 + BAND + .06, col)
    def reveal(self, at, d, a, base):
        """The thickness of the wall, painted once, from the side that has `deep`"""
        inner = move(arch(d['w'], d['top'], 24, base), a)
        if base > self.y + .01: inner = inner + inner[:1]
        self.s.strip(at, inner, -d['deep'], 0, d.get('through', WHITE), dens=.8)
    def labels(self, key, along, x, z):
        """Where the site letters the panelling: one stretch of wall under each work"""
        wall = {'N': (2, z[1]), 'S': (2, z[0]), 'W': (0, x[0]), 'E': (0, x[1])}[key]; out_ = []
        for p in (p for stop in plan['stops'].values() for p in stop['pieces']):
            at = p['at']
            if abs(at[wall[0]] - wall[1]) > .3 or not (x[0] < at[0] < x[1] or wall[0] == 0) or not (z[1] < at[2] < z[0] or wall[0] == 2) or not self.y < at[1] < self.y + 3.5: continue
            a = along(at[2 - wall[0]]); w = max(1.15, min(p['size'][0], 2.4)) / 2 + .08; out_.append((a - w, a + w))
        return sorted(out_)
    def dado(self, at, a0, a1, color, labels=()):
        """Panelling to the height of a chair back. A work's label gets a panel to itself."""
        s, y, L = self.s, self.y, a1 - a0
        s.poly(bent(at, .012), rect(a0, a1, y, y + .88), color, dens=.45)
        st = .12; spans = []; pen = a0 + st
        for p0, p1 in [q for q in labels if q[1] > a0 + .6 and q[0] < a1 - .6] + [(a1, None)]:
            p0 = max(p0, pen) if p1 else a1
            free = p0 - st - pen
            if free > .3:
                n = max(1, round(free / 1.15)); w = (free - st * (n - 1)) / n
                spans += [(pen + k * (w + st), pen + k * (w + st) + w) for k in range(n)]
            if p1: spans.append((p0, min(p1, a1 - st))); pen = spans[-1][1] + st
        if L > .45:
            holes = [rect(p, q, y + .26, y + .76) for p, q in spans]
            s.poly(bent(at, .035), rect(a0, a1, y + .14, y + .88), color, holes, dens=.8)
            for h in holes: s.strip(at, (h + h[:1])[::-1], .012, .035, color, dens=3)
        else: s.poly(bent(at, .035), rect(a0, a1, y + .14, y + .88), color, dens=.6)
        # The ends beside an opening are closed off
        for a in (a0, a1): s.box(.02, .86, .037, color, lambda u, v, d=0, a=a + (.01 if a == a0 else -.01): at(a + u, y + .45 + v, .0185 + d), 'btuf', dens=3)
        extrude(s, at, [(.035, y + .86), (.05, y + .88), (.075, y + .90), (.075, y + .93), (0, y + .95)], a0, a1, color)
    def pilaster(self, key, q, color=WHITE):
        at, L, along = self.sides[key]; a = along(q); s = self.s; h = self.top - self.y
        s.box(.5, h - .43, .08, color, lambda u, v, d=0: at(a + u, self.y + .25 + (h - .43) / 2 + v, .04 + d), 'btu', dens=.7)
        beam(s, .6, .25, .12, color, lambda u, v, d=0: at(a + u, self.y + .125 + v, .06 + d), 2, 'bu'); beam(s, .6, .18, .12, color, lambda u, v, d=0: at(a + u, self.top - .39 + v, .06 + d), 2, 'b')

def frame(s, p, ground='white'):
    w, h = p['size']; at = place(*p['at'], p['faces'])
    deeper = lambda d: (lambda a, b, c=0: at(a, b, c + d))
    if p['kind'] == 'plaque':
        s.box(w, h, .08, PINE, deeper(.04), 'b', dens=.7)
        return
    s.box(w + .16, h + .16, .09, PINE, deeper(.045), 'bf', dens=.7)
    ring = lambda a, b: [(-a, -b), (a, -b), (a, b), (-a, b)]
    s.poly(deeper(.09), ring(w / 2 + .08, h / 2 + .08), PINE, [ring(w / 2, h / 2)], dens=.8)
    # The canvas is lit blank, and the site lays the picture over it
    s.flat(deeper(.07), w, h, '#ffffff', paint='#cfc8c2', dens=1.1, tag='canvas')
    rim = ring(w / 2, h / 2)
    s.strip(at, rim + rim[:1], .09, .07, PINE, dens=.5)

lamps = []
def lamp(kind, at, energy, color='#ffffff', size=1, size_y=None, to=None, angle=1.0, rot=None, group='in'):
    l = bpy.data.lights.new('l', kind); l.energy = energy; l.color = lin(color)
    if kind == 'AREA':
        l.size = size
        if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    if kind == 'SPOT': l.spot_size = angle; l.spot_blend = .9; l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); S.collection.objects.link(o)
    if at: o.location = (at[0], -at[2], at[1])
    if to: o.rotation_euler = (Vector((to[0], -to[2], to[1])) - o.location).to_track_quat('-Z', 'Y').to_euler()
    if rot: o.rotation_euler = rot
    lamps.append((o, group)); return o

# ── The rooms ──
sets, floors = [], []
LIGHT = {k: (tuple(v['x']), tuple(v['z'])) for k, v in plan['lanterns'].items()}
def part(name): s = Set(name); sets.append(s); return s
area = {k: (tuple(v['x']), tuple(v['z'])) for k, v in plan['areas'].items()}
def hang(s, stop, top, skip=()):
    """Frames for a room's works, each with a light of its own"""
    for p in plan['stops'][stop]['pieces']:
        if p['id'] in skip: continue
        frame(s, p); away = place(*p['at'], p['faces']); up = min(2.3, top - .12 - p['at'][1])
        lamp('SPOT', away(0, up, 2.4), 105, '#fff4e8', .12, to=away(0, -.1, 0), angle=1.2)

# The hall: two storeys, arches to the work on both sides, the stairs straight ahead
hall = part('hall')
window = lambda x: dict(a=x, w=2.2, base=4.9, top=6.3, deep=.4)
up_arch = dict(a=0, w=3.6, base=0, top=6.2, deep=.4)
R = Room(hall, *area['hall'], 0, 8.6, dado=None, lantern=LIGHT['hall'], doors={
    'S': [dict(a=0, w=DOOR, top=SPRING, trim=PINK)],
    'N': [dict(a=-5.6, w=2.2, top=2.2, deep=.4), dict(a=5.6, w=2.2, top=2.2, deep=.4), up_arch, window(-5.6), window(5.6)]})
for side in 'WES':
    at, L, along = R.sides[side]; extrude(hall, at, [(0, 3.9), (.05, 3.9), (.05, 3.98), (.12, 4.08), (.18, 4.14), (.18, 4.2), (0, 4.22)], -L / 2, L / 2, WHITE)
at, L, along = R.sides['N']
for a0, a1 in ((-7.5, -4.35), (1.98, 7.5)): extrude(hall, at, [(0, 3.9), (.05, 3.9), (.05, 3.98), (.12, 4.08), (.18, 4.14), (.18, 4.2), (0, 4.22)], a0, a1, WHITE)
for side in 'WE':
    for z in (-2.5, -5, -7.5): R.pilaster(side, z)
for x in (-5, 5): beam(hall, .25, .3, 10, WHITE, place(x, 8.45, -5), skip='t')
for z in (-1, -8.4): beam(hall, 15, .3, .25, WHITE, place(0, 8.45, z), 12, 't')
hang(hall, 'hall', 8.6, ('striker', 'case'))

# Stairs: two flights in one line, with a landing between them
RISE, TREAD = UP / 26, .3
def flight(z, y, n=13):
    pts = [(-z, y)]
    for k in range(n): pts += [(-z + k * TREAD, y + (k + 1) * RISE)] + ([(-z + (k + 1) * TREAD, y + (k + 1) * RISE)] if k < n - 1 else [])
    return pts
steps = flight(-7.2, 0) + [(12.4, UP / 2)] + flight(-12.4, UP / 2)[1:] + [(16.2, UP)]
across = lambda a, b, d=0: (d, b, -a)
stair = part('stairs')
cut = next(i for i, p in enumerate(steps) if p[0] > 10.05)
def treads(s, pts, half):
    # The upright parts are a shade darker, so the flight reads as steps from the front too
    for at, w, flat_, up_ in ((across, half, '#f3ece4', '#d9cdc1'), (lambda a, b, d=0: (d, b + .012, -a + .012), .8, ORANGE, '#dd4f28')):
        for n, color in enumerate((flat_, up_)):
            s.strip(at, pts, w, -w, color, dens=.8)
            s.surfaces[-1]['f'] = [f for i, f in enumerate(s.surfaces[-1]['f']) if (abs(pts[i][0] - pts[i + 1][0]) < 1e-6) == bool(n)]
treads(hall, steps[:cut + 1], 1.7); treads(stair, steps[cut:], 1.8)
line = lambda q: max(0, min(UP / 2, (q - 7.05) / 3.75 * UP / 2)) if q < 12.2 else min(UP, UP / 2 + (q - 12.25) / 3.75 * UP / 2)
for x in (-1, 1):
    # Solid sides in the hall, with a rail on top that carries on up the wall
    q = [(6.95, 0), (10, 0), (10, line(10) + .5), (7.35, line(7.35) + .5), (6.95, .5)]
    q = q if x > 0 else q
    for d, turn in ((x * 1.82, x), (x * 1.6, -x)):
        hall.poly(lambda a, b, k=0, d=d: (d, b, -a), q, WHITE, dens=.9)
        if turn < 0: hall.surfaces[-1]['f'] = [f[::-1] for f in hall.surfaces[-1]['f']]
    top_ = [(10, line(10) + .5), (7.35, line(7.35) + .5), (6.95, .5), (6.95, 0)]
    hall.strip(across, top_[::-1], x * 1.71 + .11, x * 1.71 - .11, WHITE, dens=.8)
    beam(hall, .26, .92, .26, WHITE, place(x * 1.71, .46, -6.84)); hall.lathe([(0, .92), (.08, .92), (.07, .955)] + [(.13 * math.sin(a), 1.08 - .13 * math.cos(a)) for a in np.linspace(.5, math.pi, 12)], ORANGE, place(x * 1.71, 0, -6.82), 24)
    tube(hall, [(x * 1.71, line(a) + .92, -a) for a in np.linspace(7.0, 10.1, 9)], .035, PINE)
    for a in (7.6, 8.6, 9.6): tube(hall, [(x * 1.71, line(a) + b, -a) for b in (.48, .56, .74, .86, .92)], .016, PINE, 6)
    for a0, a1, n in ((10.1, 10.85, 5), (12.15, 16.1, 17)): tube(stair, [(x * 1.71, line(a) + .92, -a) for a in np.linspace(a0, a1, n)], .035, PINE)
# The stair's own walls, from the steps up to a round vault
wall_ = [(10.4, 1.7), (12.4, 2.0), (16.2, 4.1), (16.2, 6.2), (10.4, 6.2)]
for x in (-1, 1):
    peep = [(11.6 + a, b) for a, b in arch(1.8, 4.5, 24, 3.15)]
    stair.poly(lambda a, b, d=0, x=x: (x * 1.8, b, -a), wall_, WHITE, [peep])
    if x > 0: stair.surfaces[-1]['f'] = [f[::-1] for f in stair.surfaces[-1]['f']]
    loop = peep + peep[:1]
    stair.strip(lambda a, b, d=0, x=x: (x * (1.8 + d), b, -a), loop[::-1] if x < 0 else loop, 0, .4, WHITE, dens=.8)
half = [(-1.8 * math.cos(a), 6.2 + 1.8 * math.sin(a)) for a in np.linspace(0, math.pi, 33)]
stair.strip(place(), half, -16.2, -10.4, WHITE, smooth=True, dens=.7)
for z in (-10.75, -13.3, -15.85):  # Ribs under the vault
    low_ = [(-1.72 * math.cos(a), 6.2 + 1.72 * math.sin(a)) for a in np.linspace(0, math.pi, 33)]
    stair.strip(place(), low_, z - .15, z + .15, WHITE, smooth=True, dens=.7)
    for turn in (0, math.pi): stair.poly(place(0, 0, z + (.15 if turn == 0 else -.15), turn), half[::-1] + low_, WHITE, dens=.8)
    for x in (-1.76, 1.76): stair.box(.08, .02, .3, WHITE, place(x, 6.21, z), 'tfblr', dens=.8)
# Trophies, at the top
side_door = dict(a=-18.6, w=1.8, top=UP + 2.1, deep=.4, through=ROSE)
T_ = Room(stair, *area['trophies'], UP, 8.6, dado=PINE, rail=None, lantern=LIGHT['trophies'], low={'S': UP}, doors={
    'S': [dict(a=0, w=3.6, top=6.2, base=UP, band=False)], 'W': [side_door], 'E': [dict(side_door, through=WHITE)], 'N': [dict(a=0, w=2, top=UP + 2.2, deep=.4, through=NIGHT)]})
for x in (-1, 1):
    # A niche with a cup in it
    at = place(x * 3.4, UP, -16.98, -x * math.pi / 2)
    beam(stair, .8, 1.0, .5, WHITE, lambda a, b, d=0: at(a, .5 + b, .25 + d)); beam(stair, .9, .06, .58, PINE, lambda a, b, d=0: at(a, 1.03 + b, .29 + d))
    cup = [(0, 0), (.13, 0), (.13, .05), (.1, .07), (.035, .12), (.03, .22), (.05, .26), (.12, .34), (.16, .46), (.17, .62), (.155, .62), (.14, .46), (.08, .36), (0, .34)]
    stair.lathe(cup, GOLD, lambda a, b, d=0: at(a, 1.06 + b, .29 + d), 28)
    for e in (-1, 1): tube(stair, [at(e * (.15 + .1 * math.sin(t)), 1.06 + .42 + .13 * math.cos(t), .29) for t in np.linspace(.35, math.pi - .1, 9)], .014, GOLD, 6)
stair.words('Trophies', .36, PINE, place(-2.24, UP + 3.35, -21), 2.1)
hang(stair, 'trophies', 8.6)

def books(s, at, w, y0, shelves, gap, depth, seed):
    """Shelves full of books, some leaning on nothing much"""
    r = random.Random(seed); tones = [PINE, PINE, '#1f6a50', ROSE, PINK, '#fbeee6', '#fbeee6', '#e9d9c8', ORANGE, '#c9b48f', '#2d5b7a']
    for n in range(shelves):
        y = y0 + n * gap; a = -w / 2 + .03
        while a < w / 2 - .1:
            if r.random() < .07: a += r.uniform(.08, .2); continue
            t, h = r.uniform(.028, .06), r.uniform(.6, .92) * (gap - .05); d = r.uniform(.7, .92) * depth
            if a + t > w / 2 - .03: break
            beam(s, t - .003, h, d, r.choice(tones), (lambda a_, y_, d_: lambda u, v, k=0: at(u + a_, v + y_, k + d_))(a + t / 2, y + h / 2, d / 2 + .02), skip='bu'); a += t
def shelf(s, at, w, y0, shelves, gap, depth, seed):
    h = shelves * gap + .04
    for x in (-1, 1): beam(s, .04, h, depth + .03, WHITE, lambda u, v, k=0, x=x: at(u + x * w / 2, v + y0 + h / 2 - .04, k + depth / 2), 1)
    for n in range(shelves + 1): beam(s, w, .04, depth + .02, WHITE, lambda u, v, k=0, n=n: at(u, v + y0 + n * gap - .02, k + depth / 2), 6, 'b')
    s.poly(bent(at, .015), rect(-w / 2, w / 2, y0, y0 + h - .06), '#e8dccf', dens=.6)
    books(s, at, w, y0, shelves, gap, depth, seed)

# The hall is a library too: books up to the cornice between the pilasters
for side in 'WE':
    at, L, along = R.sides[side]
    for k, z in enumerate((-3.75, -6.25)): shelf(hall, (lambda a: lambda u, v, d=0: at(u + a, v, d + .004))(along(z)), 1.94, .16, 8, .455, .3, 50 + k + (7 if side == 'E' else 0))

# Research and Projects: a tall bright bay by the door, and a low one at the far end
for name, m in (('research', -1), ('projects', 1)):
    s = part(name); (x0, x1), _ = area[name]; inner, outer = ('E', 'W') if m < 0 else ('W', 'E')
    dado, paint = (PINE, WHITE) if m < 0 else (WHITE, WHITE)
    tall = dict(doors={'S': [dict(a=m * 5.6, w=2.2, top=2.2), dict(a=m * 5.6, w=2.2, base=4.9, top=6.3)], inner: [dict(a=-11.6, w=1.8, base=3.15, top=4.5)]})
    tall['doors']['N'] = [dict(a=m * 7, w=2.4, base=5.25, top=6.0)]
    Room(s, (x0, x1), (-10.4, -15.8), 0, 8.2, paint, dado=dado, rail=3.44, lantern=LIGHT[name], low={'N': 3.7}, **tall)
    seat = dict(a=-17.5, w=1.5, shape=rect(-.75, .75, .55, 2.5), base=.55)
    low = Room(s, (x0, x1), (-15.8, -19.2), 0, 3.7, paint, skip='S', cornice=False, dado=dado, doors={inner: [dict(a=-17.5, w=1.6, top=1.7)], outer: [seat]}, lantern=None)
    s.strip(place(0, 0, -17.5, math.pi / 2), arch(1.6, 1.7, 24), -2.2 if m < 0 else 0, 0 if m < 0 else 2.2, ROSE, dens=.8)
    # The underside of the wall between the bays
    s.grid(lambda u, v: (x0 + (x1 - x0) * (1 - u), 3.7, -15.8 - .001 * v), 1, 1, 1, 1, WHITE, prop=True)
    at, L, along = low.sides[outer]
    # A window seat between two bookcases
    s.strip(at, (rect(-.75, .75, .55, 2.5) + [(-.75, .55)])[::-1], -.55, 0, WHITE, dens=.8)
    for a in (-.25, .25): beam(s, .04, 1.95, .05, WHITE, lambda u, v, k=0, a=a: at(a + u, 1.525 + v, -.5 + k), 1)
    for b in (1.2, 1.85): beam(s, 1.5, .04, .05, WHITE, lambda u, v, k=0, b=b: at(u, b + v, -.5 + k), 1)
    beam(s, 1.44, .1, .5, PINK if m < 0 else PINE, lambda u, v, k=0: at(u, .6 + v, -.26 + k), 5)
    lamp('AREA', at(0, 1.5, -.54), 35, '#e9f3ff', 1.4, 1.8, to=at(0, 1.4, 2))
    for k, a in enumerate((-1.24, 1.24)): shelf(s, (lambda a: lambda u, v, k=0: at(u + a, v, k + .036))(a), .84, .1, 7, .42, .3, 11 + k + (5 if m > 0 else 0))
    for z in (-16.7, -17.55, -18.4): beam(s, x1 - x0, .2, .16, WHITE, place(m * 5.6, 3.6, z), 14, 't')
    lamp('AREA', (m * 5.6, 3.46, -17.4), 60, '#fff4e8', 3, 1.4, rot=(0, 0, 0))
    lamp('AREA', (0, 2.42, -17.5), 9, '#fff4e8', 1.2, .8, rot=(0, 0, 0))
    s.words('Research' if m < 0 else 'Projects', .4, PINE, place(m * 5.6, 3.36, -19.2), 4)
    hang(s, name, 3.7)
    if m > 0:
        p = plan['stops'][name]['pieces'][0]; w, h = p['size']; q = place(p['at'][0], p['at'][1], -19.2)
        for k in range(2):  # Steps back from the picture to the wall
            a, b, c = w / 2 + .08 + .1 * k, h / 2 + .08 + .1 * k, .24 - .08 * k
            ring = rect(-a - .1, a + .1, -b - .1, b + .1); s.poly(bent(q, c - .08), ring, [PINK, ORANGE][k], [rect(-a, a, -b, b)], dens=.8)
            s.strip(q, (ring + ring[:1])[::-1], c - .16, c - .08, [PINK, ORANGE][k], dens=.5)

# Work and campus
work = part('work')
W_ = Room(work, *area['work'], UP, 8.2, dado=ROSE, lantern=LIGHT['work'], doors={'E': [dict(side_door, deep=0)], 'S': [dict(a=-7, w=2.4, base=5.25, top=6.0, deep=.4)]})
rack = place(-10.2, UP + 1.0, -18.62, math.pi / 2); RW, RH, C = 2.0, 1.6, 10
def cell(s, at, w, h, d, color):
    for fn in (lambda u, v: at((u - .5) * w, (v - .5) * h, 0), lambda u, v: at((u - .5) * w, -h / 2, d * (1 - v)), lambda u, v: at((u - .5) * w, h / 2, d * v),
               lambda u, v: at(-w / 2, (v - .5) * h, d * (1 - u)), lambda u, v: at(w / 2, (v - .5) * h, d * u)): s.grid(fn, 1, 1, 1, 1, color, prop=True, smooth=False)
r_ = random.Random(3)
for i in range(C):
    for j in range(C):
        q = (lambda a, b: lambda u, v, k=0: rack(a + u, b + v, .02 + k))((i - 4.5) * RW / C, (j + .5) * RH / C)
        cell(work, q, RW / C - .02, RH / C - .02, .2, '#fbeee6')
        if r_.random() < .45: beam(work, r_.uniform(.03, .13), .09, .004, r_.choice([ROSE, PINE, ORANGE, '#ffffff', PINK]), (lambda q, a, t: lambda u, v, k=0: q(u + a, v - .02, .12 + k + v * t))(q, r_.uniform(-.03, .03), r_.uniform(-.4, .4)))
grid_ = [rect((i - 4.5) * RW / C - RW / C / 2 + .01, (i - 4.5) * RW / C + RW / C / 2 - .01, (j + .5) * RH / C - RH / C / 2 + .01, (j + .5) * RH / C + RH / C / 2 - .01) for i in range(C) for j in range(C)]
work.poly(bent(rack, .22), rect(-RW / 2 - .04, RW / 2 + .04, -.04, RH + .04), PINE, grid_, dens=1.1)
edge = rect(-RW / 2 - .04, RW / 2 + .04, -.04, RH + .04); work.strip(rack, (edge + edge[:1])[::-1], 0, .22, PINE, dens=.6)
work.words('Work and campus', .4, PINE, place(-10.2, UP + 3.02, -18.6, math.pi / 2), 5)
hang(work, 'work', 8.2)
work.tree(-4.25, -16.65, .65, 32, y=UP)

# Off hours
off = part('off')
bay = rect(-1.25, 1.25, UP + .45, UP + 2.42)
O_ = Room(off, *area['off'], UP, 8.2, dado=WHITE, lantern=LIGHT['off'], rail=None, doors={'W': [dict(side_door, deep=0)], 'S': [dict(a=7, w=2.4, base=5.25, top=6.0, deep=.4)], 'E': [dict(a=-18.6, w=2.5, shape=bay, base=UP + .45)]})
at, L, along = O_.sides['E']; at = place(10.2, 0, -18.6, -math.pi / 2)
off.strip(at, (bay + bay[:1])[::-1], -.95, 0, WHITE)
win = rect(-1.0, 1.0, UP + .75, UP + 2.25); back_ = bent(at, -.95)
off.poly(back_, bay, WHITE, [win], dens=.8)
for a in (-1 / 3, 1 / 3): beam(off, .045, 1.5, .06, PINE, lambda u, v, k=0, a=a: at(a + u, UP + 1.5 + v, -.95 + k))
beam(off, 2.0, .045, .06, PINE, lambda u, v, k=0: at(u, UP + 1.5 + v, -.95 + k), 6)
beam(off, 2.44, .12, .88, PINE, lambda u, v, k=0: at(u, UP + .51 + v, -.46 + k), 8)
for a, tone in ((.95, ORANGE), (.62, PINK)): beam(off, .1, .4, .42, tone, lambda u, v, k=0, a=a: at(a + u + v * .25, UP + .78 + v, -.6 + k), 1)
lamp('AREA', at(0, UP + 1.5, -.9), 50, '#e9f3ff', 1.9, 1.4, to=at(0, UP + 1.2, 3))
# The guitar, leaning in the window
def guitar(s, at):
    side = [(0, 0), (.13, .012), (.19, .07), (.2, .15), (.165, .23), (.14, .275), (.145, .33), (.15, .38), (.125, .43), (.05, .455), (0, .456)]
    def curve(q, n=6):  # Catmull-Rom, so the waist is round
        q = [(-q[1][0], q[1][1])] + q + [(-q[-2][0], q[-2][1])]; out_ = []
        for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
            for t in np.arange(n) / n: out_.append(tuple(.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) for i in (0, 1)))
        return out_ + [q[-2]]
    side = curve(side)
    body = side + [(-a, b) for a, b in side[1:-1]][::-1]
    s.poly(bent(at, .1), body, '#d08a45', dens=2); s.strip(at, body + body[:1], 0, .1, '#8a4f22', dens=1.2)
    s.poly(bent(at, .102), move(circle(.05, 24), 0, .285), '#2a1a10', dens=2)
    beam(s, .16, .02, .012, '#4a2c16', lambda u, v, k=0: at(u, .13 + v, .108 + k)); beam(s, .048, .56, .03, '#4a2c16', lambda u, v, k=0: at(u, .58 + v, .1 + k)); beam(s, .075, .16, .025, '#d08a45', lambda u, v, k=0: at(u, .93 + v, .095 + k))
lean = lambda a, b, d=0: at(-.55 + a * 1.35 - b * .32, UP + .575 + b * 1.3, -.42 + d - b * .38)
guitar(off, lean)
off.words('Off hours', .4, PINE, place(10.2, UP + 2.95, -18.6, -math.pi / 2), 5)
hang(off, 'off', 8.2, ('guitar',))
off.tree(9.75, -16.65, .65, 33, y=UP)
rug = lambda a, b, d=0: (7.1 + a, UP + .012, -19.2 - b); off.poly(rug, [(1.5 * a, 1.05 * b) for a, b in circle(1, 48)], ROSE, dens=.8); off.poly(lambda a, b, d=0: (7.1 + a, UP + .016, -19.2 - b), [(1.3 * a, .86 * b) for a, b in circle(1, 48)], PINK, dens=.8)

# Two degrees: a magician's room. It is baked four times, once for each kind of lamp, and the site mixes the four
deg_ = part('degrees')
DARK = plan['DARK_ROOM']; GLOW = ('cove', 'rail', 'table', 'works')
Room(deg_, *area['degrees'], UP, UP + 4.0, NIGHT, skirt=True, dado=NIGHT, cornice=False, ceiling='#2c2640', doors={'S': [dict(a=0, w=2, top=UP + 2.2, trim=NIGHT)]})
for ax, az, bx, bz in DARK['lines'] + [[3.2, -21.4, 1.2, -21.4], [-1.2, -21.4, -3.2, -21.4], [1.2, -21.4, -1.2, -21.4]]:
    L = math.hypot(bx - ax, bz - az); tx, tz = (bx - ax) / L, (bz - az) / L; nx, nz = -tz, tx  # into the room
    mx, mz = (ax + bx) / 2, (az + bz) / 2; turn = math.atan2(nx, nz); wall = place(mx, 0, mz, turn)
    # A shelf under the ceiling. The strip sits on it and washes the wall and the ceiling above
    extrude(deg_, wall, [(0, DARK['top'] - .1), (.09, DARK['top'] - .1), (.14, DARK['top'] - .04), (.14, DARK['top']), (.0, DARK['top'])], -L / 2, L / 2, NIGHT)
    lamp('AREA', wall(0, DARK['top'] + .05, .12), 9 * L, size=L - .1, size_y=.03, to=wall(0, UP + 4.6, .02), group='cove')
    lamp('AREA', wall(0, DARK['top'] - .02, .2), 2.5 * L, size=L - .1, size_y=.03, to=wall(0, UP + 1, 1.2), group='cove')
    if L < 2.2 and abs(mx) < .5: continue  # the way in
    lamp('AREA', wall(0, DARK['rail'] + .1, .12), 5 * L, size=L - .1, size_y=.03, to=wall(0, UP + 4, .3), group='rail')
    lamp('AREA', wall(0, DARK['rail'] - .1, .11), 2.2 * L, size=L - .1, size_y=.03, to=wall(0, UP, .02), group='rail')
    lamp('AREA', wall(0, UP + .2, .1), 3.5 * L, size=L - .1, size_y=.03, to=wall(0, UP - .6, 1.2), group='rail')
# The table, in a cloth that hangs in folds
tx_, ty_, tz_ = plan['TABLE']['at']; tw, td = plan['TABLE']['size']; top_ = ty_ - UP
def hem(u, out_):
    """A rounded rectangle, and how far the cloth stands off it"""
    r = .14; w, d = tw / 2 - r, td / 2 - r; sides = [2 * w, math.pi / 2 * r, 2 * d, math.pi / 2 * r] * 2; q = u * sum(sides)
    spots_ = [((-w, d + r), (1, 0)), ((w, d), 0), ((w + r, d), (0, -1)), ((w, -d), 1), ((w, -d - r), (-1, 0)), ((-w, -d), 2), ((-w - r, -d), (0, 1)), ((-w, d), 3)]
    for k, L in enumerate(sides):
        if q <= L or k == 7:
            p, way = spots_[k]
            if k % 2 == 0: n = (-way[1], way[0]); return p[0] + way[0] * q + n[0] * out_, p[1] + way[1] * q + n[1] * out_
            a = math.pi / 2 - (way * math.pi / 2 + q / r); return p[0] + math.cos(a) * (r + out_), p[1] + math.sin(a) * (r + out_)
        q -= L
folds = 46
def cloth(u, v):
    fall = 1 - v; a, b = hem(u % 1, .012 + fall * (.05 + .035 * math.sin(u * folds * 2 * math.pi)) if v < 1 else 0)
    return tx_ + a, UP + .015 + (top_ - .015) * v, tz_ + b
deg_.grid(cloth, folds * 6, 7, 5.4, top_, VELVET, prop=True)
deg_.poly(lambda a, b, d=0: (tx_ + a, ty_, tz_ - b), [hem(k / 120, 0) for k in range(120)][::-1], '#3a1120')
deg_.surfaces[-1]['p'] = [(p[0], p[1], 2 * tz_ - p[2]) for p in deg_.surfaces[-1]['p']]; deg_.surfaces[-1]['f'] = [f[::-1] for f in deg_.surfaces[-1]['f']]
ring_ = [hem(k / 240, .012) for k in range(241)]
deg_.grid(lambda u, v: (tx_ + ring_[round(u * 240)][0], ty_ - .035 + .035 * v, tz_ + ring_[round(u * 240)][1]), 240, 1, 5.4, .035, GOLD, prop=True)
# The top hat, on the right of the board
hat = place(tx_ + .8, ty_, tz_ - .1)
deg_.lathe([(0, .006), (.2, .006), (.215, .018), (.205, .03), (.125, .03)], '#2a2438', hat, 40)
deg_.lathe([(.125, .03), (.118, .12), (.128, .27), (.132, .275), (.122, .27), (.112, .12)], '#2a2438', hat, 40); deg_.lathe([(.1255, .032), (.1215, .075)], VELVET, hat, 40)
deg_.lathe([(0, .12), (.112, .12)], '#0b0910', hat, 40)
# A stand for the two cards, and a bigger one across from it for the queen
cx_, cy_, cz_ = plan['CARDS']
for x, h_, r_0 in ((cx_, .82, .3), (-cx_, .5, .42)):
    at = place(x, UP, cz_ - .05)
    deg_.lathe([(r_0, 0), (r_0, .07), (r_0 - .04, .09), (r_0 * .72, .12), (r_0 * .68, h_ - .1), (r_0 * .9, h_ - .05), (r_0 * .92, h_ - .02), (r_0 * .9, h_), (0, h_)], NIGHT, at, 48)
    deg_.lathe([(r_0 * .925, h_ - .045), (r_0 * .945, h_ - .03), (r_0 * .925, h_ - .015)], GOLD, at, 48)
lamp('SPOT', (tx_, UP + 3.9, tz_ + .25), 190, size=.1, to=(tx_, ty_, tz_), angle=.62, group='table')
lamp('SPOT', (tx_ - .9, UP + 3.9, tz_ + 1.6), 60, size=.1, to=(tx_, UP + .4, tz_), angle=.75, group='table')
for p in plan['stops']['degrees']['pieces']:
    if p['kind'] == 'plaque': continue
    frame(deg_, p); away = place(*p['at'], p['faces'])
    lamp('SPOT', away(0, min(1.75, UP + 3.9 - p['at'][1]), 1.7), 62, size=.08, to=away(0, -.1, 0), angle=1.0, group='works')
for x in (-1, 1): lamp('SPOT', (x * 1.5, UP + 3.9, cz_ + 1.3), 70, size=.08, to=(x * 2.05, UP + 1.2, cz_), angle=.6, group='works')
# The curtain keeps the daylight out. It is only here for its shadow: the site hangs the one that opens
m_ = bpy.data.meshes.new('curtain'); cu = plan['CURTAIN']; w_ = cu['width'] / 2
m_.from_pydata([(x, -cu['at'][2], cu['at'][1] + y) for x, y in ((-w_, .02), (w_, .02), (w_, cu['height']), (-w_, cu['height']))], [], [(0, 1, 2, 3)]); m_.materials.append(mat(VELVET))
curtain = bpy.data.objects.new('curtain', m_); S.collection.objects.link(curtain)

# The guide's desk and the striker
DX, DZ, DT = -3.1, -8.5, .32
desk = place(DX, 0, DZ, DT); R = 1.0; span = math.radians(100)
hall.lathe([(R - .03, 0), (R - .03, .5), (R - .03, 1.1)], PINE, desk, 60, -span, span)
for n in range(32):
    a = -span + 2 * span * (n + .5) / 32; q = place(*desk(math.sin(a) * (R - .02), 0, math.cos(a) * (R - .02)), DT + a)
    hall.lathe([(.05, y) for y in (.03, .1, .3, .6, .9, 1.02, 1.1)], PINE, q, 8, -math.pi / 2, math.pi / 2)
wide = lambda r: [(r * math.sin(a), r * math.cos(a)) for a in np.linspace(span, -span, 49)]
hall.poly(lambda a, b, d=0: desk(a, 1.18, b), wide(1.13), WHITE)
hall.surfaces[-1]['f'] = [f[::-1] for f in hall.surfaces[-1]['f']]
hall.lathe([(1.1, 1.1), (1.13, 1.115), (1.14, 1.14), (1.13, 1.18)], WHITE, desk, 60, -span, span)
striker = next(p for p in plan['stops']['hall']['pieces'] if p['id'] == 'striker')
sx, _, sz = striker['at']
hall.box(1.5, .6, .85, PINE, place(sx, .3, sz), 'u')
DISC = (1.2, 2.0, sz - .5)
hall.poly(place(sx, DISC[1], DISC[2]), circle(DISC[0]), '#ffffff', paint=ORANGE, tag='canvas')
ring = circle(DISC[0]) + circle(DISC[0])[:1]
hall.grid(lambda u, v: place(sx, DISC[1], DISC[2])(*ring[round(u * 72)], -.08 * (1 - v)), 72, 1, 9, .08, ORANGE, prop=True)
beam(hall, .12, .5, .06, PINE, place(sx, .8, DISC[2] - .05))
for n, (x, z, k) in enumerate(((-6.85, -8.75, 1.1), (6.85, -8.75, 1.1), (6.75, -1.2, 1.15), (-6.75, -1.2, 1.15))): hall.tree(x, z, k, 40 + n)
# Blank faces for the two clocks
for x in (2.55, 3.72):
    hall.lathe([(0, 0), (.42, 0), (.44, .02), (.44, .05), (.4, .05), (.4, .03), (0, .03)], PINE, (lambda x: lambda a, b, d=0: (x + a, 4.98 - d, -10 + b))(x), 40)
lamp('AREA', (0, 1.9, -.5), 100, '#fff6ec', 2.6, 3.2, to=(0, 1.6, -8))

# ── Outside ──
out = Set('front')
FRONT = T + .05
out.poly(place(0, 0, FRONT), [(-8.6, 0), (8.6, 0), (8.6, 6.6), (-8.6, 6.6)], WHITE, [arch()])
out.strip(place(0, 0, 0), arch(), -T, FRONT, WHITE)
for x in (-1, 1): out.grid(lambda u, v, x=x: (x * 8.6, 6.6 * v, FRONT - 8 * (u if x > 0 else 1 - u)), 1, 1, 8, 6.6, WHITE, dens=.4)
# A raised band round the doorway
o_, i_ = arch(DOOR + .7), arch()
out.poly(place(0, 0, FRONT + .1), o_ + i_[::-1], PINK)
out.strip(place(0, 0, FRONT), o_[::-1], 0, .1, PINK, dens=.6); out.strip(place(0, 0, FRONT), i_, 0, .1, PINK, dens=.6)
out.words("Asahi's museum", .8, PINE, place(0, 4.85, FRONT), 6.8, .07)
for x in (-7.3, -4.1, 4.1, 7.3):
    at = place(x, 0, 1.05)
    out.box(1.05, .42, 1.05, WHITE, place(x, .21, 1.05), 'u'); out.box(1.0, .22, 1.0, WHITE, place(x, 6.29, 1.05), '', dens=.6)
    out.lathe([(.46, .42), (.46, .5), (.43, .56)], WHITE, at, 36)
    out.lathe([(.4 - .05 * k / 24, .56 + 5.54 * k / 24) for k in range(25)], PINE, at, 128, prop=False, flute=lambda a: .035 * abs(math.sin(a * 8)))
    out.lathe([(.36, 6.06), (.44, 6.12), (.47, 6.18)], WHITE, at, 36)
out.box(17.4, .62, 1.5, WHITE, place(0, 6.71, .9), 'b')
out.box(17.9, .16, 1.75, WHITE, place(0, 7.1, .95), 'b')
G = 2.55
out.poly(place(0, 7.18, 1.45), [(-8.5, 0), (8.5, 0), (0, G)], PINE)
for x in (-1, 1):
    L = math.hypot(8.95, G + .12); a = math.atan2(G + .12, 8.95); c, si = math.cos(a), math.sin(a)
    def rake(p, q, d=0, x=x):
        e = p + L / 2 if x < 0 else L / 2 - p  # from the eaves up
        return (x * (8.95 - e * c + q * si), 7.2 + e * si + q * c, .95 + d)
    out.box(L, .2, 1.75, WHITE, rake, 'blr', dens=.6)
out.poly(place(0, 8.2, 1.52), circle(.8), '#ffffff', paint=ORANGE, tag='canvas')
r_ = circle(.8) + circle(.8)[:1]
out.grid(lambda u, v: (r_[round(u * 72)][0], 8.2 + r_[round(u * 72)][1], 1.45 + .07 * v), 72, 1, 5, .07, ORANGE, prop=True)
out.box(5.6, .06, 2.6 + T, '#f5e9df', place(0, -.029, 1.3 - T / 2), 'ub')
for x in (-1, 1): out.tree(x * 5.7, 2.3, 1.55, 60 + x, 1100, .8)
for n, (x, z, k) in enumerate(((-12.6, -3, 2.5), (-16.8, -6, 2.9), (-21.5, -4.5, 2.6), (12.6, -3, 2.4), (17, -6.5, 3), (21.5, -4.8, 2.5))):
    out.tree(x, z, k, 70 + n, 1300, .66)
# A hedge behind the goal
gx, _, gz = plan['GOAL']['at']
r_h = random.Random(8)
out.box(1.0, 1.25, 9, '#245539', place(gx + 2.6, .625, gz), 'u', dens=.4)
for tone in ('#2c6b42', '#357a4a', '#25603a', '#3f8652'):
    pts, faces = [], []
    for _ in range(620):
        u, v = r_h.uniform(-4.55, 4.55), r_h.random(); front_ = r_h.random() < .62
        p = Vector((gx + 2.08 + r_h.uniform(-.06, .03), v * 1.27, gz + u)) if front_ else Vector((gx + 2.1 + r_h.random(), 1.27 + r_h.uniform(-.03, .06), gz + u))
        n = Vector((-1, 0, 0)) if front_ else Vector((0, 1, 0)); g_ = Vector((r_h.gauss(0, 1), r_h.gauss(0, 1), r_h.gauss(0, 1))).normalized()
        a = (g_ - n * g_.dot(n) * .6).normalized(); b = n.cross(a).normalized(); i = len(pts); L = r_h.uniform(.09, .16)
        pts += [tuple(p - a * L), tuple(p + b * L * .45 + n * .015), tuple(p + a * L), tuple(p - b * L * .45 + n * .015)]; faces.append((i, i + 3, i + 2, i + 1) if False else (i, i + 1, i + 2, i + 3))
    out.props.append((pts, faces, tone, False))
# Two leaves. They are baked shut, and the site swings them.
SHUT = -T + .03
for x, tag in ((-1, 'door-left'), (1, 'door-right')):
    def quarter(w, sp, e, n=16):
        r = w / 2 - e
        curve = [(r * math.cos(math.pi / 2 * k / n), sp + r * math.sin(math.pi / 2 * k / n)) for k in range(n + 1)]
        curve = [(max(a, e), b) for a, b in curve]
        return [(e if e else 0, e * 1.6), (r, e * 1.6)] + curve
    leaf = quarter(DOOR, SPRING, 0); inner = quarter(DOOR, SPRING, .2)
    m = lambda pts: [(x * a, b) for a, b in pts][::x]
    out.poly(place(0, 0, SHUT), m(leaf), ORANGE, tag=tag, dens=.8)
    out.poly(place(0, 0, SHUT + .03), m(inner), ORANGE, tag=tag, dens=.8)
    loop = m(inner); loop = loop + loop[:1]
    out.strip(place(0, 0, SHUT), loop, 0, .03, ORANGE, tag=tag, dens=.6)
sets.append(out)

# ── Make the meshes ──
flip = lambda p: (p[0], -p[2], p[1])
def pack(s, size):
    """Shelves, tallest first, at the most dots per metre that fits"""
    pad = 4 if s is deg_ else max(2, size // 512)
    def attempt(dpm):
        x = y = shelf = 0; spots = {}
        for n in sorted(range(len(s.surfaces)), key=lambda n: -s.surfaces[n]['h'] * s.surfaces[n]['dens']):
            f = s.surfaces[n]; w, h = max(3, f['w'] * f['dens'] * dpm), max(3, f['h'] * f['dens'] * dpm)
            if x + w + 2 * pad > size: x, y, shelf = 0, y + shelf, 0
            if w + 2 * pad > size or y + h + 2 * pad > size: return None
            spots[n] = (x + pad, y + pad, w, h); x += w + 2 * pad; shelf = max(shelf, h + 2 * pad)
        return spots
    lo, hi = 1, size
    for _ in range(18):
        m = (lo + hi) / 2
        if attempt(m): lo = m
        else: hi = m
    print(s.name, 'dots per metre', round(lo), flush=True)
    return attempt(lo)

def build(s):
    SIZE = s.size; spots = pack(s, SIZE); v, f, uv, mi, sm, cols = [], [], [], [], [], []
    s.ranges = []; names = []
    for n, q in enumerate(s.surfaces):
        o = len(v); x, y, w, h = spots[n]
        inset = .5
        v += [flip(p) for p in q['p']]
        uv += [((x + inset + a * (w - 2 * inset)) / SIZE, (y + inset + b * (h - 2 * inset)) / SIZE) for a, b in q['uv']]
        if q['paint'] not in names: names.append(q['paint'])
        for face in q['f']: f.append(tuple(o + k for k in face)); mi.append(names.index(q['paint'])); sm.append(q['smooth'])
        s.ranges.append((o, len(v), q['tag'], q['color']))
    m = bpy.data.meshes.new(s.name); m.from_pydata(v, [], f)
    for c in names: m.materials.append(mat(c))
    m.polygons.foreach_set('material_index', mi); m.polygons.foreach_set('use_smooth', sm)
    layer = m.uv_layers.new(name='LM'); loops = np.zeros(len(m.loops), int); m.loops.foreach_get('vertex_index', loops)
    layer.data.foreach_set('uv', np.array(uv)[loops].ravel())
    s.mesh = bpy.data.objects.new(s.name, m); S.collection.objects.link(s.mesh); s.v, s.f, s.uv = v, f, uv
    v, f, mi, sm, names, cols = [], [], [], [], [], []
    s.props.sort(key=len); s.still = sum(len(q[0]) for q in s.props if len(q) == 4)  # leaves go last
    s.twins = []
    for pts, faces, color, smooth, *_ in s.props:
        o = len(v); s.twins += [(o + a, o + b) for a, b in s.ends.get(id(pts), [])]; v += [flip(p) for p in pts]; cols += [lin(color)] * len(pts)
        if color not in names: names.append(color)
        for face in faces: f.append(tuple(o + k for k in face)); mi.append(names.index(color)); sm.append(smooth)
    m = bpy.data.meshes.new(s.name + '-props'); m.from_pydata(v, [], f)
    for c in names: m.materials.append(mat(c))
    m.polygons.foreach_set('material_index', mi); m.polygons.foreach_set('use_smooth', sm)
    m.color_attributes.new('light', 'FLOAT_COLOR', 'POINT'); m.color_attributes.active_color_index = 0
    s.propmesh = bpy.data.objects.new(s.name + '-props', m); S.collection.objects.link(s.propmesh); s.pv, s.pf, s.pc = v, f, cols
for s in sets: s.size = SIZE // 2 if s is deg_ else SIZE; build(s)

def ground(name, x0, x1, z0, z1, color, image=None):
    m = bpy.data.meshes.new(name); m.from_pydata([(x0, -z0, 0), (x1, -z0, 0), (x1, -z1, 0), (x0, -z1, 0)], [], [(0, 1, 2, 3)])
    u = m.uv_layers.new(name='LM'); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); m.materials.append(mat(color, image))
    o = bpy.data.objects.new(name, m); S.collection.objects.link(o); return o
def floor_of(name, y, rects):
    """Oak in one or more pieces that share a light picture. """
    X = [v for r in rects for v in r[:2]]; Z = [v for r in rects for v in r[2:]]; x0, x1, z0, z1 = min(X), max(X), max(Z), min(Z)
    v, f, uv = [], [], []
    for a0, a1, b0, b1 in rects:
        o = len(v); v += [(a0, -b0, y), (a1, -b0, y), (a1, -b1, y), (a0, -b1, y)]; f.append((o, o + 1, o + 2, o + 3))
        uv += [((p[0] - x0) / (x1 - x0), (p[1] + z0) / (z0 - z1)) for p in v[-4:]]
    m = bpy.data.meshes.new(name); m.from_pydata(v, [], f); u = m.uv_layers.new(name='LM'); u.data.foreach_set('uv', [c for p in uv for c in p]); m.materials.append(mat('#c99a68'))
    o = bpy.data.objects.new(name, m); S.collection.objects.link(o); return o
for s in sets[:-1]: floors.append(floor_of(f'floor-{s.name}', plan['oak'][s.name]['y'], plan['oak'][s.name]['parts']))
lawn = ground('floor-front', -26, 26, 18, -12, '#7fa860'); floors.append(lawn)

# Cut-outs only cast their shadows here
def cutout(src, x, y, z, w, h, turn=0):
    at = place(x, y, z, turn); m = bpy.data.meshes.new('c')
    m.from_pydata([flip(at(a * w / 2, b * h / 2)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [], [(0, 1, 2, 3)])
    u = m.uv_layers.new(); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); m.materials.append(mat('#888888', os.path.join(PUBLIC, src)))
    S.collection.objects.link(bpy.data.objects.new('c', m))
cutout('museum/guide.webp', DX, 1.72, DZ - .1, .98, 1.22, DT)
cutout('asahi-striker.webp', *striker['at'], *striker['size'])

sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 9; sun.angle = .014; sun.color = lin('#ffecd6')
so = bpy.data.objects.new('sun', sun); so.rotation_euler = SUN; S.collection.objects.link(so)
world = bpy.data.worlds.new('w'); S.world = world; world.use_nodes = True; sky = world.node_tree.nodes['Background']
sky.inputs[0].default_value = (*lin('#cfe4fb'), 1)
# There is no roof: the ceilings keep the sun out, so it only comes in through the lanterns

# ── Bake ──
bk = S.render.bake; bk.use_pass_color = False; bk.use_pass_direct = bk.use_pass_indirect = True; bk.margin = max(2, SIZE // 256)
def aim(o):
    for x in S.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
def bake_image(o, w, h, spp, name):
    im = bpy.data.images.new(name, w, h, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    for m in mats.values(): n = m.node_tree.nodes['TARGET']; n.image = im; m.node_tree.nodes.active = n
    aim(o); S.cycles.samples = spp; bk.target = 'IMAGE_TEXTURES'
    bpy.ops.object.bake(type='DIFFUSE')
    a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); np.save(f'{RAW}/{name}.npy', a.reshape(h, w, 4)[:, :, :3].astype(np.float16)); bpy.data.images.remove(im)
def bake_corners(o, name):
    aim(o); S.cycles.samples = max(SPP * 2, 96); bk.target = 'VERTEX_COLORS'
    bpy.ops.object.bake(type='DIFFUSE')
    a = np.empty(len(o.data.vertices) * 4, np.float32); o.data.color_attributes[0].data.foreach_get('color', a); return a.reshape(-1, 4)[:, :3]

def write(s, light):
    """What the site needs to draw one part: see src/components/museum/parts.ts"""
    np.savez(f'{RAW}/{s.name}.npz', v=np.array(s.v), uv=np.array(s.uv), tri=np.array([(f[0], f[k], f[k + 1]) for f in s.f for k in range(1, len(f) - 1)]),
             tags=np.array([t for a, b, t, c in s.ranges for _ in range(b - a)]), col=np.array([lin(c) for a, b, t, c in s.ranges for _ in range(b - a)]),
             pv=np.array(s.pv), ptri=np.array([(f[0], f[k], f[k + 1]) for f in s.pf for k in range(1, len(f) - 1)]), pcol=np.array(s.pc), plight=light, still=s.still)

if os.environ.get('MUSEUM_LOOK'):
    exec(open(os.environ['MUSEUM_LOOK']).read()); sys.exit()
facade = sets[-1]
for n, s in enumerate(sets):
    if ONLY and s.name not in ONLY: continue
    t = time.time(); inside = s is not facade
    # Indoors the sky only comes in where a lamp stands for it, and the front doors stand open
    sky.inputs[1].default_value = 0 if inside else 1.15
    for o, g in lamps: o.hide_render = not inside or g in GLOW
    for k in sets: k.mesh.hide_render = k.propmesh.hide_render = (k is facade) if inside else k not in (facade, hall)
    for f in floors: f.hide_render = (f is lawn) == inside
    curtain.hide_render = s is not stair; so.hide_render = s is deg_
    if s is deg_:
        # One kind of lamp at a time, and only how much of it there is
        lights = []
        for g_ in GLOW:
            for o, g in lamps: o.hide_render = g != g_
            light = bake_corners(s.propmesh, s.name)
            if s.twins: to, by = np.array(s.twins).T; light[to] = light[by]
            lights.append(light.mean(1)); bake_image(s.mesh, SIZE // 2, SIZE // 2, SPP * 2, f'{s.name}~{g_}'); bake_image(floors[n], SIZE // 4, SIZE // 4, SPP * 2, f'{s.name}-floor~{g_}')
        write(s, np.array(lights).T); print(s.name, round(time.time() - t), 's', flush=True); continue
    light = bake_corners(s.propmesh, s.name); a = time.time()
    if s.twins: to, by = np.array(s.twins).T; light[to] = light[by]
    write(s, light)
    bake_image(s.mesh, SIZE, SIZE, SPP, s.name); b = time.time()
    fs = SIZE // 2
    bake_image(floors[n], fs, fs, SPP * 2, f'{s.name}-floor')
    print(s.name, 'corners', len(s.pv), round(a - t), 's, light', round(b - a), 's, floor', round(time.time() - b), 's', flush=True)
