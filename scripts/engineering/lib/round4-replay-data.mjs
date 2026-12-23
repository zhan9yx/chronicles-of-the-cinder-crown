import fs from 'node:fs';
import path from 'node:path';

const SHOT_ID = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export function readRound4Snapshots(root, ids) {
  const entries = ids ?? fs.readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'world_dump.json')))
    .map((entry) => entry.name).sort();
  if (!entries.length) throw new Error(`No live world snapshots found in ${root}`);
  if (new Set(entries).size !== entries.length) throw new Error('Duplicate shot ID');
  return entries.map((id) => {
    if (!SHOT_ID.test(id)) throw new Error(`Invalid shot ID ${id}`);
    const dir = path.join(root, id);
    const snapshotPath = path.join(dir, 'snapshot.json');
    const dumpPath = path.join(dir, 'world_dump.json');
    const binaryPath = path.join(dir, 'world_dump.bin');
    const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
    const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));
    if (!snapshot.ok || snapshot.provenance?.capture_level !== 'L1_godot_headless') {
      throw new Error(`${id} is missing a successful live Godot headless capture`);
    }
    if (dump.camera?.id !== id) throw new Error(`${id} has a different captured camera ID ${dump.camera?.id}`);
    if (snapshot.provenance.scene_digest && dump.provenance?.scene_digest !== snapshot.provenance.scene_digest) {
      throw new Error(`${id} snapshot and world dump have different live scene digests`);
    }
    if (!fs.statSync(binaryPath).isFile()) throw new Error(`${id} has no binary world dump`);
    return { id, dir, snapshot, dump, binaryPath, dumpPath, snapshotPath };
  });
}

function vector(value, size, label) {
  if (!Array.isArray(value) || value.length < size || !value.slice(0, size).every(Number.isFinite)) {
    throw new Error(`Missing or invalid live ${label}`);
  }
  return value.slice(0, size);
}

function scalar(value, label) {
  if (!Number.isFinite(value)) throw new Error(`Missing or invalid live ${label}`);
  return value;
}

export function getRound4Camera(entry, aspect) {
  const camera = entry.snapshot.camera;
  const matrix = vector(camera?.world_transform_4x4, 16, `${entry.id} camera transform`);
  const viewport = vector(camera.viewport, 2, `${entry.id} viewport`);
  if (viewport.some((dimension) => dimension <= 0)) throw new Error(`${entry.id} has a zero-sized viewport`);
  const forward = matrix.slice(8, 11).map((component) => -component);
  const up = matrix.slice(4, 7);
  if (Math.hypot(...forward) < 0.99 || Math.hypot(...up) < 0.99) throw new Error(`${entry.id} has a degenerate camera basis`);
  const projection = camera.projection;
  if (projection !== undefined && ![0, 'perspective'].includes(projection)) {
    throw new Error(`${entry.id} camera projection ${projection} is outside the perspective replay contract`);
  }
  const sourceFov = scalar(camera.fov_deg, `${entry.id} camera FOV`);
  const near = scalar(camera.near, `${entry.id} near plane`);
  const far = scalar(camera.far, `${entry.id} far plane`);
  if (sourceFov <= 0 || sourceFov >= 180 || near <= 0 || far <= near) {
    throw new Error(`${entry.id} has an invalid camera frustum`);
  }
  const keepWidth = [0, 'keep_width'].includes(camera.keep_aspect);
  const fov = keepWidth
    ? Math.atan(Math.tan(sourceFov * Math.PI / 360) / aspect) * 360 / Math.PI
    : sourceFov;
  return { eye: matrix.slice(12, 15), forward, up, matrix, fov, near, far, viewport };
}

export function getRound4Lighting(entry) {
  const { dump, snapshot } = entry;
  const lighting = dump.effective_lighting ?? snapshot.effective_lighting ?? dump.lighting_frame;
  if (!lighting) throw new Error(`${entry.id} is missing live effective lighting`);
  const lightState = dump.light_state ?? snapshot.light_state;
  const lights = (lightState?.omni_lights ?? []).filter((light) => light.visible !== false).map((light) => ({
    nodePath: light.node_path,
    fixtureId: light.fixture_id,
    pos: vector(light.position, 3, 'OmniLight3D world position'),
    color: vector(light.color, 3, 'OmniLight3D color'),
    energy: scalar(light.energy, 'OmniLight3D energy'),
    range: scalar(light.range, 'OmniLight3D range'),
    attenuation: light.attenuation,
    shadowEnabled: light.shadow_enabled,
    cullMask: light.cull_mask,
    negative: light.negative,
  }));
  return {
    sun: vector(lighting.sun_direction_readback?.effective_direction ?? lighting.sun_dir ?? dump.sun_dir, 3, 'sun direction'),
    sunColor: vector(lighting.sun_color, 3, 'sun color'),
    energy: scalar(lighting.sun_energy, 'sun energy'),
    sunAngularDistanceDeg: lighting.sun_angular_distance_deg ?? 0.53,
    ambientColor: vector(lighting.ambient_color, 3, 'ambient color'),
    ambientEnergy: scalar(lighting.ambient_energy, 'ambient energy'),
    skyTop: vector(lighting.sky_top_color, 3, 'zenith color'),
    skyHorizon: vector(lighting.sky_horizon_color, 3, 'horizon color'),
    daylightFactor: lighting.daylight_factor,
    solarElevationDeg: lighting.solar_elevation_deg,
    isNight: lighting.is_night,
    fogBackend: lighting.fog_backend,
    tonemapExposure: lighting.tonemap_exposure,
    aerial: dump.aerial_uniforms ?? lighting.aerial_uniforms,
    lights,
    liveLightStateCaptured: Array.isArray(lightState?.omni_lights),
  };
}

export function round4ViewmodelRole(record) {
  if (['hand', 'weapon'].includes(record.viewmodel_role)) return record.viewmodel_role;
  const node = record.node_path ?? '';
  if (!node.includes('/FirstPersonViewmodelRoot/')) return null;
  // Older dumps can contain native viewmodel subtrees, distinguished by their live parent path.
  if (node.includes('/SculptedHandsRig/')) return 'hand';
  if (/\/(Right|Left)GripAnchor\//.test(node)) return 'weapon';
  return null;
}
