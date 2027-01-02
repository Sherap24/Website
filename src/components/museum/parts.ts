import * as THREE from 'three';
import { persist, sourceFor } from './pictures';

/**
 * The building comes from Blender with its light already worked out, which is what lets a phone draw it.
 * scripts/museum/ makes these files. Each .bin is gzip around a small JSON header and plain arrays.
 */
const HOME = '/museum/rooms/';
type Slice = [at: number, count: number];
type Group = { position: Slice; color: Slice; index: Slice; uv?: Slice; /** In the dark room: how much of each of its four lights */ glow?: Slice };
type Header = { z: number; step: number; groups: Record<string, Group> };
export type Part = { z: number; step: number; groups: Record<string, THREE.BufferGeometry> };

const images = new THREE.ImageBitmapLoader();
images.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });

/** Decoded away from the main thread */
export const bitmap = (src: string) => persist(() => images.loadAsync(src));
/** The museum's own copy of a picture */
export const hung = (src: string) => persist((n) => images.loadAsync(sourceFor(src, n)));

/** Phones get the rooms' light at half size, a quarter of the memory. On a small screen it looks the same. */
const halved = new THREE.ImageBitmapLoader();
halved.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', resizeWidth: 1024, resizeHeight: 1024, resizeQuality: 'high' });

export async function light(name: string, small = false) {
  const t = new THREE.Texture(await persist(() => (small ? halved : images).loadAsync(`${HOME}${name}.webp`)));
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Paint is stored as the eye sees it and drawn as light, so nothing dark turns to bands */
const linear = Uint16Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return Math.round((c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * 65535);
});

export const part = (name: string) => persist(() => fetchPart(name));
async function fetchPart(name: string): Promise<Part> {
  const res = await fetch(`${HOME}${name}.bin`);
  if (!res.ok || !res.body) throw new Error(`${name}: ${res.status}`);
  const data = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const size = new DataView(data).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size))) as Header;
  const from = 4 + size;
  const groups: Part['groups'] = {};
  for (const [key, g] of Object.entries(head.groups)) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Int16Array(data, from + g.position[0], g.position[1]), 3));
    const paint = new Uint8Array(data, from + g.color[0], g.color[1]);
    geo.setAttribute('color', new THREE.BufferAttribute(Uint16Array.from(paint, (c) => linear[c]), 3, true));
    if (g.glow) geo.setAttribute('glow', new THREE.BufferAttribute(Uint16Array.from(new Uint8Array(data, from + g.glow[0], g.glow[1]), (c) => linear[c]), 4, true));
    if (g.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(data, from + g.uv[0], g.uv[1]), 2, true));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(data, from + g.index[0], g.index[1]), 1));
    groups[key] = geo;
  }
  return { z: head.z, step: head.step, groups };
}
