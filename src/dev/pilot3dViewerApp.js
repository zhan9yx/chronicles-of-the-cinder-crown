import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crownMark } from '../ui/design/CrownMark.js';

const $ = selector => document.querySelector(selector);
const stage = $('#stage'), message = $('#message');
const query = new URLSearchParams(location.search);
const icons = {
  人物: 'M9 15 7 11l2-6 7-3 6 3 3 6-3 6-1-6-6-3-4 5 1 5 4 3 4-3 1-4M12 19l-1 3-7 3-2 5h28l-2-5-7-3-1-3m-9 3 5 6 5-6',
  生物: 'M3 26 8 13l7-7-2 6 12-9-3 9 7-2-5 8 3 10-9-6-4-2-6 7zM11 17l5-2-3 4zM7 23l1-1',
  房子: 'M2 15 16 3l14 12M6 13v16h20V13M12 29v-9a4 4 0 0 1 8 0v9M22 8V4h4v8M4 15h24',
  服装: 'M12 4h8l2 5 6 4-3 4 5 11-9 2-5-17-5 17-9-2 5-11-3-4 6-4zM7 17l9-4 9 4M10 9l6 4 6-4',
};
$('#crest').innerHTML = crownMark();

async function start() {
  const response = await fetch('./pilot-3d/manifest.json');
  if (!response.ok) throw Error('无法读取馆藏清单');
  const { assets } = await response.json();
  const find = id => assets.find(item => item.id === id);
  let selected = find(query.get('model')) || assets[0];
  if (!selected) throw Error('清单中没有模型');
  let mode = ['wire', 'dusk'].includes(query.get('mode')) ? query.get('mode') : 'pbr';
  let wear = query.get('tryon') === '1' && !!find(selected.pair);
  let spin = query.get('spin') === '1', scale = false;
  let version = 0, frame = 0, last = 0, stopped = false;
  const loader = new GLTFLoader();
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(31, 1, .015, 200);
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) throw Error('此设备未启用 WebGL2，无法显示三维展品');
  canvas.setAttribute('aria-label', '模型转台，拖动旋转，滚轮缩放');
  stage.prepend(canvas);
  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const room = new RoomEnvironment(), pmrem = new T.PMREMGenerator(renderer);
  const studio = pmrem.fromScene(room, .04);
  scene.environment = studio.texture;
  room.dispose();
  pmrem.dispose();
  const controls = new OrbitControls(camera, canvas);
  controls.autoRotateSpeed = 1.4;
  controls.minPolarAngle = .05;
  const key = new T.DirectionalLight(), rim = new T.DirectionalLight();
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -.00025;
  const exhibit = new T.Group();
  const base = new T.Mesh(new T.CylinderGeometry(1, .99, .038, 128),
    new T.MeshStandardMaterial({ color: 0x28454a, roughness: .79 }));
  base.receiveShadow = true;
  const rings = new T.Group();
  for (const r of [.934, .952]) {
    const ring = new T.Mesh(new T.RingGeometry(r, r + .004, 128), new T.MeshBasicMaterial({ color: 0xc59759 }));
    ring.rotation.x = -Math.PI / 2;
    rings.add(ring);
  }
  const ticks = [];
  for (let i = 0; i <= 35; ++i) ticks.push(0, i / 20, 0, i % 5 ? .035 : .085, i / 20, 0);
  ticks.push(0, 0, 0, 0, 1.75, 0);
  const ruler = new T.LineSegments(new T.BufferGeometry().setAttribute('position',
    new T.Float32BufferAttribute(ticks, 3)), new T.LineBasicMaterial({ color: 0xffcf8c }));
  scene.add(key, key.target, rim, base, rings, exhibit, ruler);
  const clay = new T.MeshStandardMaterial({ color: 0xf1e6ca, side: T.DoubleSide, polygonOffset: true,
    polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const wire = new T.MeshBasicMaterial({ color: 0x163943, wireframe: true, transparent: true, opacity: .47 });
  const originals = new Map(), overlays = [];
  const bounds = new T.Box3(), size = new T.Vector3(), center = new T.Vector3();

  function draw(time) {
    frame = 0;
    if (spin && time - last < 32) return invalidate();
    if (spin) controls.update(Math.min(.08, (time - last) / 1000));
    last = time;
    renderer.render(scene, camera);
    if (spin) invalidate();
  }
  function invalidate() {
    if (!frame && !stopped) frame = requestAnimationFrame(draw);
  }
  controls.addEventListener('change', invalidate);
  function fit() {
    if (bounds.isEmpty()) return;
    const wide = selected.category === '房子';
    const angle = wide ? .51 : selected.category === '服装' && !wear ? 2.78 : .28;
    const elevation = wide ? .29 : .13;
    const width = size.x * Math.abs(Math.cos(angle)) + size.z * Math.abs(Math.sin(angle));
    const height = size.y + size.z * elevation;
    const distance = Math.max(height, width / camera.aspect) * 2.02 + size.z * .27;
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - elevation, angle).add(center);
    controls.target.copy(center);
    controls.minDistance = distance * .085;
    controls.maxDistance = distance * 4;
    controls.update();
    invalidate();
  }
  const observer = new ResizeObserver(() => {
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(900000 / (w * h))));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fit();
  });
  observer.observe(stage);

  function sync() {
    $('main').dataset.mode = mode;
    $('h1').textContent = selected.title;
    $('#wear').hidden = !find(selected.pair);
    for (const b of document.querySelectorAll('button[data-mode],button[data-id],#wear,#spin,#scale')) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode || b.dataset.id === selected.id ||
        (b.id === 'wear' && wear) || (b.id === 'spin' && spin) || (b.id === 'scale' && scale)));
    }
    controls.autoRotate = spin;
    ruler.visible = scale;
    for (const [k, v] of Object.entries({ model: selected.id, mode, tryon: +wear, spin: +spin })) query.set(k, v);
    history.replaceState(null, '', '?' + query);
    invalidate();
  }
  function light() {
    const dusk = mode === 'dusk';
    key.color.setHex(dusk ? 0xff9148 : 0xffead1);
    key.intensity = dusk ? 2.1 : 2.5;
    rim.color.setHex(dusk ? 0x708fff : 0x96deff);
    rim.intensity = dusk ? 3.8 : 2.45;
    scene.environmentIntensity = dusk ? .28 : .93;
    renderer.toneMappingExposure = dusk ? .92 : 1.04;
    for (const [mesh, material] of originals) mesh.material = mode === 'wire' ? clay : material;
    for (const layer of overlays) layer.visible = mode === 'wire';
    renderer.shadowMap.needsUpdate = true;
    sync();
  }
  function release(group) {
    const resources = new Set();
    group.traverse(obj => {
      if (obj.geometry) resources.add(obj.geometry);
      if (obj.skeleton) resources.add(obj.skeleton);
      const mat = originals.get(obj) || obj.material;
      if (!mat || mat === wire || mat === clay) return;
      resources.add(mat);
      for (const value of Object.values(mat)) {
        if (value?.isTexture) {
          value.image?.close?.();
          resources.add(value);
        }
      }
    });
    for (const resource of resources) resource.dispose();
    group.clear();
  }
  function install(models) {
    release(exhibit);
    originals.clear();
    overlays.length = 0;
    let tris = 0;
    const materials = new Set(), textures = new Set();
    exhibit.add(...models);
    exhibit.traverse(mesh => {
      if (!mesh.isMesh) return;
      originals.set(mesh, mesh.material);
      mesh.castShadow = mesh.receiveShadow = true;
      tris += (mesh.geometry.index || mesh.geometry.attributes.position).count / 3;
      materials.add(mesh.material);
      for (const value of Object.values(mesh.material)) if (value?.isTexture) textures.add(value.source);
    });
    exhibit.updateMatrixWorld(true);
    bounds.setFromObject(exhibit, true);
    bounds.getCenter(center);
    bounds.getSize(size);
    for (const mesh of originals.keys()) {
      // Rest pose geometry is in bind space, with the same transform as its parent.
      const layer = new T.Mesh(mesh.geometry, wire);
      mesh.add(layer);
      overlays.push(layer);
    }
    const radius = Math.max(size.x * .67, size.y * .45, size.z * .68);
    base.scale.setScalar(radius);
    base.position.y = -.019 * radius - .001;
    rings.scale.setScalar(radius);
    ruler.position.set(center.x - size.x * .54 - .14, 0, center.z);
    const span = Math.max(size.x, size.y, size.z);
    key.position.set(-1.2, 2.2, 1.75).multiplyScalar(span).add(center);
    key.target.position.copy(center);
    rim.position.set(1.5, 1.2, -1.6).multiplyScalar(span);
    Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: .1, far: span * 6 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = span * .0013;
    const counts = document.createElement('b');
    counts.textContent = tris.toLocaleString() + ' 三角面　' + materials.size + ' 材质　' + textures.size + ' 贴图';
    $('#stats').replaceChildren(counts, '宽高深　' + size.toArray().map(v => v.toFixed(2)).join(' × ') + ' m');
    fit();
    light();
  }
  function mount(hero, garment) {
    // The pilot's skin contract uses identical bind matrices and bone ordering.
    // Reuse the actor's live skeleton so a later pose propagates to both layers.
    let skeleton;
    hero.traverse(obj => { if (obj.isSkinnedMesh) skeleton = obj.skeleton; });
    if (!skeleton) throw Error('人物缺少可穿戴骨架');
    garment.traverse(obj => {
      if (!obj.isSkinnedMesh) return;
      const source = obj.skeleton;
      const matches = source.bones.length === skeleton.bones.length &&
        source.bones.every((bone, i) => bone.name === skeleton.bones[i].name &&
          source.boneInverses[i].equals(skeleton.boneInverses[i]));
      if (!matches) throw Error('披风与人物的骨架或绑定姿势不匹配');
      obj.bind(skeleton, obj.bindMatrix);
    });
    hero.add(garment);
    return hero;
  }
  async function load() {
    const ticket = ++version;
    sync();
    message.textContent = '正在载入' + selected.title;
    const list = wear ? [selected, find(selected.pair)] : [selected];
    const loaded = await Promise.allSettled(list.map(item => loader.loadAsync('./pilot-3d/' + item.file)));
    const models = loaded.filter(r => r.status === 'fulfilled').map(r => r.value.scene);
    if (ticket !== version || models.length !== list.length) {
      for (const group of models) release(group);
      if (ticket === version) message.textContent = '模型读取失败，请检查文件后重新选择';
      return;
    }
    try {
      if (wear) {
        if (selected.category === '服装') models.reverse();
        install([mount(...models)]);
      } else {
        install(models);
      }
      message.textContent = '';
    } catch (error) {
      for (const group of models) release(group);
      message.textContent = error.message;
    }
  }
  for (const category of new Set(assets.map(a => a.category))) {
    for (const item of assets.filter(a => a.category === category)) {
      const button = document.createElement('button');
      button.dataset.id = item.id;
      button.innerHTML = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path/></svg><span><small></small><strong></strong></span>';
      button.querySelector('path').setAttribute('d', icons[category] || '');
      button.querySelector('small').textContent = category;
      button.querySelector('strong').textContent = item.title;
      button.onclick = () => { selected = item; wear = false; load(); };
      $('nav').append(button);
    }
  }
  for (const b of document.querySelectorAll('button[data-mode]')) b.onclick = () => { mode = b.dataset.mode; light(); };
  $('#wear').onclick = () => { wear = !wear; load(); };
  $('#scale').onclick = () => { scale = !scale; sync(); };
  $('#spin').onclick = () => { spin = !spin; sync(); };
  $('#reset').onclick = fit;
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    stopped = true;
    ++version;
    cancelAnimationFrame(frame);
    observer.disconnect();
    controls.dispose();
    release(scene);
    key.shadow.dispose();
    studio.dispose();
    wire.dispose();
    clay.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  });
  await load();
}
start().catch(error => { message.textContent = error.message; });
