// 첫 화면: 땅 → 골조 → 부서 → 외장재 → 주변 순서로 조립되는 가상의 병원
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k) };
let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a) };
const pick = a => a[Math.floor(rnd(0, a.length))];

export function createScene(canvas, { small = false, look = 'a' } = {}) {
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
  const wT = { value: 0 }, wF = { value: 0 }, wS = { value: 0 }, wK = { value: 0 }, wL = { value: 0 }, wG = { value: 0 };
  // 조경은 건물에서 바깥으로 퍼진다. front는 그 물결이 닿은 거리, green은 나무가 자란 정도
  const front = { value: 0 }, green = { value: new THREE.Vector2() }, mask = { value: null };
  // 불 켜기: 외벽은 불 꺼진 채 조립되고, 마지막에 아래층부터 창문마다 불이 들어온다
  const now = { value: 0 }, dawn = y => .893 + .042 * clamp(y / 47);
  // 점등 순서: 도시까지 어두워짐(dim) → 병원에 아래층부터 불(scan) → 옥상에서 빛줄기 → 빛이 바닥을 타고 도시로 번짐(spread)
  const dim = { value: 0 }, spread = { value: 0 }, scan = { value: new THREE.Vector2() }, crest = { value: 0 }, skyDim = { value: 0 };
  const reach = p => { const x = Math.max(0, (p - .79) / .12); return 22 + 95 * x ** 1.25 + 900 * x ** 6 };
  const when = d => { let a = .79, b = .92; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; reach(m) < d ? a = m : b = m } return a };
  const photo = (mat, w, inst = true) => {
    const wave = w === wG, town = w === wS, pane = mat.userData.pane;
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { phT: ph.t, phM: ph.m, phC: ph.c, phW: w, phR: front, phG: green, phK: mask, phP: now, phD: dim, phL: spread, phS: scan, phE: crest, phN: skyDim });
      s.vertexShader = (inst ? 'attribute mat4 fin;attribute float lit;' : '') + 'uniform mat4 phM;uniform vec3 phC;varying vec4 vPh,vUp;varying vec2 vGr;varying vec3 vW;varying float vFace,vSet,vFl,vLit;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        ${inst ? '' : 'mat4 fin=modelMatrix;'}vec4 fw=fin*vec4(position,1.);vPh=phM*fw;vUp=phM*vec4(fw.x,fw.y+(fin[3].y<4.8?9.6:fin[3].y>14.4?8.:4.8),fw.z,1.);vGr=fw.xz;vW=fw.xyz;vLit=${inst ? 'lit' : '.9'};vFace=dot(normalize(mat3(fin)*normal),normalize(phC-fw.xyz));
        vSet=${inst ? 'length(instanceMatrix[3].xyz-fin[3].xyz)' : '0.'};vFl=${inst ? 'length(instanceMatrix[3].xz-fin[3].xz)' : '0.'};`);
      s.fragmentShader = 'uniform sampler2D phT,phK;uniform float phW,phR,phP,phD,phL,phE,phN;uniform vec2 phG,phS;varying vec4 vPh,vUp;varying vec2 vGr;varying vec3 vW;varying float vFace,vSet,vFl,vLit;\n' + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
        vec2 pu=vPh.xy/vPh.w*.5+.5;float pin=step(0.,vPh.w)*step(0.,pu.x)*step(pu.x,1.)*step(0.,pu.y)*step(pu.y,1.);
        float pk=phW*pin*smoothstep(-.05,.02,vFace)*mix(1.,.6,smoothstep(0.,16.,vSet));
        ${wave ? 'pk*=smoothstep(0.,34.,phR-length(vGr));' : ''}
        vec3 pc=texture2D(phT,pu).rgb;${w === wF ? 'vec2 pv=vUp.xy/vUp.w*.5+.5;pc=mix(pc,texture2D(phT,pv).rgb,dot(texture2D(phK,pu).rg,1.-phG)*(1.-step(14.9,vW.y)*step(vW.y,16.1)*step(3.6,vW.z)));' : ''}
        ${w === wF && !pane ? `if(vW.y>14.9&&vW.y<15.66&&vW.x>-22.&&vW.x<30.&&vW.z>3.6&&vW.z<18.4){vec3 roof=vec3(.70,.62,.68);pc=mix(roof,pc,1.-smoothstep(.10,.22,distance(pc,roof)));}` : ''}
        ${w === wF ? '' : `float gd=length(vGr)+vW.y*.5,rip=max(smoothstep(0.,16.,phL-gd),smoothstep(230.,420.,gd)*(1.-phN));`}
        ${w === wF || wave ? `float on=smoothstep(vLit,vLit+${pane ? '.007' : '.03'},phP),lu=dot(pc,vec3(.3,.55,.15));
        ${pane ? 'vec3 off=mix(vec3(.13,.12,.21),vec3(.25,.16,.27),clamp(vW.y/50.,0.,1.))+vec3(.27,.22,.30)*lu*lu;pc=mix(off,pc*(1.+.55*exp(-max(0.,phP-vLit)*110.))+vec3(1.,.74,.42)*.75*exp(-max(0.,phP-vLit)*85.),on);'
          : wave ? 'on=max(on*(1.-smoothstep(26.,60.,length(vGr))),rip);pc=mix(pc,mix(mix(vec3(lu),pc,.4)*vec3(.40,.42,.68),pc,on),phD);'
          : 'pc=mix(mix(vec3(lu),pc,.6)*vec3(.74,.73,.93),pc,on);'}` : `float lu=dot(pc,vec3(.3,.55,.15));pc=mix(pc,mix(${town ? 'vec3(.022,.022,.07)+lu/(1.+4.*lu)*vec3(.62,.58,.88)' : 'mix(vec3(lu),pc,.6)*vec3(.42,.42,.62)'},pc,rip),phD);`}
        gl_FragColor.rgb=mix(gl_FragColor.rgb,pc,pk);gl_FragColor.a=mix(gl_FragColor.a,1.,pk);
        gl_FragColor.rgb+=vec3(1.,.62,.32)*.28*smoothstep(0.,1.2,vFl)*exp(-vFl*.2);
        ${w === wF ? 'gl_FragColor.rgb+=vec3(1.,.70,.38)*phS.y*exp(-abs(vW.y-phS.x)*.55);' : 'gl_FragColor.rgb+=(gl_FragColor.rgb*vec3(1.5,1.15,.7)+vec3(.13,.07,.02))*phE*exp(-abs(phL-gd-14.)*.055);'}`);
    };
    mat.customProgramCacheKey = () => 'photo' + inst + (wave ? 'w' : town ? 'c' : pane ? 'g' : w === wF ? 'f' : '');
    return mat;
  };

  // 하늘
  const C = h => new THREE.Color(h);
  const sky = {
    top: { value: C('#070b24') }, mid: { value: C('#1a2154') }, low: { value: C('#2a3270') }
  };
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1150, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...sky, phT: ph.t, phM: ph.m, phW: wK, phN: skyDim },
    vertexShader: 'varying vec3 d;varying vec4 q;uniform mat4 phM;void main(){d=normalize(position);q=phM*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;varying vec4 q;uniform sampler2D phT;uniform float phW,phN;uniform vec3 top,mid,low;void main(){float y=clamp(normalize(d).y,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.16,y));c=mix(c,top,smoothstep(.1,.55,y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\nvec2 u=q.xy/q.w*.5+.5;float k=phW*step(0.,q.w)*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(phT,u).rgb,k);gl_FragColor.rgb*=mix(vec3(1.),vec3(.50,.50,.68),phN);}'
  })));

  const sun = new THREE.DirectionalLight('#ffd2ad', 3);
  sun.position.set(-110, 52, 60); sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 80, bottom: -70, near: 10, far: 330 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .25;
  const hemi = new THREE.HemisphereLight('#8ea2ff', '#3a2a40', .9);
  const lobby = new THREE.PointLight('#ffc98a', 0, 70, 1.4); lobby.position.set(0, 7, 34);
  scene.add(sun, hemi, lobby);

  const V = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Matrix4();
  // 같은 재료끼리 묶어 한 번에 그린다
  const box = new THREE.BoxGeometry(1, 1, 1), groups = [];
  const M = o => new THREE.MeshStandardMaterial({ roughness: .75, metalness: 0, envMapIntensity: .16, ...o });
  const group = (geo, mat, items, shadow = true, w = wF) => {
    const g = geo.clone(), fin = new Float32Array(items.length * 16);
    items.forEach((i, n) => X.compose(V.set(...i.p), Q.setFromEuler(E.set(0, i.r || 0, 0)), S.set(...i.s)).toArray(fin, n * 16));
    g.setAttribute('fin', new THREE.InstancedBufferAttribute(fin, 16));
    g.setAttribute('lit', new THREE.InstancedBufferAttribute(Float32Array.from(items, i => i.lit ?? dawn(i.p[1])), 1));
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
      const k = 1 - (1 - raw) ** 3, u = 1 - k, f = i.f || [0, 0, 0];
      const e = raw === 0 ? 0 : i.pop ? k : Math.min(1, raw * 7);
      V.set(i.p[0] + f[0] * u, i.p[1] + f[1] * u, i.p[2] + f[2] * u);
      S.set(i.s[0] * e, i.s[1] * e, i.s[2] * e);
      if (i.grow) { S.set(i.s[0], Math.max(.0001, i.s[1] * k), i.s[2]); V.y = i.p[1] - i.s[1] / 2 + S.y / 2; if (!raw) S.set(0, 0, 0) }
      if (i.roll) { S.x = i.s[0] * k; V.x = i.p[0] - i.s[0] / 2 + S.x / 2 } // 두루마리처럼 왼쪽부터 깔린다
      if (i.root) V.set(mix(i.root[0], i.p[0], k), mix(i.root[1], i.p[1], k), mix(i.root[2], i.p[2], k));
      Q.setFromEuler(E.set(0, i.r || 0, 0));
      g.m.setMatrixAt(n, X.compose(V, Q, S));
    });
    if (touched) g.m.instanceMatrix.needsUpdate = true;
  });

  // 조립 방식. a: 조각을 하나씩 곧게 끼운다. b: 층을 통째로 쌓고 외벽도 층 단위로 맞물린다
  const setLook = v => {
    look = v; const one = v === 'a';
    groups.forEach(g => g.items.forEach(i => {
      const set = (t, d, f) => { i.t = [t, t + d]; i.f = f };
      if (i.k === 'slab') i.fl < 4 ? set(.08 + i.fl * .035 + (one ? i.b * .008 : 0), .05, [0, one ? 16 : 34, 0]) : set(.212 + (i.fl - 4) * .016 + (one ? i.b * .004 : 0), .042, [0, one ? 14 : 40, 0]);
      if (i.k === 'room') set(.32 + i.fl * .014 + (one ? i.i * .0045 : 0), .05, [0, 0, i.side * (one ? 17 : 30)]);
      if (i.k === 'skin') set(.5 + i.fl * .018 + (one ? i.at * .03 : 0) + i.z, one ? .045 : .06, [i.nx * (one ? 11 : 26), 0, i.nz * (one ? 11 : 26)]);
      i.raw = undefined;
    }));
  };

  // ---- 땅과 도로 ----
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1000, 64), photo(M({ color: '#23253f', roughness: .95 }), wG, false));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.4; ground.receiveShadow = true; scene.add(ground);
  const grid = new THREE.GridHelper(330, 50, '#9fb0ff', '#6d7ce0'); grid.position.y = -.3;
  grid.material.transparent = true; scene.add(grid);
  const flat = [], T0 = .76;
  const slab = (x, z, w, d, c, t = T0, y = 0, h = .3) => flat.push({ p: [x, y - .15, z], s: [w, h, d], c, t: [t, t + .1], f: [0, -2, 0] });
  slab(0, 6, 96, 78, '#34365a', 0, .06);
  const road = '#2b2d42';
  slab(0, 60, 420, 17, road); slab(66, 0, 15, 420, road); slab(-84, 0, 13, 420, road); slab(0, -56, 420, 13, road);
  for (let x = -200; x < 200; x += 9) if (Math.abs(x - 66) > 13 && Math.abs(x + 84) > 11) slab(x, 60, 4, .35, '#e9e6ee', T0 + .06, .06);
  for (let z = -190; z < 200; z += 9) if (Math.abs(z - 60) > 14) slab(66, z, .35, 4, '#e9e6ee', T0 + .06, .06);
  for (let i = 0; i < 8; i++) { slab(-7 + i * 2, 60, 1, 12, '#efeaf0', T0 + .08, .07); slab(66, 39 + i * 1.5, 10, .75, '#efeaf0', T0 + .08, .07) }
  for (let i = 0; i < 12; i++) slab(-40 + i * 7.2, 45.5, .18, 11, '#8f8894', .2 + i * .01, .13);
  slab(-30, 38, 26, 11, '#1d3a2a', T0, .16, .6); slab(31, 38, 24, 11, '#1d3a2a', T0, .16, .6);
  group(box, M({ roughness: .9 }), flat, true, wG);

  // ---- 골조 ----
  const PF = 4.8, TF = 4, PH = PF * 3, frame = [], TW = 52, TD = 15, TZ = -9, TN = 8, TX = -3;
  for (let x = -30; x <= 30; x += 10) for (let z = -18; z <= 18; z += 9) for (let f = 0; f < 3; f++)
    frame.push({ p: [x, f * PF + PF / 2, z], s: [.9, PF, .9], t: [.05 + f * .035 + (x + 30) * .0006, .1 + f * .035 + (x + 30) * .0006], grow: 1, c: '#8386a3' });
  for (let f = 0; f <= 3; f++) for (let b = 0; b < 4; b++)
    frame.push({ p: [-24 + b * 16, f * PF, 0], s: [16, .45, 40], t: [.08 + f * .035 + b * .008, .14 + f * .035 + b * .008], k: 'slab', fl: f, b, c: '#9a9cb4' });
  for (let f = 0; f < TN; f++) {
    const a = .2 + f * .016, y = PH + f * TF;
    for (let x = -24; x <= 24; x += 8) for (const z of [TZ - 6.6, TZ + 6.6]) frame.push({ p: [TX + x, y + TF / 2, z], s: [.8, TF, .8], t: [a, a + .03], grow: 1, c: '#8386a3' });
    for (let b = 0; b < 4; b++) frame.push({ p: [TX - TW / 2 + 6.5 + b * 13, y + TF, TZ], s: [13, .4, TD], t: [a + .012 + b * .004, a + .055 + b * .004], k: 'slab', fl: f + 4, b, c: '#9a9cb4' });
  }
  for (const x of [-20, 16]) frame.push({ p: [TX + x, (PH + TN * TF + 4) / 2, TZ], s: [6, PH + TN * TF + 4, 7], t: [.05, .3], grow: 1, c: '#6b6e90' });
  group(box, M({ roughness: .85 }), frame, true, wL);

  // ---- 부서: 색으로 구분한 방들이 층 안으로 들어간다 ----
  const rooms = [], dep = { ward: '#ffb43a', er: '#ff5340', img: '#4b8dff', op: '#1fdcae', lab: '#c46bff', icu: '#ff7ab6' };
  // 1층부터. 응급부는 응급 입구 지붕이 있는 1층 오른쪽, 영상의학과는 그 옆과 위, 3층은 수술부와 중환자부를 붙인다
  const plan = [['img', 'img', 'er', 'er'], ['lab', 'lab', 'img', 'img'], ['op', 'op', 'icu', 'icu']];
  plan.forEach((row, f) => row.forEach((d, q) => {
    for (let i = 0; i < 3; i++) for (const z of [-14, -6, 6, 14]) {
      const s = z > 0 ? 1 : -1, a = .32 + f * .035 + q * .012 + i * .006;
      rooms.push({ p: [-24 + q * 16 + (i - 1) * 4.9, f * PF + 2.1, z], s: [4.5, 3.4, 6.6], t: [a, a + .06], k: 'room', fl: f, i: q * 3 + i, side: s, c: dep[d] });
    }
  }));
  for (let f = 0; f < TN; f++) for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
    const a = .4 + f * .012 + i * .003;
    rooms.push({ p: [TX - TW / 2 + 2.6 + i * 4.25, PH + f * TF + 1.75, TZ + s * 4.6], s: [3.8, 2.8, 4.8], t: [a, a + .055], k: 'room', fl: f + 3, i, side: s, c: dep.ward });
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
  const glass = [], band = [], fin = [];
  const skin = (cx, cz, w, d, y0, fh, n, bay, t0, span) => {
    const sides = [[w, 0, 1, 0], [d, 1, 0, Math.PI / 2], [w, 0, -1, Math.PI], [d, -1, 0, -Math.PI / 2]], per = 2 * (w + d);
    let run = 0;
    sides.forEach(([len, nx, nz, r]) => {
      const cnt = Math.round(len / bay), bw = len / cnt, off = (nx ? w : d) / 2;
      for (let f = 0; f < n; f++) for (let i = 0; i < cnt; i++) {
        const u = -len / 2 + (i + .5) * bw, x = cx + nx * off + (nz ? u * nz : 0), z = cz + nz * off - (nx ? u * nx : 0), y = y0 + f * fh;
        const a = t0, mv = { k: 'skin', nx, nz, fl: f + (n > 3 ? 3 : 0), at: (run + i * bw) / per };
        const gh = fh - 1.15;
        glass.push({ p: [x + nx * .25, y + 1 + gh / 2, z + nz * .25], s: [bw - .12, gh, .14], r, t: [a, 1], ...mv, z: 0, lit: dawn(y) + rnd(0, .014) });
        band.push({ p: [x + nx * .45, y + .45, z + nz * .45], s: [bw + .02, 1.15, .75], r, t: [a, 1], ...mv, z: .006, c: '#f6f1ee' });
        fin.push({ p: [x + nx * .75 + (nz ? bw / 2 * nz : 0), y + fh / 2 + .4, z + nz * .75 - (nx ? bw / 2 * nx : 0)], s: [.2, fh, 1.05], r, t: [a, 1], ...mv, z: .012, c: '#d9a878' });
      }
      run += len;
    });
  };
  skin(0, 0, 64, 40, 0, PF, 3, 4, .5, .11);
  skin(TX, TZ, TW, TD, PH, TF, TN, 3.25, .52, .12);
  const extra = [];
  // 옥상 난간, 기계실, 옥상 정원, 헬기장
  const E1 = (p, s, t, c, f = [0, 40, 0]) => extra.push({ p, s, t: [t, t + .05], f: f[2] || f[0] ? [Math.sign(f[0]) * 16, 0, Math.sign(f[2]) * 16] : [0, 14, 0], c });
  E1([TX, PH + TN * TF + .7, TZ], [TW + 1.6, 1.5, TD + 1.6], .73, '#f6f1ee');
  E1([TX - 14, PH + TN * TF + 3.2, TZ], [16, 4, 10], .75, '#d9a878');
  E1([0, PH + .5, 0], [65.6, 1.2, 41.6], .7, '#f6f1ee');
  extra.push({ p: [4, PH + 1.2, 11], s: [50, .5, 13], t: [.75, .82], roll: 1, c: '#4d8f63' });
  // 유리 로비와 입구 지붕
  for (let i = 0; i < 9; i++) { const x = -10 + i * 2.5; glass.push({ p: [x, 6, 27], s: [2.35, 11.6, .14], t: [.66 + i * .005, .74 + i * .005], f: [0, 0, 16], lit: .884 + Math.abs(i - 4) * .0015 }); fin.push({ p: [x + 1.25, 6, 27.3], s: [.18, 12, .7], t: [.67 + i * .005, .75 + i * .005], f: [0, 0, 18], c: '#d9a878' }) }
  for (const s of [-1, 1]) glass.push({ p: [s * 11.2, 6, 23.5], s: [.14, 11.6, 7], t: [.68, .76], f: [s * 14, 0, 0], lit: .891 });
  E1([0, 12.2, 23.6], [24.4, .7, 8.6], .71, '#f6f1ee');
  E1([0, 5.4, 32], [30, .55, 11], .73, '#f6f1ee', [0, 20, 40]);
  for (const x of [-13, 13]) E1([x, 2.6, 36], [.45, 5.2, .45], .72, '#d9a878');
  // 응급 입구
  E1([36.5, 5, 6], [9, .6, 16], .73, '#e8402e', [40, 10, 0]); for (const z of [-1, 13]) E1([40.3, 2.4, z], [.45, 4.8, .45], .72, '#f6f1ee');
  group(box, M({ roughness: .6 }), band); group(box, M({ roughness: .38, metalness: .55, envMapIntensity: 1 }), fin); group(box, M({ roughness: .7 }), extra);
  group(box, new THREE.MeshStandardMaterial({ userData: { pane: 1 }, color: '#8fb2e8', roughness: .06, metalness: .85, transparent: true, opacity: .62, envMapIntensity: 1.5 }), glass, false);
  const px = TX + 15, py = PH + TN * TF, discs = [{ p: [px, py + 2.6, TZ], s: [8.4, .7, 8.4], t: [.75, .82], f: [0, 14, 0], c: '#565a78' }];
  group(new THREE.CylinderGeometry(1, 1, 1, 48), M({}), discs);
  const pad = [[-1.9, 0, .8, 5.4], [1.9, 0, .8, 5.4], [0, 0, 3.2, .8]].map(a => ({ p: [px + a[0], py + 3, TZ + a[1]], s: [a[2], .1, a[3]], t: [.79, .82], pop: 1, c: '#fff4e6' }));
  group(box, new THREE.MeshBasicMaterial(), pad, false);
  group(new THREE.TorusGeometry(1, .03, 8, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial(), [{ p: [px, py + 3, TZ], s: [7.2, 3, 7.2], t: [.79, .83], pop: 1, c: '#ffb765' }], false);

  // ---- 주변: 나무, 도시 ----
  // 실사 이미지를 만들 때와 같은 난수로 심어야 나무와 도시가 사진과 겹친다. 이 아래 rnd 호출 순서를 바꾸지 않는다
  seed = 1318091672;
  const trunk = [], crown = [];
  const tree = (x, z, y = 0, k = rnd(.8, 1.35), t = when(Math.hypot(x, z)) + rnd(0, .008)) => {
    // 나무 한 그루는 줄기와 잎이 한 몸으로 밑동에서 자란다
    const T = [t, t + .045], root = [x, y, z];
    trunk.push({ p: [x, y + 1.6 * k, z], s: [.35 * k, 3.2 * k, .35 * k], t: T, pop: 1, root, c: '#6b4a3c' });
    for (let i = 0; i < 3; i++) crown.push({ p: [x + rnd(-.9, .9) * k, y + (3.7 + i * 1.05) * k, z + rnd(-.9, .9) * k], s: Array(3).fill((2.15 - i * .45) * k), r: rnd(0, 6), t: T, pop: 1, root, c: pick(['#3f7a4c', '#2f6644', '#578a4a', '#c06a35', '#cf8f35']) });
  };
  for (let x = -41; x <= 44; x += 7) if (Math.abs(x) > 15) { tree(x, 41); tree(x + 3, 35.5) }
  for (let x = -200; x < 200; x += 11) { if (Math.abs(x - 66) > 14 && Math.abs(x + 84) > 12) { tree(x, 74); if (Math.abs(x) > 52) tree(x, 47) } }
  for (let z = -45; z < 40; z += 9) { tree(-46 + rnd(-1, 1), z); tree(-72, z); tree(80, z) }
  for (let x = -18; x < 28; x += 6) tree(x, 11 + rnd(-4, 4), PH + 1.3, rnd(.5, .75), .768 + (x + 18) * .0009);
  group(new THREE.CylinderGeometry(.6, 1, 1, 6), M({}), trunk, true, wL);
  const leaf = group(new THREE.IcosahedronGeometry(1, 2), M({ roughness: .9 }), crown, true, wT);

  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256;
  const cx = cv.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) if (rnd() < .5) { cx.fillStyle = pick(['#ffc77d', '#ffdba6', '#d98a50', '#8fa6ff']); cx.fillRect(x * 16 + 4, y * 16 + 4, 8, 8) }
  const win = new THREE.CanvasTexture(cv); win.colorSpace = THREE.SRGBColorSpace;
  const city = [];
  const block = (x, z, w, d, h) => { const t = when(Math.hypot(x, z)) + rnd(0, .012); city.push({ p: [x, h / 2 - .2, z], s: [w, h, d], t: [t, t + .04], grow: 1, c: pick(['#15172f', '#1b1a36', '#12142b', '#211c38']) }) };
  for (let gx = -230; gx <= 230; gx += 27) for (let gz = -240; gz <= 40; gz += 27) {
    if (gx > -96 && gx < 82 && gz > -66 && gz < 52) continue;
    if (Math.abs(gx - 66) < 18 || Math.abs(gx + 84) < 16) continue;
    if (gx > 78 && gz > -40) continue; // 카메라 앞은 비운다
    block(gx + rnd(-3, 3), gz + rnd(-3, 3), rnd(13, 20), rnd(13, 20), rnd(8, 24) + (gz < -100 ? rnd(0, 34) : 0));
  }
  const cityMat = M({ emissive: '#ffffff', emissiveMap: win, emissiveIntensity: 0, roughness: .85 });
  group(box, cityMat, city, false, wS);

  // 떠다니는 먼지 빛
  const N = small ? 120 : 260, pts = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pts[i * 3] = rnd(-110, 110); pts[i * 3 + 1] = rnd(2, 75); pts[i * 3 + 2] = rnd(-50, 90) }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pts, 3)), new THREE.PointsMaterial({ color: '#ffd9a6', size: .55, transparent: true, opacity: .55, depthWrite: false }));
  scene.add(dust);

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

  // ---- 점등 연출: 끝나면 모두 사라져 실사 이미지와 같아진다 ----
  const fx = new THREE.Group(), fxU = { p: now, px: { value: 1 }, o: { value: 1 }, fan: { value: 0 }, beam: { value: 0 }, L: spread, road: { value: 0 }, wide: { value: 1 } };
  const add = (o, attrs, vertexShader, fragmentShader) => {
    const g = o.geometry; for (const k in attrs) g.setAttribute(k, new THREE.Float32BufferAttribute(attrs[k][1], attrs[k][0]));
    o.material = new THREE.ShaderMaterial({ uniforms: fxU, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    o.frustumCulled = false; fx.add(o);
  };
  // 창마다 불이 켜지는 순간 번지는 빛
  const gp = [], gl = []; glass.forEach(i => { const r = i.r || 0; gp.push(i.p[0] + Math.sin(r) * 2, i.p[1], i.p[2] + Math.cos(r) * 2); gl.push(i.lit) });
  add(new THREE.Points(new THREE.BufferGeometry()), { position: [3, gp], lit: [1, gl] },
    'attribute float lit;uniform float p,px,o;varying float a;void main(){float t=p-lit;a=step(0.,t)*o*(.07+.75*exp(-t*75.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=a>0.?px*(7.+9.*exp(-t*75.))/gl_Position.w:0.;if(a<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
    'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.,g=max(0.,1.-d);gl_FragColor=vec4(mix(vec3(1.,.55,.2),vec3(1.,.9,.7),g*g),a*g*g);}');
  // 금빛 입자: 불이 옥상에 닿을 때 솟아오른다. 난수는 따로 써서 나무와 도시 자리를 바꾸지 않는다
  const hs = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }, sp = [], sv = [];
  for (let i = 0; i < (small ? 260 : 520); i++) { const a = hs(i) * 6.283, r = 5 + 22 * hs(i + .3); sp.push(TX + (hs(i + .1) - .5) * TW, PH + TN * TF + 1.5, TZ + (hs(i + .2) - .5) * TD); sv.push(Math.cos(a) * r, 10 + 34 * hs(i + .4), Math.sin(a) * r, hs(i + .5)) }
  add(new THREE.Points(new THREE.BufferGeometry()), { position: [3, sp], v: [4, sv] },
    'attribute vec4 v;uniform float p,px,o;varying float a;void main(){float t=(p-.932-v.w*.012)/.05;float k=1.-exp(-2.6*max(t,0.));vec3 q=position+v.xyz*k;q.y-=9.*t*t;a=step(0.,t)*o*clamp(1.35-t,0.,1.)*(.55+.45*sin(t*26.+v.w*40.));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);gl_PointSize=max(2.,px*(.28+.5*v.w)/gl_Position.w);if(t<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
    'varying float a;void main(){float g=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(mix(vec3(1.,.5,.12),vec3(1.,.84,.5),g),a*min(1.,g*1.8));}');
  // 옥상에서 부채꼴로 펼쳐지는 빛줄기
  const bp = [], ba = [], bi = [], NB = 9;
  for (let i = 0; i < NB; i++) { const k = i / (NB - 1) * 2 - 1; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { bp.push(TX + k * TW * .46, PH + TN * TF + 1.6, TZ); ba.push(x, y, k, hs(i + 9)) } const n = i * 4; bi.push(n, n + 1, n + 2, n, n + 2, n + 3) }
  const bg = new THREE.BufferGeometry(); bg.setIndex(bi);
  add(new THREE.Mesh(bg), { position: [3, bp], b: [4, ba] },
    'attribute vec4 b;uniform float fan,wide;varying vec2 q;varying float k;void main(){float a=b.z*(.12+wide*fan)+sin(fan*5.+b.w*6.)*.07;vec3 D=normalize(vec3(sin(a),cos(a),-.12+.24*b.w)),s=normalize(cross(D,cameraPosition-position));q=b.xy;k=.7+.3*b.w;gl_Position=projectionMatrix*viewMatrix*vec4(position+D*b.y*105.*min(1.,fan*3.)+s*b.x*(.7+b.y*6.5),1.);}',
    'uniform float beam;varying vec2 q;varying float k;void main(){float e=1.-q.x*q.x;gl_FragColor=vec4(mix(vec3(1.,.86,.62),vec3(1.,.62,.55),q.y),beam*k*e*e*pow(1.-q.y,1.6));}');
  // 도로를 달리는 차의 불빛 궤적
  const rp = [], ra = [], ri = [];
  [[0, 56, 1, 0, 1], [0, 57.8, 1, .4, 1], [0, 62.4, -1, .2, 0], [0, 64.2, -1, .7, 0], [62.6, 0, 1, .1, 1], [69.4, 0, -1, .6, 0]].forEach(([x, z, d, o, c], i) => {
    const cross = i > 3, n = i * 4;
    for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { rp.push(cross ? x + w * .5 : u * 200, .35, cross ? u * 200 : z + w * .5); ra.push(u * d * 200, w, o, c) }
    ri.push(n, n + 1, n + 2, n, n + 2, n + 3);
  });
  const rgeo = new THREE.BufferGeometry(); rgeo.setIndex(ri);
  add(new THREE.Mesh(rgeo), { position: [3, rp], b: [4, ra] },
    'attribute vec4 b;varying vec4 q;varying float r;void main(){q=b;r=length(position.xz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    'uniform float p,L,road;varying vec4 q;varying float r;void main(){float s=fract(q.x/95.+q.z-(p-.93)*32.);float h=pow(s,7.)*smoothstep(1.,.985,s);gl_FragColor=vec4(q.w>.5?vec3(1.,.86,.6):vec3(1.,.2,.12),road*h*(1.-q.y*q.y)*smoothstep(0.,20.,L-r));}');
  scene.add(fx);

  // ---- 화면 ----
  let W = 1, H = 1, tall = false;
  // sy: 실사 이미지의 바탕이 된 화면이 세로로 늘어나 있던 만큼. 이 값이 맞아야 3D와 실사가 겹친다
  const view = { land: { sy: 1.0813, ref: 2458 / 1024, fov: 29, r: 176, y: 34, aim: [2, 19, 4] }, port: { sy: 1.0385, ref: 2 / 3, fov: 40, r: 246, y: 52, aim: [3, 21, 4] } };
  const END = .62, last = new THREE.PerspectiveCamera(), tex = {};
  const stretch = (c, v) => { c.updateProjectionMatrix(); c.projectionMatrix.elements[5] *= v.sy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert() };
  const usePhoto = v => {
    last.fov = v.fov; last.aspect = v.ref; last.near = 2; last.far = 2600; stretch(last, v);
    last.position.set(Math.sin(END) * v.r, v.y, Math.cos(END) * v.r); last.lookAt(...v.aim); last.updateMatrixWorld();
    ph.m.value.multiplyMatrices(last.projectionMatrix, last.matrixWorldInverse); ph.c.value.copy(last.position);
    const url = `images/hero_${tall ? 'port' : 'wide'}.webp`;
    tex[url] ||= loadPhoto(url);
    ph.t.value = tex[url]; mask.value = shade[tall ? 1 : 0] ||= treeMask();
  };
  // 그림을 화면 밖에서 미리 풀어 그래픽카드에 올려 둔다. 재생 중에 멈칫하지 않는다
  const loadPhoto = url => {
    const t = new THREE.Texture(), img = new Image(); t.anisotropy = 4; img.src = url;
    t.wait = img.decode().then(() => { t.image = img; t.needsUpdate = true; renderer.initTexture(t); t.ready = true }).catch(() => {});
    return t;
  };
  // 실사 이미지에서 나무가 가리는 자리. 나무가 자라기 전에는 그 벽에 위층 그림을 빌려 입힌다
  const shade = [], treeMask = () => {
    const rt = new THREE.WebGLRenderTarget(tall ? 512 : 820, tall ? 768 : 342), s2 = new THREE.Scene(), old = renderer.getRenderTarget();
    const m = new THREE.InstancedMesh(leaf.geometry, new THREE.MeshBasicMaterial({ toneMapped: false }), crown.length);
    crown.forEach((i, n) => m.setMatrixAt(n, X.compose(V.set(...i.p), Q.identity(), S.set(...i.s).multiplyScalar(i.p[2] < 22 && i.p[1] < PH ? 0 : i.p[1] > PH ? 1.5 : 1.3))));
    crown.forEach((i, n) => m.setColorAt(n, C(i.p[1] > PH ? '#00ff00' : '#ff0000')));
    m.frustumCulled = false; s2.add(m); s2.background = C('#000000');
    renderer.setRenderTarget(rt); renderer.render(s2, last); renderer.setRenderTarget(old); m.dispose(); return rt.texture;
  };
  const resize = () => {
    const b = canvas.parentNode.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); tall = W / H < .85;
    renderer.setSize(W, H, false);
    const v = tall ? view.port : view.land, a = W / H; camera.aspect = a;
    // 실사 이미지의 object-fit:cover와 같은 구도를 유지한다
    camera.fov = a <= v.ref ? v.fov : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(v.fov / 2)) * v.ref / a));
    stretch(camera, v); usePhoto(v);
  };
  const night = { top: C('#070b24'), mid: C('#1a2154'), low: C('#2a3270'), fog: C('#2a3270') }, dusk = { top: C('#241a5e'), mid: C('#6d2f86'), low: C('#f0703c'), fog: C('#f0703c') }, cool = C('#c9d2ff'), heat = C('#ff9558');
  const render = (p, sway = 0) => {
    place(p); now.value = p;
    const d = smooth(.45, 1, p), v = tall ? view.port : view.land;
    for (const k of ['top', 'mid', 'low']) sky[k].value.copy(night[k]).lerp(dusk[k], d);
    scene.fog.color.copy(night.fog).lerp(dusk.fog, d);
    scene.fog.near = mix(150, 230, d); scene.fog.far = mix(330, 620, d);
    sun.intensity = mix(1.7, 2.1, d); sun.color.copy(cool).lerp(heat, d); hemi.intensity = mix(.75, .42, d);
    grid.material.opacity = .55 * (1 - smooth(.68, .8, p)); grid.visible = p < .81;
    const on = ph.t.value?.ready ? 1 : 0, end = 1 - smooth(.975, 1, p);
    lobby.intensity = 420 * smooth(.884, .91, p); cityMat.emissiveIntensity = on ? 0 : 1.5 * smooth(.94, .98, p);
    dim.value = smooth(.825, .88, p); skyDim.value = dim.value * (1 - smooth(.935, .98, p)); scene.fog.color.multiplyScalar(1 - .74 * skyDim.value);
    const go = clamp((p - .937) / .043); spread.value = go <= 0 ? -60 : 560 * go ** 1.7; crest.value = Math.sin(Math.PI * go) ** .6 * .8;
    scan.value.set((p - .893) / .042 * 47, .85 * smooth(.888, .897, p) * (1 - smooth(.936, .946, p)));
    fxU.o.value = end; fxU.px.value = H * renderer.getPixelRatio() * camera.projectionMatrix.elements[5] / 2;
    fxU.fan.value = smooth(.928, .985, p); fxU.beam.value = .62 * smooth(.928, .94, p) * (1 - smooth(.962, .996, p)); fxU.road.value = end; fxU.wide.value = tall ? .95 : 1.3;
    fx.visible = p > .88 && p < 1;
    wF.value = on * smooth(.5, .6, p); wT.value = on; wS.value = on * smooth(.85, .9, p); wK.value = on * smooth(.895, .935, p); wL.value = on * smooth(.78, .82, p);
    wG.value = on; front.value = p < .79 ? 0 : reach(p); green.value.set(smooth(.825, .875, p), smooth(.81, .845, p));
    holoU.h.value = 50 * smooth(0, .13, p); holoU.o.value = 1 - smooth(.3, .5, p); holo.visible = p < .5;
    dust.material.opacity = .55 * (1 - smooth(.85, .92, p));
    renderer.toneMappingExposure = mix(1.05, 1.0, d);
    const e = smooth(-.08, .88, p), ang = mix(.2, END, e) + sway * .05, r = v.r * mix(.8, 1, e);
    camera.position.set(Math.sin(ang) * r, mix(66, v.y, e), Math.cos(ang) * r);
    camera.lookAt(v.aim[0], mix(12, v.aim[1], smooth(0, .4, p)), v.aim[2]);
    renderer.render(scene, camera);
  };
  setLook(look); resize();
  const at = (x, y, z) => { V.set(x, y, z).project(camera); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H] };
  return { setLook, render, resize, renderer, at, ready: () => Promise.all([ph.t.value.wait, renderer.compileAsync(scene, camera)]) };
}
