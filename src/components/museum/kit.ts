import * as THREE from 'three';

export const INK = { pine: '#0f4a38', pink: '#f4b6cd', rose: '#f3bccf', paper: '#fff7f4', orange: '#ff6a3d', gold: '#e0a93e' };

export type Kit = ReturnType<typeof createKit>;

/** The few things everything in the museum is made with, and one list of what to throw away at the end. */
export function createKit({ sans, serif }: { sans: string; serif: string }) {
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);

  const draw = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) => {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    paint(el.getContext('2d')!);
    const t = keep(new THREE.CanvasTexture(el));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const flat = (color: string, map?: THREE.Texture, extra: THREE.MeshBasicMaterialParameters = {}) =>
    keep(new THREE.MeshBasicMaterial({ color, map: map ?? null, ...extra }));
  const mesh = (into: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, turn = 0) => {
    const o = new THREE.Mesh(keep(g), m);
    o.position.set(x, y, z);
    o.rotation.y = turn;
    into.add(o);
    return o;
  };
  const plane = (w: number, h: number) => new THREE.PlaneGeometry(w, h);
  /** Laid over a blank canvas that Blender lit, so a picture takes the light and shade of its spot on the wall */
  const over = (map: THREE.Texture) =>
    flat('#fff', map, { blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  /** Something to click that nobody sees */
  const ghost = () => flat('#fff', undefined, { visible: false, side: THREE.DoubleSide });

  /** The wide face the room names use */
  const wide = (c: CanvasRenderingContext2D, px: number, weight = 800) => {
    c.font = `${weight} ${px}px ${sans}`;
    if ('fontStretch' in c) c.fontStretch = 'expanded';
    if ('letterSpacing' in c) c.letterSpacing = `${-0.03 * px}px`;
  };
  const plain = (c: CanvasRenderingContext2D, px: number, weight = 700) => {
    c.font = `${weight} ${px}px ${sans}`;
    if ('fontStretch' in c) c.fontStretch = 'normal';
    if ('letterSpacing' in c) c.letterSpacing = '0px';
  };
  const wrap = (c: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, line: number) => {
    let row = '';
    for (const word of text.split(' ')) {
      if (row && c.measureText(`${row} ${word}`).width > max) {
        c.fillText(row, x, y);
        y += line;
        row = word;
      } else row = row ? `${row} ${word}` : word;
    }
    c.fillText(row, x, y);
    return y + line;
  };

  return { trash, keep, draw, flat, mesh, plane, over, ghost, wide, plain, wrap, sans, serif };
}
