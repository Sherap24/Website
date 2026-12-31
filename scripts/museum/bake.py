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
ONLY = [int(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
os.makedirs(RAW, exist_ok=True)

W, D, DOOR, SPRING = (plan['ROOM'][k] for k in ('width', 'depth', 'door', 'spring'))
WALL, RISE, SLOT, T = 4.0, 3.5, 0.72, 0.2  # wall height, vault rise, half the skylight's width, half a wall's thickness
PAINT = {'white': '#fcf8f4', 'pink': '#f3bccf', 'pine': '#14503d'}
TEXT = {'white': '#0f4a38', 'pink': '#0f4a38', 'pine': '#f6c3d5'}
PINE, WHITE, ORANGE, PINK = '#0f4a38', '#fcf8f4', '#ff6a3d', '#f4b6cd'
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
    def __init__(self, name): self.name, self.surfaces, self.props = name, [], []
    def surface(self, pts, faces, uv, w, h, color, tag='room', dens=1, smooth=False, paint=None):
        self.surfaces.append(dict(p=pts, f=faces, uv=uv, w=w, h=h, color=color, tag=tag, dens=dens, smooth=smooth, paint=paint or color))
    def grid(self, fn, nu, nv, w, h, color, prop=False, **k):
        """Faces the way u × v points"""
        pts = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
        uv = [(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
        n = nu + 1
        faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(nv) for i in range(nu)]
        if prop: self.props.append((pts, faces, color, k.get('smooth', True)))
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
    def tree(self, x, z, s=1, seed=1, leaves=620, fine=1):
        at = place(x, 0, z)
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
            self.props.append((pts, faces, tones[tone], False))

def arch(w=DOOR, sp=SPRING, n=32):
    r = w / 2
    return [(-r, 0)] + [(-r * math.cos(math.pi * i / n), sp + r * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(r, 0)]
def vault(n=40):
    """The left half of a room's outline, from the floor up to the skylight"""
    end = math.acos(SLOT / (W / 2))
    return [(-W / 2, 0), (-W / 2, 1), (-W / 2, 2), (-W / 2, 3)] + [(-W / 2 * math.cos(a), WALL + RISE * math.sin(a)) for a in np.linspace(0, end, n)]
half = vault(); TOP = half[-1][1]
outline = half + [(-SLOT, TOP + .5), (SLOT, TOP + .5)] + [(-x, y) for x, y in reversed(half)]

def frame(s, p, ground):
    w, h = p['size']; at = place(*p['at'], p['faces'])
    deeper = lambda d: (lambda a, b, c=0: at(a, b, c + d))
    if p['kind'] == 'plaque':
        s.box(w, h, .08, TEXT[ground], deeper(.04), 'b', dens=.7)
        return
    s.box(w + .16, h + .16, .09, TEXT[ground], deeper(.045), 'bf', dens=.7)
    ring = lambda a, b: [(-a, -b), (a, -b), (a, b), (-a, b)]
    s.poly(deeper(.09), ring(w / 2 + .08, h / 2 + .08), TEXT[ground], [ring(w / 2, h / 2)], dens=.8)
    # The canvas is lit blank, and the site lays the picture over it
    s.flat(deeper(.07), w, h, '#ffffff', paint='#cfc8c2', dens=1.1, tag='canvas')
    rim = ring(w / 2, h / 2)
    s.strip(at, rim + rim[:1], .09, .07, TEXT[ground], dens=.5)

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
last = len(plan['stops']) - 1
for i, stop in enumerate(plan['stops']):
    s = Set(f'room-{i}'); sets.append(s)
    front, back, mid = -i * D, -(i + 1) * D, -(i + .5) * D
    ground = stop['ground']; paint = PAINT[ground]
    here = place()
    s.poly(place(0, 0, back + T), outline, paint, [arch()] if i < last else [])
    s.poly(place(0, 0, front - T, math.pi), outline, paint, [arch()], dens=.6)
    s.strip(here, half, back + T, front - T, paint, smooth=True, dens=.65)
    s.strip(here, [(-x, y) for x, y in half][::-1], back + T, front - T, paint, smooth=True, dens=.65)
    # The skylight: its sides, and thin bars that break the sun into steps
    for x in (-1, 1):
        edge = [(-SLOT, TOP), (-SLOT, TOP + .5)] if x < 0 else [(SLOT, TOP + .5), (SLOT, TOP)]
        s.strip(here, edge, back + T, front - T, WHITE, dens=.4)
    for n in range(1, 6): s.box(SLOT * 2, .12, .07, WHITE, place(0, TOP + .3, front - n * D / 6), 'tlr', dens=.3)
    if i < last: s.strip(place(0, 0, back), arch(), -T, T, WHITE)
    sides = [-1, 1]
    for x in sides:
        s.box(.03, .14, D - 2 * T, paint, place(x * (W / 2 - .015), .07, mid), 'ubf' + ('l' if x < 0 else 'r'), dens=.8)
        w = (W - DOOR) / 2; cx = x * (DOOR / 2 + w / 2)
        if i < last: s.box(w, .14, .03, paint, place(cx, .07, back + T + .015), 'ub', dens=.8)
        s.box(w, .14, .03, paint, place(cx, .07, front - T - .015), 'uf', dens=.8)
    if i == last: s.box(W, .14, .03, paint, place(0, .07, back + T + .015), 'ub', dens=.8)
    for p in stop['pieces']:
        if p['id'] != 'striker': frame(s, p, ground)
        x, y, z = p['at']; away = place(x, y, z, p['faces'])
        if p['id'] != 'striker': lamp('SPOT', away(0, 2.3, 2.6), 190, '#fff4e8', .12, to=away(0, -.15, 0), angle=1.15)
    if i < last: s.words(plan['stops'][i + 1]['name'], .66, TEXT[ground], place(0, 4.55, back + T), 5)
    if i:
        s.words(stop['name'], .84, TEXT[ground], place(-W / 2, 2.95, mid, math.pi / 2), 6.4)
        # A bench under the room's name
        bench = place(-4.7, 0, mid, math.pi / 2)
        loop = [(math.copysign(.95, math.cos(a)) + .3 * math.cos(a), .3 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 41)[:-1] + .01]
        s.poly(lambda a, b, d=0: bench(a, .5, -b), loop, PINK if ground == 'pine' else PINE, dens=.8)
        ring = loop + loop[:1]
        s.grid(lambda u, v: bench(ring[round(u * 40)][0], .4 + .1 * v, -ring[round(u * 40)][1]), 40, 1, 5, .1, PINK if ground == 'pine' else PINE, prop=True)
        for x in (-.8, .8): s.lathe([(.2, 0), (.2, .2), (.2, .4)], ORANGE, (lambda q: lambda a, b, d=0: bench(a + q, b, d))(x), 24)
        s.tree(5.1, front - 1.15, 1, i); s.tree(-5.1, front - 1.15, 1, i + 20)
    lamp('AREA', (0, TOP + .46, mid), 560, '#e9f3ff', SLOT * 2, D - .5, rot=(0, 0, 0))

lobby = sets[0]
desk = place(-2.6, 0, -8.3, .55)
R = 1.25; span = math.radians(97)
lobby.lathe([(R - .03, 0), (R - .03, .5), (R - .03, 1.1)], PINE, desk, 60, -span, span)
for n in range(38):
    a = -span + 2 * span * (n + .5) / 38; q = place(*desk(math.sin(a) * (R - .02), 0, math.cos(a) * (R - .02)), .55 + a)
    lobby.lathe([(.052, y) for y in (.03, .1, .3, .6, .9, 1.02, 1.1)], PINE, q, 8, -math.pi / 2, math.pi / 2)
wide = lambda r: [(r * math.sin(a), r * math.cos(a)) for a in np.linspace(span, -span, 49)]
lobby.poly(lambda a, b, d=0: desk(a, 1.18, b), wide(1.4), WHITE)
lobby.surfaces[-1]['f'] = [f[::-1] for f in lobby.surfaces[-1]['f']]
lobby.lathe([(1.36, 1.1), (1.4, 1.115), (1.41, 1.14), (1.4, 1.18)], WHITE, desk, 60, -span, span)
striker = next(p for p in plan['stops'][0]['pieces'] if p['id'] == 'striker')
sx, _, sz = striker['at']
lobby.box(1.6, .6, .95, PINE, place(sx, .3, sz), 'u')
DISC = (1.5, 2.15, sz - .55)
circle = lambda r, n=72: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]
lobby.poly(place(sx, DISC[1], DISC[2]), circle(DISC[0]), '#ffffff', paint=ORANGE, tag='canvas')
ring = circle(DISC[0]) + circle(DISC[0])[:1]
lobby.grid(lambda u, v: place(sx, DISC[1], DISC[2])(*ring[round(u * 72)], -.08 * (1 - v)), 72, 1, 9, .08, ORANGE, prop=True)
lobby.box(.12, .7, .06, PINE, place(sx, .35, DISC[2] - .04), 'ut', dens=.3)
lobby.tree(-5.0, -9.85, 1.2, 40); lobby.tree(5.3, -10.1, 1.05, 41); lobby.tree(5.1, -1.3, 1.1, 42); lobby.tree(-5.1, -1.3, 1.1, 43)
lamp('AREA', (0, 1.9, -.6), 160, '#fff6ec', 2.6, 3.2, to=(0, 1.6, -8))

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
    pad = max(2, size // 512)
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
    spots = pack(s, SIZE); v, f, uv, mi, sm, cols = [], [], [], [], [], []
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
    for pts, faces, color, smooth in s.props:
        o = len(v); v += [flip(p) for p in pts]; cols += [lin(color)] * len(pts)
        if color not in names: names.append(color)
        for face in faces: f.append(tuple(o + k for k in face)); mi.append(names.index(color)); sm.append(smooth)
    m = bpy.data.meshes.new(s.name + '-props'); m.from_pydata(v, [], f)
    for c in names: m.materials.append(mat(c))
    m.polygons.foreach_set('material_index', mi); m.polygons.foreach_set('use_smooth', sm)
    m.color_attributes.new('light', 'FLOAT_COLOR', 'POINT'); m.color_attributes.active_color_index = 0
    s.propmesh = bpy.data.objects.new(s.name + '-props', m); S.collection.objects.link(s.propmesh); s.pv, s.pf, s.pc = v, f, cols
for s in sets: build(s)

def ground(name, x0, x1, z0, z1, color, image=None):
    m = bpy.data.meshes.new(name); m.from_pydata([(x0, -z0, 0), (x1, -z0, 0), (x1, -z1, 0), (x0, -z1, 0)], [], [(0, 1, 2, 3)])
    u = m.uv_layers.new(name='LM'); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); m.materials.append(mat(color, image))
    o = bpy.data.objects.new(name, m); S.collection.objects.link(o); return o
for i in range(last + 1): floors.append(ground(f'floor-{i}', -W / 2, W / 2, -i * D, -(i + 1) * D, '#c99a68'))
lawn = ground('floor-front', -26, 26, 18, -12, '#7fa860'); floors.append(lawn)

# Cut-outs only cast their shadows here
def cutout(src, x, y, z, w, h, turn=0):
    at = place(x, y, z, turn); m = bpy.data.meshes.new('c')
    m.from_pydata([flip(at(a * w / 2, b * h / 2)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [], [(0, 1, 2, 3)])
    u = m.uv_layers.new(); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); m.materials.append(mat('#888888', os.path.join(PUBLIC, src)))
    S.collection.objects.link(bpy.data.objects.new('c', m))
cutout('museum/guide.webp', -2.6, 1.7, -8.45, .93, 1.16, .55)
cutout('asahi-striker.webp', *striker['at'], *striker['size'])

sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 9; sun.angle = .014; sun.color = lin('#ffecd6')
so = bpy.data.objects.new('sun', sun); so.rotation_euler = SUN; S.collection.objects.link(so)
world = bpy.data.worlds.new('w'); S.world = world; world.use_nodes = True; sky = world.node_tree.nodes['Background']
sky.inputs[0].default_value = (*lin('#cfe4fb'), 1)
# A roof over the walls, so sun and sky only come in through the skylights
blocks = []
for i in range(last + 1):
    for x in (-1, 1): blocks.append(((x * (SLOT + 4.2), TOP + .55, -(i + .5) * D), (8.4, .1, D)))
    for z in (-i * D, -(i + 1) * D): blocks.append(((0, TOP + .55, z), (SLOT * 2 + .2, .1, 2 * T)))
for (x, y, z), (w, h, d) in blocks:
    b = Set('b'); b.box(w, h, d, WHITE, place(x, y, z)); v, f = [], []
    for q in b.surfaces: o = len(v); v += [flip(p) for p in q['p']]; f += [tuple(o + k for k in face) for face in q['f']]
    m = bpy.data.meshes.new('roof'); m.from_pydata(v, [], f); m.materials.append(mat(WHITE)); o = bpy.data.objects.new('roof', m); S.collection.objects.link(o)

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
             pv=np.array(s.pv), ptri=np.array([(f[0], f[k], f[k + 1]) for f in s.pf for k in range(1, len(f) - 1)]), pcol=np.array(s.pc), plight=light)

for n, s in enumerate(sets):
    if ONLY and n not in ONLY: continue
    t = time.time(); inside = n <= last
    sky.inputs[1].default_value = 0 if inside else 1.15
    for o, g in lamps: o.hide_render = not inside
    # Baking inside, the front doors stand open
    front_mesh = sets[-1].mesh
    front_mesh.hide_render = inside; sets[-1].propmesh.hide_render = inside
    for k in range(last + 1): sets[k].mesh.hide_render = sets[k].propmesh.hide_render = abs(k - n) > 1 if inside else k > 0
    s.mesh.hide_render = s.propmesh.hide_render = False
    for f in floors: f.hide_render = (f is lawn) == inside
    light = bake_corners(s.propmesh, s.name); a = time.time()
    write(s, light)
    bake_image(s.mesh, SIZE, SIZE, SPP, s.name); b = time.time()
    fs = SIZE // 2
    bake_image(floors[n], fs, fs, SPP * 2, f'{s.name}-floor')
    print(s.name, 'corners', len(s.pv), round(a - t), 's, light', round(b - a), 's, floor', round(time.time() - b), 's', flush=True)
