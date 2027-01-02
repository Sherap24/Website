"""Cleans the grain out of baked light, by filming each picture flat on through Cycles' own denoiser."""
import bpy, glob, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edges import skirt

raw = sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.samples = 1; S.cycles.use_denoising = True; S.cycles.denoising_input_passes = 'RGB'
S.cycles.pixel_filter_type = 'BOX'; S.cycles.filter_width = .01
S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '32'
m = bpy.data.materials.new('m'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
i = t.nodes.new('ShaderNodeTexImage'); i.interpolation = 'Closest'; e = t.nodes.new('ShaderNodeEmission'); o = t.nodes.new('ShaderNodeOutputMaterial')
t.links.new(i.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
q = bpy.data.meshes.new('q'); q.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)])
u = q.uv_layers.new(); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); q.materials.append(m); S.collection.objects.link(bpy.data.objects.new('q', q))
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1; k = bpy.data.objects.new('c', c); k.location = (0, 0, 1); S.collection.objects.link(k); S.camera = k
for f in sorted(glob.glob(f'{raw}/*.npy')):
    clean = f[:-4] + '.clean.npz'
    if os.path.exists(clean) and os.path.getmtime(clean) > os.path.getmtime(f): continue
    a = np.load(f).astype(np.float32); h, w, _ = a.shape
    if '-floor' not in f: a = skirt(a, np.load(f[:-4].split('~')[0] + '.npz'))
    im = bpy.data.images.new('i', w, h, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.dstack([a, np.ones((h, w, 1), np.float32)]).ravel()); im.update(); i.image = im
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.filepath = f'/tmp/museum-denoise-{os.getpid()}.exr'
    bpy.ops.render.render(write_still=True)
    r = bpy.data.images.load(S.render.filepath); r.colorspace_settings.name = 'Non-Color'; b = np.empty(w * h * 4, np.float32); r.pixels.foreach_get(b); b = b.reshape(h, w, 4)[:, :, :3]
    np.savez(clean, a=b.astype(np.float16)); print(os.path.basename(f), float(a.mean()), float(b.mean()), flush=True)
    bpy.data.images.remove(r); bpy.data.images.remove(im)
