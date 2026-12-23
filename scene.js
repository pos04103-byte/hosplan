// 첫 화면: 땅 → 골조 → 부서 → 외장재 → 주변 순서로 조립되는 가상의 병원
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k) };
const back = k => { const c = 1.1, x = k - 1; return 1 + (c + 1) * x * x * x + c * x * x };
let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a) };
const pick = a => a[Math.floor(rnd(0, a.length))];

export function createScene(canvas, { small = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 2, 2600);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.fog = new THREE.Fog('#141a44', 170, 420);

  // 실사 이미지를 마지막 카메라 자리에서 쏘아 조각마다 제자리 그림을 입힌다.
  // 조각이 다 붙고 카메라가 멈추면 3D 화면이 실사 이미지와 같아진다.
  const ph = { t: { value: null }, m: { value: new THREE.Matrix4() }, c: { value: new THREE.Vector3() } };
  const wF = { value: 0 }, wC = { value: 0 }, wL = { value: 0 };
  const photo = (mat, w, inst = true) => {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { phT: ph.t, phM: ph.m, phC: ph.c, phW: w });
      s.vertexShader = (inst ? 'attribute mat4 fin;' : '') + 'uniform mat4 phM;uniform vec3 phC;varying vec4 vPh;varying float vFace,vSet,vFl;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        ${inst ? '' : 'mat4 fin=modelMatrix;'}vec4 fw=fin*vec4(position,1.);vPh=phM*fw;vFace=dot(normalize(mat3(fin)*normal),normalize(phC-fw.xyz));
        vSet=${inst ? 'length(instanceMatrix[3].xyz-fin[3].xyz)' : '0.'};vFl=${inst ? 'length(instanceMatrix[3].xz-fin[3].xz)' : '0.'};`);
      s.fragmentShader = 'uniform sampler2D phT;uniform float phW;varying vec4 vPh;varying float vFace,vSet,vFl;\n' + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
        vec2 pu=vPh.xy/vPh.w*.5+.5;float pin=step(0.,vPh.w)*step(0.,pu.x)*step(pu.x,1.)*step(0.,pu.y)*step(pu.y,1.);
        float pk=phW*pin*smoothstep(-.05,.02,vFace)*mix(1.,.6,smoothstep(0.,16.,vSet));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(phT,pu).rgb,pk);gl_FragColor.a=mix(gl_FragColor.a,1.,pk);
        gl_FragColor.rgb+=vec3(1.,.55,.22)*.6*smoothstep(0.,1.2,vFl)*exp(-vFl*.2);`);
    };
    mat.customProgramCacheKey = () => 'photo' + inst;
    return mat;
  };

  // 하늘
  const C = h => new THREE.Color(h);
  const sky = {
    top: { value: C('#070b24') }, mid: { value: C('#1a2154') }, low: { value: C('#2a3270') }
  };
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1150, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...sky, phT: ph.t, phM: ph.m, phW: wL },
    vertexShader: 'varying vec3 d;varying vec4 q;uniform mat4 phM;void main(){d=normalize(position);q=phM*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;varying vec4 q;uniform sampler2D phT;uniform float phW;uniform vec3 top,mid,low;void main(){float y=clamp(normalize(d).y,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.16,y));c=mix(c,top,smoothstep(.1,.55,y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\nvec2 u=q.xy/q.w*.5+.5;float k=phW*step(0.,q.w)*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(phT,u).rgb,k);}'
  })));

  const sun = new THREE.DirectionalLight('#ffd2ad', 3);
  sun.position.set(-110, 52, 60); sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 80, bottom: -70, near: 10, far: 330 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .25;
  const hemi = new THREE.HemisphereLight('#8ea2ff', '#3a2a40', .9);
  const front = new THREE.PointLight('#ffc98a', 0, 70, 1.4); front.position.set(0, 7, 34);
  scene.add(sun, hemi, front);

  const V = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Matrix4();
  // 같은 재료끼리 묶어 한 번에 그린다
  const box = new THREE.BoxGeometry(1, 1, 1), groups = [];
  const M = o => new THREE.MeshStandardMaterial({ roughness: .75, metalness: 0, envMapIntensity: .16, ...o });
  const group = (geo, mat, items, shadow = true, w = wF) => {
    const g = geo.clone(), fin = new Float32Array(items.length * 16);
    items.forEach((i, n) => X.compose(V.set(...i.p), Q.setFromEuler(E.set(0, i.r || 0, 0)), S.set(...i.s)).toArray(fin, n * 16));
    g.setAttribute('fin', new THREE.InstancedBufferAttribute(fin, 16));
    const m = new THREE.InstancedMesh(g, photo(mat, w), items.length);
    m.castShadow = shadow; m.receiveShadow = shadow; m.frustumCulled = false;
    items.forEach((i, n) => m.setColorAt(n, C(i.c || '#ffffff')));
    scene.add(m); groups.push({ m, items, last: -1 }); return m;
  };
  const place = p => groups.forEach(g => {
    let touched = false;
    g.items.forEach((i, n) => {
      const raw = clamp((p - i.t[0]) / (i.t[1] - i.t[0]));
      if (raw === i.raw) return;
      i.raw = raw; touched = true;
      const k = raw === 1 ? 1 : i.grow ? 1 - (1 - raw) ** 3 : back(raw), u = 1 - k, f = i.f || [0, 0, 0], q = i.q || [0, 0, 0];
      const e = raw === 0 ? 0 : i.pop ? Math.max(0, k) : Math.min(1, raw * 5);
      const sw = u * (i.sw || 0), co = Math.cos(sw), si = Math.sin(sw); // 소용돌이치며 들어온다
      V.set(i.p[0] + (f[0] * co - f[2] * si) * u, i.p[1] + f[1] * u, i.p[2] + (f[0] * si + f[2] * co) * u);
      S.set(i.s[0] * e, i.s[1] * e, i.s[2] * e);
      if (i.grow) { S.set(i.s[0], Math.max(.0001, i.s[1] * k), i.s[2]); V.y = i.p[1] - i.s[1] / 2 + S.y / 2; if (!raw) S.set(0, 0, 0) }
      Q.setFromEuler(E.set(q[0] * u, (i.r || 0) + q[1] * u, q[2] * u));
      g.m.setMatrixAt(n, X.compose(V, Q, S));
    });
    if (touched) g.m.instanceMatrix.needsUpdate = true;
  });

  // ---- 땅과 도로 ----
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1000, 64), photo(M({ color: '#23253f', roughness: .95 }), wL, false));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.4; ground.receiveShadow = true; scene.add(ground);
  const grid = new THREE.GridHelper(330, 50, '#9fb0ff', '#6d7ce0'); grid.position.y = -.3;
  grid.material.transparent = true; scene.add(grid);
  const flat = [], T0 = .76;
  const slab = (x, z, w, d, c, t = T0, y = 0, h = .3) => flat.push({ p: [x, y - .15, z], s: [w, h, d], c, t: [t, t + .1], f: [0, -6, 0] });
  slab(0, 6, 96, 78, '#454766', 0, .06);
  const road = '#2b2d42';
  slab(0, 60, 420, 17, road); slab(66, 0, 15, 420, road); slab(-84, 0, 13, 420, road); slab(0, -56, 420, 13, road);
  for (let x = -200; x < 200; x += 9) if (Math.abs(x - 66) > 13 && Math.abs(x + 84) > 11) slab(x, 60, 4, .35, '#e9e6ee', T0 + .06, .06);
  for (let z = -190; z < 200; z += 9) if (Math.abs(z - 60) > 14) slab(66, z, .35, 4, '#e9e6ee', T0 + .06, .06);
  for (let i = 0; i < 8; i++) { slab(-7 + i * 2, 60, 1, 12, '#efeaf0', T0 + .08, .07); slab(66, 39 + i * 1.5, 10, .75, '#efeaf0', T0 + .08, .07) }
  for (let i = 0; i < 12; i++) slab(-40 + i * 7.2, 45.5, .18, 11, '#8f8894', .2 + i * .01, .13);
  slab(-30, 38, 26, 11, '#3f7a55', T0, .16, .6); slab(31, 38, 24, 11, '#3f7a55', T0, .16, .6);
  group(box, M({ roughness: .9 }), flat, true, wL);

  // ---- 골조 ----
  const PF = 4.8, TF = 4, PH = PF * 3, frame = [], TW = 52, TD = 15, TZ = -9, TN = 8, TX = -3;
  for (let x = -30; x <= 30; x += 10) for (let z = -18; z <= 18; z += 9) for (let f = 0; f < 3; f++)
    frame.push({ p: [x, f * PF + PF / 2, z], s: [.9, PF, .9], t: [.05 + f * .035 + (x + 30) * .0006, .1 + f * .035 + (x + 30) * .0006], grow: 1, c: '#8386a3' });
  for (let f = 0; f <= 3; f++) for (let b = 0; b < 4; b++)
    frame.push({ p: [-24 + b * 16, f * PF, 0], s: [16, .45, 40], t: [.08 + f * .035 + b * .008, .14 + f * .035 + b * .008], f: [(b - 1.5) * 26, 60, 0], q: [0, .8, .3], sw: 1.2, c: '#9a9cb4' });
  for (let f = 0; f < TN; f++) {
    const a = .2 + f * .016, y = PH + f * TF;
    for (let x = -24; x <= 24; x += 8) for (const z of [TZ - 6.6, TZ + 6.6]) frame.push({ p: [TX + x, y + TF / 2, z], s: [.8, TF, .8], t: [a, a + .03], grow: 1, c: '#8386a3' });
    for (let b = 0; b < 4; b++) frame.push({ p: [TX - TW / 2 + 6.5 + b * 13, y + TF, TZ], s: [13, .4, TD], t: [a + .012 + b * .004, a + .055 + b * .004], f: [b % 2 ? 60 : -60, 40, 20], q: [.4, 1.5, .3], sw: 1.6, c: '#9a9cb4' });
  }
  for (const x of [-20, 16]) frame.push({ p: [TX + x, (PH + TN * TF + 4) / 2, TZ], s: [6, PH + TN * TF + 4, 7], t: [.05, .3], grow: 1, c: '#6b6e90' });
  group(box, M({ roughness: .85 }), frame, true, wL);

  // ---- 부서: 색으로 구분한 방들이 층 안으로 들어간다 ----
  const rooms = [], dep = { ward: '#ffb43a', er: '#ff5340', img: '#4b8dff', op: '#1fdcae', lab: '#c46bff' };
  const plan = [['er', 'er', 'img', 'img'], ['op', 'op', 'lab', 'img'], ['lab', 'op', 'op', 'er']];
  plan.forEach((row, f) => row.forEach((d, q) => {
    for (let i = 0; i < 3; i++) for (const z of [-14, -6, 6, 14]) {
      const s = z > 0 ? 1 : -1, a = .32 + f * .035 + q * .012 + i * .006;
      rooms.push({ p: [-24 + q * 16 + (i - 1) * 4.9, f * PF + 2.1, z], s: [4.5, 3.4, 6.6], t: [a, a + .06], f: [0, rnd(0, 16), s * 80], sw: rnd(.6, 1.4), q: [0, rnd(-2, 2), 0], c: dep[d] });
    }
  }));
  for (let f = 0; f < TN; f++) for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
    const a = .4 + f * .012 + i * .003;
    rooms.push({ p: [TX - TW / 2 + 2.6 + i * 4.25, PH + f * TF + 1.75, TZ + s * 4.6], s: [3.8, 2.8, 4.8], t: [a, a + .055], f: [0, rnd(4, 30), s * 80], sw: rnd(.8, 1.8), q: [rnd(-1, 1), rnd(-2, 2), 0], c: dep.ward });
  }
  // 부서 색으로 빛나는 유리 상자: 모서리가 밝고 안에 침대가 비친다
  const rc = document.createElement('canvas'); rc.width = 256; rc.height = 192;
  const ro = rc.getContext('2d'), rg = ro.createLinearGradient(0, 0, 0, 192);
  rg.addColorStop(0, '#ffffff70'); rg.addColorStop(.5, '#ffffff38'); rg.addColorStop(1, '#ffffff88'); ro.fillStyle = rg; ro.fillRect(0, 0, 256, 192);
  ro.fillStyle = '#ffffff66'; for (const x of [34, 150]) { ro.fillRect(x, 126, 72, 16); ro.fillRect(x, 112, 20, 14); ro.fillRect(x + 6, 142, 6, 20); ro.fillRect(x + 60, 142, 6, 20) }
  ro.fillStyle = '#ffffffb0'; ro.fillRect(70, 12, 116, 7);
  for (const [w, c] of [[26, '#ffffff30'], [14, '#ffffff60'], [7, '#ffffff']]) { ro.lineWidth = w; ro.strokeStyle = c; ro.strokeRect(0, 0, 256, 192) }
  const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace; rt.anisotropy = 4;
  group(box, new THREE.MeshBasicMaterial({ map: rt, transparent: true, toneMapped: false }), rooms, false, wL);

  // ---- 외장재: 유리, 층 띠, 세로 루버가 사방에서 날아와 붙는다 ----
  const glass = [], band = [], fin = [], glow = [];
  const skin = (cx, cz, w, d, y0, fh, n, bay, t0, span) => {
    const sides = [[w, 0, 1, 0], [d, 1, 0, Math.PI / 2], [w, 0, -1, Math.PI], [d, -1, 0, -Math.PI / 2]], per = 2 * (w + d);
    let run = 0;
    sides.forEach(([len, nx, nz, r]) => {
      const cnt = Math.round(len / bay), bw = len / cnt, off = (nx ? w : d) / 2;
      for (let f = 0; f < n; f++) for (let i = 0; i < cnt; i++) {
        const u = -len / 2 + (i + .5) * bw, x = cx + nx * off + (nz ? u * nz : 0), z = cz + nz * off - (nx ? u * nx : 0), y = y0 + f * fh;
        const a = t0 + span * (.55 * (run + i * bw) / per + .45 * f / n), fly = () => [nx * rnd(40, 105) + rnd(-30, 30), rnd(-4, 46), nz * rnd(40, 105) + rnd(-30, 30)], q = () => [rnd(-3, 3), rnd(-5, 5), rnd(-3, 3)], sw = rnd(1.2, 2.6);
        const gh = fh - 1.15;
        glass.push({ p: [x + nx * .25, y + 1 + gh / 2, z + nz * .25], s: [bw - .12, gh, .14], r, t: [a, a + .13], f: fly(), q: q(), sw });
        band.push({ p: [x + nx * .45, y + .45, z + nz * .45], s: [bw + .02, 1.15, .75], r, t: [a + .012, a + .14], f: fly(), q: q(), sw, c: '#f6f1ee' });
        fin.push({ p: [x + nx * .75 + (nz ? bw / 2 * nz : 0), y + fh / 2 + .4, z + nz * .75 - (nx ? bw / 2 * nx : 0)], s: [.2, fh, 1.05], r, t: [a + .025, a + .16], f: fly(), q: q(), sw, c: '#d9a878' });
        const lit = rnd() < .72; if (lit) glow.push({ p: [x + nx * .36, y + 1 + gh / 2, z + nz * .36], s: [bw - .3, gh - .15, 1], r, t: [.84 + rnd(0, .1), .95 + rnd(0, .05)], pop: 1, c: pick(['#ffcf8a', '#ffdca8', '#ffb765', '#ffe9c9', '#e9945a']) });
      }
      run += len;
    });
  };
  skin(0, 0, 64, 40, 0, PF, 3, 4, .5, .11);
  skin(TX, TZ, TW, TD, PH, TF, TN, 3.25, .52, .12);
  const extra = [], warm = [];
  // 옥상 난간, 기계실, 옥상 정원, 헬기장
  const E1 = (p, s, t, c, f = [0, 40, 0]) => extra.push({ p, s, t: [t, t + .06], f, c });
  E1([TX, PH + TN * TF + .7, TZ], [TW + 1.6, 1.5, TD + 1.6], .73, '#f6f1ee');
  E1([TX - 14, PH + TN * TF + 3.2, TZ], [16, 4, 10], .75, '#d9a878');
  E1([0, PH + .5, 0], [65.6, 1.2, 41.6], .7, '#f6f1ee');
  E1([4, PH + 1.2, 11], [50, .5, 13], .74, '#4d8f63');
  // 유리 로비와 입구 지붕
  for (let i = 0; i < 9; i++) { const x = -10 + i * 2.5; glass.push({ p: [x, 6, 27], s: [2.35, 11.6, .14], t: [.66 + i * .005, .74 + i * .005], f: [0, 30, 40], q: [1, 0, 0] }); fin.push({ p: [x + 1.25, 6, 27.3], s: [.18, 12, .7], t: [.67 + i * .005, .75 + i * .005], f: [0, 34, 40], c: '#d9a878' }); glow.push({ p: [x, 6, 27.1], s: [2.2, 11.2, 1], t: [.85, .95], pop: 1, c: '#ffd49a' }) }
  for (const s of [-1, 1]) glass.push({ p: [s * 11.2, 6, 23.5], s: [.14, 11.6, 7], t: [.68, .76], f: [s * 40, 20, 0] });
  E1([0, 12.2, 23.6], [24.4, .7, 8.6], .71, '#f6f1ee');
  E1([0, 5.4, 32], [30, .55, 11], .73, '#f6f1ee', [0, 20, 40]);
  for (const x of [-13, 13]) E1([x, 2.6, 36], [.45, 5.2, .45], .72, '#d9a878');
  warm.push({ p: [0, 5.08, 32], s: [28, .08, 9.6], t: [.86, .93], pop: 1, c: '#ffcf8f' });
  // 응급 입구
  E1([36.5, 5, 6], [9, .6, 16], .73, '#e8402e', [40, 10, 0]); for (const z of [-1, 13]) E1([40.3, 2.4, z], [.45, 4.8, .45], .72, '#f6f1ee');
  warm.push({ p: [36.5, 4.66, 6], s: [8, .06, 15], t: [.86, .93], pop: 1, c: '#ff8f78' });
  group(box, M({ roughness: .6 }), band); group(box, M({ roughness: .38, metalness: .55, envMapIntensity: 1 }), fin); group(box, M({ roughness: .7 }), extra);
  group(box, new THREE.MeshStandardMaterial({ color: '#8fb2e8', roughness: .06, metalness: .85, transparent: true, opacity: .62, envMapIntensity: 1.5 }), glass, false);
  const glowMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: .93, side: THREE.DoubleSide });
  group(new THREE.PlaneGeometry(1, 1), glowMat, glow, false); group(box, new THREE.MeshBasicMaterial(), warm, false, wL);
  const px = TX + 15, py = PH + TN * TF, discs = [{ p: [px, py + 2.6, TZ], s: [8.4, .7, 8.4], t: [.75, .82], f: [0, 50, 0], c: '#565a78' }];
  group(new THREE.CylinderGeometry(1, 1, 1, 48), M({}), discs);
  const pad = [[-1.9, 0, .8, 5.4], [1.9, 0, .8, 5.4], [0, 0, 3.2, .8]].map(a => ({ p: [px + a[0], py + 3, TZ + a[1]], s: [a[2], .1, a[3]], t: [.8, .86], pop: 1, c: '#fff4e6' }));
  group(box, new THREE.MeshBasicMaterial(), pad, false);
  group(new THREE.TorusGeometry(1, .03, 8, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial(), [{ p: [px, py + 3, TZ], s: [7.2, 3, 7.2], t: [.8, .88], pop: 1, c: '#ffb765' }], false);

  // ---- 주변: 나무, 도시, 자동차 ----
  const trunk = [], crown = [];
  const tree = (x, z, y = 0, k = rnd(.8, 1.35), t = rnd(.8, .9)) => {
    trunk.push({ p: [x, y + 1.6 * k, z], s: [.35 * k, 3.2 * k, .35 * k], t: [t, t + .05], grow: 1, c: '#6b4a3c' });
    for (let i = 0; i < 3; i++) crown.push({ p: [x + rnd(-.9, .9) * k, y + (3.7 + i * 1.05) * k, z + rnd(-.9, .9) * k], s: Array(3).fill((2.15 - i * .45) * k), r: rnd(0, 6), t: [t + .02, t + .09], pop: 1, c: pick(['#3f7a4c', '#2f6644', '#578a4a', '#c06a35', '#cf8f35']) });
  };
  for (let x = -41; x <= 44; x += 7) if (Math.abs(x) > 15) { tree(x, 41); tree(x + 3, 35.5) }
  for (let x = -200; x < 200; x += 11) { if (Math.abs(x - 66) > 14 && Math.abs(x + 84) > 12) { tree(x, 74); if (Math.abs(x) > 52) tree(x, 47) } }
  for (let z = -45; z < 40; z += 9) { tree(-46 + rnd(-1, 1), z); tree(-72, z); tree(80, z) }
  for (let x = -18; x < 28; x += 6) tree(x, 11 + rnd(-4, 4), PH + 1.3, rnd(.5, .75), .82);
  group(new THREE.CylinderGeometry(.6, 1, 1, 6), M({}), trunk, true, wC);
  group(new THREE.IcosahedronGeometry(1, 1), M({ flatShading: true, roughness: .9 }), crown, true, wC);

  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256;
  const cx = cv.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) if (rnd() < .5) { cx.fillStyle = pick(['#ffc77d', '#ffdba6', '#d98a50', '#8fa6ff']); cx.fillRect(x * 16 + 4, y * 16 + 4, 8, 8) }
  const win = new THREE.CanvasTexture(cv); win.colorSpace = THREE.SRGBColorSpace;
  const city = [];
  const block = (x, z, w, d, h) => { const t = .8 + clamp(Math.hypot(x, z) / 330) * .1 + rnd(0, .02); city.push({ p: [x, h / 2 - .2, z], s: [w, h, d], t: [t, t + .08], grow: 1, c: pick(['#4a4a72', '#575279', '#3f416a', '#645a80']) }) };
  for (let gx = -230; gx <= 230; gx += 27) for (let gz = -240; gz <= 40; gz += 27) {
    if (gx > -96 && gx < 82 && gz > -66 && gz < 52) continue;
    if (Math.abs(gx - 66) < 18 || Math.abs(gx + 84) < 16) continue;
    if (gx > 78 && gz > -40) continue; // 카메라 앞은 비운다
    block(gx + rnd(-3, 3), gz + rnd(-3, 3), rnd(13, 20), rnd(13, 20), rnd(8, 24) + (gz < -100 ? rnd(0, 34) : 0));
  }
  const cityMat = M({ emissive: '#ffffff', emissiveMap: win, emissiveIntensity: 0, roughness: .85 });
  group(box, cityMat, city, true, wC);

  const cars = [], carBody = new THREE.InstancedMesh(box, M({ roughness: .3, metalness: .3 }), 44), lamp = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial(), 44);
  for (let i = 0; i < 22; i++) cars.push({ along: i % 3 === 0 ? 'z' : 'x', dir: i % 2 ? 1 : -1, at: rnd(-200, 200), v: rnd(7, 13), c: pick(['#f4f1ee', '#c9cbd8', '#31344e', '#e8402e', '#f7b719']) });
  cars.forEach((c, i) => { carBody.setColorAt(i * 2, C(c.c)); carBody.setColorAt(i * 2 + 1, C('#1c2036')); lamp.setColorAt(i * 2, C('#fff1cf')); lamp.setColorAt(i * 2 + 1, C('#ff3b2a')) });
  carBody.frustumCulled = lamp.frustumCulled = false; carBody.castShadow = true; scene.add(carBody, lamp);
  const drive = (time, k) => {
    cars.forEach((c, i) => {
      const u = ((c.at + c.dir * c.v * time + 210) % 420 + 420) % 420 - 210, side = 4 * (c.along === 'x' ? c.dir : -c.dir);
      const pos = c.along === 'x' ? [u, 60 + side] : [66 + side, u], r = c.along === 'x' ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
      Q.setFromEuler(E.set(0, r, 0));
      const put = (m, n, y, s, o) => { V.set(pos[0] + Math.cos(r) * o, y, pos[1] - Math.sin(r) * o); S.set(...s).multiplyScalar(k); m.setMatrixAt(n, X.compose(V, Q, S)) };
      put(carBody, i * 2, .95, [4.4, .95, 1.85], 0); put(carBody, i * 2 + 1, 1.7, [2.3, .75, 1.6], -.2);
      put(lamp, i * 2, .95, [.1, .3, 1.5], 2.22); put(lamp, i * 2 + 1, .95, [.1, .3, 1.5], -2.22);
    });
    carBody.instanceMatrix.needsUpdate = lamp.instanceMatrix.needsUpdate = true;
  };

  // 떠다니는 먼지 빛
  const N = small ? 120 : 260, pts = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pts[i * 3] = rnd(-110, 110); pts[i * 3 + 1] = rnd(2, 75); pts[i * 3 + 2] = rnd(-50, 90) }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pts, 3)), new THREE.PointsMaterial({ color: '#ffd9a6', size: .55, transparent: true, opacity: .55, depthWrite: false }));
  scene.add(dust);

  // 소용돌이 불티
  const SN = small ? 700 : 1500, sd = new Float32Array(SN * 3).map(() => rnd());
  const sparkU = { p: { value: 0 }, time: { value: 0 }, px: { value: 1 } };
  const sparks = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sd, 3)), new THREE.ShaderMaterial({
    uniforms: sparkU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float p,time,px;varying float a;varying vec3 c;void main(){float l=fract(position.x+time*(.05+position.z*.06)),h=l*l*62.,r=mix(82.,24.,sqrt(l))+position.y*20.,g=position.y*6.283+time*(.35+position.z*.5)+l*5.;vec4 m=modelViewMatrix*vec4(cos(g)*r,h,sin(g)*r-4.,1.);a=smoothstep(0.,.12,l)*(1.-smoothstep(.7,1.,l))*smoothstep(.02,.12,p)*(1.-smoothstep(.8,.96,p))*(.5+.5*sin(time*6.+position.z*40.));c=mix(vec3(1.,.55,.2),vec3(.5,.72,1.),step(.62,position.z)*(1.-smoothstep(.3,.7,p)));gl_PointSize=px*(.5+position.y*position.y*2.)*520./-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,a*smoothstep(.5,0.,d));}'
  }));
  sparks.frustumCulled = false; scene.add(sparks);

  // 빛으로 그은 도면: 건물 윤곽이 먼저 그려지고 골조가 그 자리를 채운다
  const lines = [], rect = (cx, cz, w, d, y) => { const a = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => [cx + k[0] * w / 2, y, cz + k[1] * d / 2]); a.forEach((k, i) => lines.push(...k, ...a[(i + 1) % 4])) };
  const posts = (cx, cz, w, d, y0, y1, n, m) => { for (let i = 0; i <= n; i++) for (const s of [-1, 1]) lines.push(cx - w / 2 + w * i / n, y0, cz + s * d / 2, cx - w / 2 + w * i / n, y1, cz + s * d / 2); for (let i = 1; i < m; i++) for (const s of [-1, 1]) lines.push(cx + s * w / 2, y0, cz - d / 2 + d * i / m, cx + s * w / 2, y1, cz - d / 2 + d * i / m) };
  for (let f = 0; f <= 3; f++) rect(0, 0, 64, 40, f * PF + .1); posts(0, 0, 64, 40, 0, PH, 16, 10);
  for (let f = 0; f <= TN; f++) rect(TX, TZ, TW, TD, PH + f * TF); posts(TX, TZ, TW, TD, PH, PH + TN * TF, 16, 4);
  const holoU = { h: { value: 0 }, o: { value: 0 } };
  const holo = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), new THREE.ShaderMaterial({
    uniforms: holoU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float y;uniform float h,o;void main(){float e=h-y;if(e<0.)discard;gl_FragColor=vec4(mix(vec3(.35,.6,1.),vec3(1.,.95,.85),exp(-e*.35)),o*(.42+exp(-e*.35)));}'
  }));
  holo.frustumCulled = false; scene.add(holo);

  // 단계가 바뀔 때 땅으로 번지는 빛의 고리
  const wave = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 128).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffb46a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  wave.position.y = .5; scene.add(wave);

  // ---- 화면 ----
  let W = 1, H = 1, tall = false;
  const view = { land: { ref: 1.5, fov: 29, r: 176, y: 34, aim: [2, 19, 4] }, port: { ref: 2 / 3, fov: 40, r: 246, y: 52, aim: [3, 21, 4] } };
  const END = .62, last = new THREE.PerspectiveCamera(), tex = {};
  const usePhoto = v => {
    last.fov = v.fov; last.aspect = v.ref; last.near = 2; last.far = 2600; last.updateProjectionMatrix();
    last.position.set(Math.sin(END) * v.r, v.y, Math.cos(END) * v.r); last.lookAt(...v.aim); last.updateMatrixWorld();
    ph.m.value.multiplyMatrices(last.projectionMatrix, last.matrixWorldInverse); ph.c.value.copy(last.position);
    const url = `images/hero_${tall ? 'port' : 'land'}.webp`;
    tex[url] ||= new THREE.TextureLoader().load(url, t => { t.ready = true });
    tex[url].anisotropy = 4; ph.t.value = tex[url];
  };
  const resize = () => {
    const b = canvas.parentNode.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); tall = W / H < .85;
    renderer.setSize(W, H, false);
    const v = tall ? view.port : view.land, a = W / H; camera.aspect = a;
    // 실사 이미지의 object-fit:cover와 같은 구도를 유지한다
    camera.fov = a <= v.ref ? v.fov : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(v.fov / 2)) * v.ref / a));
    camera.updateProjectionMatrix(); usePhoto(v);
  };
  const night = { top: C('#070b24'), mid: C('#1a2154'), low: C('#2a3270'), fog: C('#2a3270') }, dusk = { top: C('#1b2a78'), mid: C('#7a3f9e'), low: C('#ff7a3c'), fog: C('#ff7a3c') };
  const render = (p, time = 0, sway = 0) => {
    place(p);
    const d = smooth(.45, 1, p), v = tall ? view.port : view.land;
    for (const k of ['top', 'mid', 'low']) sky[k].value.copy(night[k]).lerp(dusk[k], d);
    scene.fog.color.copy(night.fog).lerp(dusk.fog, d);
    scene.fog.near = mix(150, 230, d); scene.fog.far = mix(330, 620, d);
    sun.intensity = mix(1.7, 2.1, d); sun.color.set('#c9d2ff').lerp(C('#ff9558'), d); hemi.intensity = mix(.75, .42, d);
    grid.material.opacity = .55 * (1 - smooth(.7, .86, p)); grid.visible = p < .87;
    front.intensity = 420 * smooth(.86, .97, p); cityMat.emissiveIntensity = 1.5 * smooth(.86, 1, p);
    const on = ph.t.value?.ready ? 1 : 0;
    wF.value = on * smooth(.5, .6, p); wC.value = on * smooth(.79, .88, p); wL.value = on * smooth(.86, .97, p);
    sparkU.p.value = p; sparkU.time.value = time; sparkU.px.value = H * renderer.getPixelRatio() / 800; sparks.visible = p < .97;
    holoU.h.value = 50 * smooth(0, .13, p); holoU.o.value = 1 - smooth(.3, .5, p); holo.visible = p < .5;
    const s0 = [.05, .31, .54, .79].filter(k => k <= p).pop(), wq = s0 === undefined ? 1 : (p - s0) / .1; wave.visible = wq < 1; if (wave.visible) { wave.scale.setScalar(20 + 190 * (1 - (1 - wq) ** 2)); wave.material.opacity = .8 * (1 - wq) ** 1.5 }
    dust.material.opacity = .55 * (1 - smooth(.85, .97, p));
    glowMat.opacity = .93;
    renderer.toneMappingExposure = mix(1.05, 1.0, d);
    drive(time, smooth(.86, .92, p) * (1 - smooth(.95, .99, p))); dust.rotation.y = time * .01;
    const e = smooth(-.08, .9, p), ang = mix(-1.15, END, e) + sway * .05, r = v.r * mix(.8, 1, e);
    camera.position.set(Math.sin(ang) * r, mix(66, v.y, e), Math.cos(ang) * r);
    camera.lookAt(v.aim[0], mix(12, v.aim[1], smooth(0, .4, p)), v.aim[2]);
    renderer.render(scene, camera);
  };
  resize();
  return { render, resize, renderer, isTall: () => tall };
}
