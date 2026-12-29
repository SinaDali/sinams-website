// Real volumetric clouds, ray-marched once at start-up into a few textures.
// After that every cloud is only a sprite, so they cost next to nothing per frame.
import * as THREE from 'three'

const frag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float seed;

  float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p){ return noise(p) * .52 + noise(p * 2.03 + 7.1) * .26 + noise(p * 4.1 + 3.7) * .13 + noise(p * 8.3) * .07; }

  float puff(vec3 p, float k){
    vec3 r = fract(sin(vec3(k, k + 3.1, k + 7.7) * (12.9898 + seed)) * 43758.5453);
    vec3 c = vec3((k - 2.5) * .42 + (r.x - .5) * .2, -.3 + r.y * .3 * (1. - abs(k - 2.5) * .25), (r.z - .5) * .5);
    return length((p - c) * vec3(1., 1.12, 1.)) - (.34 + r.y * .2 - abs(k - 2.5) * .05);
  }
  float density(vec3 p){
    float d = 9.;
    for (float k = 0.; k < 6.; k++) { float q = puff(p, k); float h = clamp(.5 + .5 * (d - q) / .22, 0., 1.); d = mix(d, q, h) - .22 * h * (1. - h); }
    d = max(d, -p.y - .62 - .1 * noise(p * 3. + seed));
    return clamp((fbm(p * 3.1 + seed * 5.) * .62 - .24 - d) * 3.6, 0., 1.);
  }

  void main(){
    vec3 p = vec3((vUv.x - .5) * 3.4, (vUv.y - .5) * 2.1, 1.1);
    vec3 sun = normalize(vec3(.5, .75, .5));
    float T = 1.; vec3 col = vec3(0.);
    for (int i = 0; i < 44; i++) {
      float d = density(p);
      if (d > .01) {
        float s = density(p + sun * .1) + density(p + sun * .24) * 1.4 + density(p + sun * .46) * 1.8;
        float light = exp(-s * .95);
        float up = smoothstep(-.7, .6, p.y);
        vec3 shade = mix(vec3(.56, .63, .9), vec3(.8, .87, 1.), up);
        float a = 1. - exp(-d * .42);
        col += T * a * mix(shade, vec3(1.06, 1.02, .98), light);
        T *= 1. - a;
      }
      if (T < .02) break;
      p.z -= .05;
    }
    float a = 1. - T;
    vec2 e = smoothstep(0., .08, vUv) * smoothstep(0., .08, 1. - vUv);
    gl_FragColor = vec4(a > .003 ? col / a : vec3(.9, .94, 1.), a * e.x * e.y);
  }`

export function bakeClouds(renderer: THREE.WebGLRenderer, count: number, size: number) {
  const scene = new THREE.Scene()
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const geo = new THREE.PlaneGeometry(2, 2)
  const mat = new THREE.ShaderMaterial({
    uniforms: { seed: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: frag,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  })
  scene.add(new THREE.Mesh(geo, mat))
  const targets = Array.from({ length: count }, (_, k) => {
    const rt = new THREE.WebGLRenderTarget(size, Math.round(size * 0.62), {
      type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
    })
    mat.uniforms.seed.value = 1.3 + k * 2.17
    renderer.setRenderTarget(rt)
    renderer.render(scene, cam)
    return rt
  })
  renderer.setRenderTarget(null)
  geo.dispose()
  mat.dispose()
  return targets
}
