import * as THREE from 'three';
import type { Kit } from './kit';
import { CURTAIN } from './plan';

/**
 * The red curtain in front of Two degrees. Two halves of velvet hang in folds from a brass rail. They part when
 * someone walks up, and close again behind them.
 */
const FOLDS = 9;
/** How wide each half is once it is drawn aside */
const DRAWN = 0.3;

const VELVET = {
  vertexShader: /* glsl */ `
    uniform float open;
    uniform float breeze;
    uniform float half_;
    uniform float tall;
    uniform float side;
    uniform float fixed_;
    varying vec3 n;
    varying float drop;
    varying float fold;
    varying float along;
    void main() {
      float s = uv.x;            // from the wall to the middle
      float v = uv.y;            // from the floor up
      // The hem follows the rail a moment later
      float lag = clamp(open * 1.3 - 0.3 * (1.0 - v) * (1.0 - open), 0.0, 1.0);
      float o = lag * lag * (3.0 - 2.0 * lag) * (1.0 - fixed_);
      float w = mix(half_, ${DRAWN}, o);
      // Held back by a cord at the height of a hand
      float tie = o * exp(-pow((v - 0.36) * 5.0, 2.0)) * 0.42;
      float turns = ${FOLDS}.0 * 6.2831853;
      float deep = mix(0.042, 0.075, o) * mix(0.55, 1.0, 1.0 - v * 0.6);
      float wave = sin(s * turns + 0.5 * sin(v * 3.0 + side));
      float air = 0.014 * (1.0 - v) * sin(breeze * 1.3 + s * 5.0 + side * 2.0) * (1.0 - fixed_);
      float x = s * w * (1.0 - tie);
      float z = deep * wave + air;
      float dz = deep * turns * cos(s * turns + 0.5 * sin(v * 3.0 + side)) / max(0.05, w * (1.0 - tie));
      n = normalize(vec3(-dz * side, 0.12, 1.0));
      fold = wave;
      drop = v;
      along = s;
      vec3 p = vec3(side * (half_ - x), v * tall, z);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 cloth;
    uniform float sun;
    uniform float fixed_;
    varying vec3 n;
    varying float drop;
    varying float fold;
    varying float along;
    void main() {
      vec3 d = normalize(n);
      float lit = 0.5 + 0.5 * dot(d, normalize(vec3(-0.45, 0.35, 0.82)));
      // Velvet is brightest where you look along it
      float sheen = pow(1.0 - abs(d.z), 2.0);
      float shade = mix(0.34, 1.0, smoothstep(-1.0, 0.7, fold)) * mix(0.72, 1.0, smoothstep(0.0, 0.5, drop));
      vec3 color = cloth * (0.25 + 0.95 * lit * lit) * shade + vec3(0.62, 0.1, 0.13) * sheen * 0.3 * shade;
      if (fixed_ > 0.5) {
        // The valance: cut in scallops, with a gold fringe
        float cut = 0.16 + 0.26 * pow(abs(sin(along * 3.1415927 * 3.0)), 0.7);
        float under = (1.0 - drop) - (1.0 - cut) ;
        if (drop < 0.42 - cut) discard;
        if (drop < 0.42 - cut + 0.11) color = vec3(0.72, 0.42, 0.1) * (0.55 + 0.6 * lit) * (0.8 + 0.2 * sin(along * 700.0));
      } else {
        color *= 1.0 - 0.45 * smoothstep(0.86, 0.93, drop);
        if (drop < 0.016) color = vec3(0.6, 0.35, 0.09) * (0.5 + 0.6 * lit);
      }
      if (!gl_FrontFacing) color *= 0.35;
      gl_FragColor = vec4(color * sun, 1.0);
      #include <colorspace_fragment>
    }`,
};

export function createCurtain(kit: Kit, into: THREE.Object3D, breeze: { value: number }, sun: { value: number }) {
  const { keep, mesh, flat } = kit;
  const open = { value: 0 };
  const g = new THREE.Group();
  g.position.set(...CURTAIN.at);
  into.add(g);
  const velvet = (side: number, tall: number, still: boolean) =>
    keep(
      new THREE.ShaderMaterial({
        ...VELVET,
        side: THREE.DoubleSide,
        uniforms: { open, breeze, sun, half_: { value: CURTAIN.width / 2 + (still ? 0.06 : 0) }, tall: { value: tall }, side: { value: side }, fixed_: { value: still ? 1 : 0 }, cloth: { value: new THREE.Color('#b3142f') } },
      }),
    );
  const hang = (side: number, tall: number, still: boolean, y: number, z: number) => {
    const o = mesh(g, new THREE.PlaneGeometry(1, 1, FOLDS * 10, still ? 1 : 24), velvet(side, tall, still), 0, y, z);
    o.frustumCulled = false;
    o.raycast = () => {};
  };
  for (const side of [-1, 1]) {
    hang(side, CURTAIN.height - 0.05, false, 0.02, 0);
    hang(side, 0.46, true, CURTAIN.height - 0.44, 0.1);
  }
  const brass = flat('#c9923a');
  const rod = mesh(g, new THREE.CylinderGeometry(0.028, 0.028, CURTAIN.width + 0.3, 12), brass, 0, CURTAIN.height + 0.03, 0.05);
  rod.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.06, 16, 12), flat('#e2b052'), s * (CURTAIN.width / 2 + 0.17), CURTAIN.height + 0.03, 0.05);

  return {
    open,
    /** Moves it towards open or shut. True while it is moving. */
    tick: (dt: number, want: boolean) => {
      const to = want ? 1 : 0;
      if (open.value === to) return false;
      const step = dt / (want ? 1.7 : 1.4);
      open.value = want ? Math.min(1, open.value + step) : Math.max(0, open.value - step);
      return true;
    },
  };
}
