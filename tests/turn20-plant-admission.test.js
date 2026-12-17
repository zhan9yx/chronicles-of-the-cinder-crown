/**
 * @file tests/turn20-plant-admission.test.js
 * Turn 20 Wave 5 WP-20R verification suite:
 * - Strict module export surface (`PlantWorld`, `AtomicWorld`) and Skill 05 markdown
 *   link/anchor/hygiene checks.
 * - Direct execution of Skill 05 JSON profiles (`maple`, `cattail`, `yarrow`) and the
 *   embedded ESM `runSkill05Sample` snippet across tree & herb forms, two seeds,
 *   multiple ages, 12% slope, LOD distances, trunk load-bearing colliders, branch-
 *   oriented foliage, narrow blade ribbons, wind/root collar pinning, walk-through
 *   rebound, and three-channel (`color`, `depth`, `distance`) shader/material parity.
 * - Real `HostAuthoritativeSession.plantDevelopmentAgreement()` admission (locked vs
 *   unlocked vs legacy vs mismatch), rejection of local `negotiated: true` spoofing,
 *   solo/offline API compatibility, hostile getter/Promise/short-digest agreements,
 *   disconnect -> same-digest reconnect recovery, cross-epoch/version clearing via
 *   `AtomicWorld.syncRoom()`, and same-connection snapshot-barrier preservation.
 * - Optional read-only `plants.nearbyActors` in default brush collection: 4-field
 *   contract, same-domain/same-floor filter, hero preservation & deduplication,
 *   LOW/MEDIUM/HIGH 2/4/8 capacities, custom `brushes` precedence, and fault isolation.
 * - `SpatialEvidence` invalidation (`plant_stage_changed` / `plant_unmounted`) and
 *   `PlantSource` harvest-state preservation across stage transitions.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DoubleSide, Group, Scene, ShaderLib, Vector3 } from 'three';

import { createWorldId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SECONDS_PER_DAY, SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { connectAtomicWorld } from '../src/app/SessionServices.js';
import { connectInteriorRuntime } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { createSpatialEvidence } from '../src/app/SpatialEvidence.js';
import * as PlantWorldModule from '../src/app/PlantWorld.js';
import * as AtomicWorldModule from '../src/app/AtomicWorld.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { ALL_ITEMS_CATALOG } from '../src/rules/UnifiedRulesAndNarrativeBridge.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { serializeWirePacket, deserializeWirePacket } from '../src/network/WireProtocol.js';
import { compilePlantProfile, plantDevelopment } from '../src/world/botany/PlantDevelopment.js';
import { buildPlant } from '../src/world/botany/PlantStand.js';
import { bindPlantBatch } from '../src/world/botany/PlantBatch.js';
import { skeletonFoliageAnchors } from '../src/world/botany/BranchSkeleton.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_05_PATH = path.join(REPO_ROOT, 'docs/voxel_v3_skills/05_SKILL_FLORA_AND_LANDFORMS.md');
const SKILL_05_DIR = path.dirname(SKILL_05_PATH);

const SEED_A = 'turn20-plant-seed-alpha';
const SEED_B = 'turn20-plant-seed-beta';
const WORLD_ID = createWorldId({ deterministicSeed: SEED_A });
const GUEST_SOLO_WORLD_ID = createWorldId({ deterministicSeed: 'turn20-guest-solo' });
const ORIGIN_SEC = 10 * SECONDS_PER_HOUR;

function extractTaggedBlock(markdown, tag, lang) {
  const re = new RegExp(`<!--\\s*${tag}\\s*-->\\s*\`\`\`${lang}\\r?\\n([\\s\\S]*?)\`\`\``, 'm');
  const match = re.exec(markdown);
  assert.ok(match, `Missing tagged ${lang} block <!-- ${tag} --> in Skill 05`);
  return match[1];
}

const SKILL_05_MD = fs.readFileSync(SKILL_05_PATH, 'utf8');
const MAPLE_SPEC = JSON.parse(extractTaggedBlock(SKILL_05_MD, 'skill05:maple-profile', 'json'));
const CATTAIL_SPEC = JSON.parse(extractTaggedBlock(SKILL_05_MD, 'skill05:cattail-profile', 'json'));
const YARROW_SPEC = JSON.parse(extractTaggedBlock(SKILL_05_MD, 'skill05:yarrow-profile', 'json'));
const VERIFY_SNIPPET = extractTaggedBlock(SKILL_05_MD, 'skill05:verify-snippet', 'js');

const ALT_MAPLE_SPEC = {
  ...MAPLE_SPEC,
  stages: MAPLE_SPEC.stages.map((s, i) => (i === 0 ? { ...s, heightM: [1.9, 2.3] } : s)),
};

const dryFlat = () => ({ groundY: 0, normal: [0, 1, 0], material: 'loam', waterY: null });

// 12% slope along X (rise 0.12 m per 1.0 m run).
const drySlope12 = (x, z) => ({
  groundY: (x - 6) * 0.12 + (z - 6) * 0.02,
  normal: [-0.12, 1, -0.02],
  material: 'loam',
  waterY: null,
});

const wetBank = (x, z) => ({
  groundY: (x - 9) * 0.02,
  normal: [-0.02, 1, 0],
  material: 'silt',
  waterY: 0.12,
});

const flush = async (rounds = 8) => {
  for (let i = 0; i < rounds; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
};

function makePlacement(species, x, z, extra = {}) {
  const cx = Math.floor(x / 16);
  const cz = Math.floor(z / 16);
  return {
    regionId: `${cx},${cz}`,
    placementId: extra.placementId ?? species,
    species,
    at: [x, 0, z],
    yaw: extra.yaw ?? 0,
    age: extra.age ?? 0,
    ...extra,
  };
}

function createTransportHub() {
  const routes = new Map();
  const reconnectListeners = new Map();
  const stateListeners = new Map();
  const transports = new Map();
  const dropped = new Set();

  function setState(peerId, nextState) {
    const tr = transports.get(peerId);
    if (!tr) return;
    tr.state = nextState;
    for (const fn of stateListeners.get(peerId) ?? []) fn(nextState);
  }

  return {
    createTransport(peerId) {
      const tr = {
        localPeerId: peerId,
        state: 'HANDSHAKING',
        impairment: {},
        onMessage(fn) {
          routes.set(peerId, fn);
          return () => routes.delete(peerId);
        },
        onTransportReconnected(fn) {
          reconnectListeners.set(peerId, fn);
          return () => reconnectListeners.delete(peerId);
        },
        onStateChange(fn) {
          let set = stateListeners.get(peerId);
          if (!set) {
            set = new Set();
            stateListeners.set(peerId, set);
          }
          set.add(fn);
          return () => set.delete(fn);
        },
        notifySessionPhase(next) {
          tr.state = next;
        },
        getMetrics: () => ({}),
        send(raw, { targetPeerId } = {}) {
          if (dropped.has(peerId)) return 0;
          const parsed = deserializeWirePacket(serializeWirePacket(raw));
          assert.equal(parsed.ok, true);
          let sent = 0;
          for (const [id, recv] of routes) {
            if (id === peerId || dropped.has(id)) continue;
            if (targetPeerId && targetPeerId !== '*' && targetPeerId !== id) continue;
            queueMicrotask(() => {
              if (!dropped.has(id)) recv({ ...parsed.packet, fromPeerId: peerId });
            });
            sent += 1;
          }
          return sent;
        },
      };
      transports.set(peerId, tr);
      return tr;
    },
    dropPeer(peerId) {
      dropped.add(peerId);
      setState(peerId, 'RECONNECTING');
    },
    reconnectPeer(peerId) {
      dropped.delete(peerId);
      setState(peerId, 'SYNCING');
      const fn = reconnectListeners.get(peerId);
      if (fn) fn();
    },
  };
}

function makeHarness(t, {
  seed = SEED_A,
  worldId = WORLD_ID,
  startSec = ORIGIN_SEC,
  placements = [
    makePlacement('yarrow', 2, 2),
    makePlacement('bramble', 4, 4),
    makePlacement('maple', 10, 4, { age: 0 }),
  ],
  chunks = [[0, 0]],
  sample = dryFlat,
  plants = {},
  partyIds = ['ada'],
  heroPos = [4, 0, 4.6],
  heroExtra = {},
  withSpatialEvidence = false,
  activePaths = null,
} = {}) {
  const scene = new Scene();
  const rootGroup = new Group();
  scene.add(rootGroup);
  const worldClock = new WorldClock({ totalGameSeconds: startSec });
  const inventoryService = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  const productionService = new ProductionService({ inventoryService });
  const economyLedger = new EconomyLedger();
  const transactionCoordinator = new TransactionCoordinator({ inventoryService, productionService, economyLedger });
  const party = partyIds.map((id, i) => ({
    id,
    hp: 20,
    position: new Vector3(...heroPos),
    floorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    yaw: Math.PI,
    ...(i === 0 ? heroExtra : {}),
  }));
  for (const member of party) inventoryService.ensureActor(member.id, []);
  const loadedChunks = new Map(chunks.map(([cx, cz]) => [`${cx},${cz}`, { cx, cz }]));
  const plantFrame = { seconds: 0, wind: [1.5, 0, 0.5] };
  const spatialWorld = new SpatialWorld();
  const spatialEvidence = withSpatialEvidence
    ? createSpatialEvidence({ spatialWorld, activePaths: activePaths ?? undefined })
    : null;
  const chunkStreamer = {
    rootGroup,
    loadedChunks,
    microFoliage: { group: rootGroup, plantFrame: () => plantFrame },
  };
  const worldDirector = {
    seed,
    chunkStreamer,
    samplePlantTerrain: (x, z) => sample(x, z),
    ...(spatialEvidence ? {
      spatialEvidence,
      invalidateSpatialEvidence: (reason) => spatialEvidence.invalidate(reason),
    } : {}),
  };
  const game = {
    activeWorldId: worldId,
    seed,
    worldClock,
    combat: { combatants: new Map(), inCombat: false, round: 0 },
    party,
    worldEntities: [],
    weather: 'clear',
    renderer3d: { scene },
    spatialWorld,
    worldDirector,
    inventoryService,
    productionService,
    transactionCoordinator,
    economyLedger,
    pendingUnifiedWorld: { version: 1, simMs: 0 },
    worldPorts: {
      plants: { placements, ...plants },
      ...(spatialEvidence ? { spatial: spatialEvidence } : {}),
    },
  };
  connectInteriorRuntime(game, worldId, seed, true);
  const connect = () => connectAtomicWorld(game, game.interiorFurnitureController);
  connect();

  t.after(async () => {
    game.atomicWorld?.dispose();
    await game.interiorFurnitureController?.dispose();
    spatialEvidence?.dispose();
    spatialWorld?.dispose();
    for (const svc of [transactionCoordinator, economyLedger, productionService, inventoryService]) {
      svc?.dispose();
    }
    worldClock?.dispose();
  });

  return {
    game,
    hero: party[0],
    party,
    inv: inventoryService,
    worldClock,
    loadedChunks,
    plantFrame,
    spatialWorld,
    spatialEvidence,
    connect,
    update: (underground = false) => connect().plants.update(party[0], underground),
    plants: () => game.atomicWorld.plants,
    rowBySpecies: (sp) => [...game.atomicWorld.plants.rows.values()].find((r) => r.plant.species === sp) ?? null,
  };
}

function attachSession(t, harness, hub, { peerId, actorId, worldId = WORLD_ID, plantDevelopment: pd, ...extra }) {
  const session = new HostAuthoritativeSession({
    transport: hub.createTransport(peerId),
    localPeerId: peerId,
    localActorId: actorId,
    worldDescriptor: { worldId },
    inventoryService: harness.inv,
    getAtomicWorld: () => harness.game.atomicWorld,
    externalServicesOwnedByCaller: true,
    ...(pd !== undefined ? { plantDevelopment: pd } : {}),
    ...extra,
  });
  harness.game.multiplayerRuntime = { session };
  t.after(async () => session.dispose());
  return session;
}

function compileProgram(material, libKey) {
  const base = ShaderLib[libKey];
  const program = {
    uniforms: {},
    vertexShader: base.vertexShader,
    fragmentShader: base.fragmentShader,
  };
  material.onBeforeCompile(program);
  return program;
}

test('module export surfaces stay minimal and Skill 05 markdown links, anchors, and hygiene pass', () => {
  assert.deepEqual(Object.keys(PlantWorldModule).sort(), ['PlantWorld', 'plantGoods']);
  assert.deepEqual(Object.keys(AtomicWorldModule).sort(), ['AtomicWorld']);

  // Zero space-middot and zero emoji in Skill 05 and modified source files.
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of [
    'docs/voxel_v3_skills/05_SKILL_FLORA_AND_LANDFORMS.md',
    'src/app/PlantWorld.js',
    'src/app/AtomicWorld.js',
    'tests/turn20-plant-admission.test.js',
  ]) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    if (rel !== 'tests/turn20-plant-admission.test.js') {
      assert.equal(content.includes(' \u00b7 '), false, `${rel} must not contain space-middot`);
    }
    assert.equal(emojiRe.test(content), false, `${rel} must not contain emoji`);
  }

  // Original legacy V3/V3.1 rules and anchor remain intact; 134 flora deferral stated.
  assert.ok(SKILL_05_MD.includes('<a id="v31"></a>'));
  assert.ok(SKILL_05_MD.includes('<a id="hybrid-runtime"></a>'));
  assert.ok(SKILL_05_MD.includes('400,000'));
  assert.ok(SKILL_05_MD.includes('134 件 flora'));
  assert.ok(SKILL_05_MD.includes('flora/cherry.js'));

  // Strip fenced code blocks before validating markdown links.
  const prose = SKILL_05_MD.replace(/```[\s\S]*?```/g, '');
  const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;
  let checked = 0;
  let m;
  while ((m = linkRe.exec(prose)) !== null) {
    const rawTarget = m[1].trim();
    if (/^https?:\/\//.test(rawTarget)) continue;
    const [filePart, anchor] = rawTarget.split('#');
    const resolved = filePart ? path.resolve(SKILL_05_DIR, filePart) : SKILL_05_PATH;
    assert.equal(fs.existsSync(resolved), true, `Broken Skill 05 link: ${rawTarget} -> ${resolved}`);
    if (anchor) {
      const targetText = fs.readFileSync(resolved, 'utf8');
      assert.ok(
        targetText.includes(`id="${anchor}"`) || targetText.includes(`id='${anchor}'`),
        `Missing anchor #${anchor} in ${resolved}`
      );
    }
    checked += 1;
  }
  assert.ok(checked >= 15, `Expected at least 15 verified Skill 05 links, found ${checked}`);

  // All 3 extracted profiles have the exact 5 top-level compilePlantProfile keys.
  for (const [name, spec] of [['maple', MAPLE_SPEC], ['cattail', CATTAIL_SPEC], ['yarrow', YARROW_SPEC]]) {
    assert.deepEqual(
      Object.keys(spec).sort(),
      ['form', 'profileId', 'secondsPerAge', 'stages', 'version'],
      `${name} spec must have exact 5 keys`
    );
    const compiled = compilePlantProfile(spec);
    assert.notEqual(compiled.ok, false, `${name} compile failed: ${JSON.stringify(compiled)}`);
    assert.equal(Object.isFrozen(compiled), true);
  }
});

test('Skill 05 executable exemplar: tree & herb, 2 seeds, ages, slope, 2 LODs, three-channel parity, wind pin, and rebound', async () => {
  const dataUrl = `data:text/javascript;base64,${Buffer.from(VERIFY_SNIPPET, 'utf8').toString('base64')}`;
  const { runSkill05Sample } = await import(dataUrl);
  assert.equal(typeof runSkill05Sample, 'function');

  const habitat = { moisture: 0.62, competition: 0.18, exposure: 0.14 };
  const siteKeyMaple = subjectKey({ worldId: WORLD_ID, kind: 'site', id: 'skill05_maple' });
  const siteKeyCattail = subjectKey({ worldId: WORLD_ID, kind: 'site', id: 'skill05_cattail' });
  const siteKeyYarrow = subjectKey({ worldId: WORLD_ID, kind: 'site', id: 'skill05_yarrow' });

  const runA = runSkill05Sample({
    Group, compilePlantProfile, plantDevelopment, buildPlant, bindPlantBatch,
    mapleSpec: MAPLE_SPEC, cattailSpec: CATTAIL_SPEC,
    siteKeyMaple, siteKeyCattail,
    worldSeed: SEED_A, worldId: WORLD_ID,
    drySlope: drySlope12, wetBank, habitat,
  });
  const runB = runSkill05Sample({
    Group, compilePlantProfile, plantDevelopment, buildPlant, bindPlantBatch,
    mapleSpec: MAPLE_SPEC, cattailSpec: CATTAIL_SPEC,
    siteKeyMaple, siteKeyCattail,
    worldSeed: SEED_B, worldId: WORLD_ID,
    drySlope: drySlope12, wetBank, habitat,
  });

  // Same siteKey keeps shapeSeed across ages (sapling -> mature -> elder); grows taller & wider.
  const mapleProfile = compilePlantProfile(MAPLE_SPEC);
  const elderDev = plantDevelopment(mapleProfile, {
    siteKey: siteKeyMaple, initialAge: 0, originSec: 0, gameSec: 2 * mapleProfile.secondsPerAge, habitat,
  });
  assert.equal(runA.saplingDev.stageIndex, 0);
  assert.equal(runA.matureDev.stageIndex, 1);
  assert.equal(elderDev.stageIndex, 2);
  assert.equal(elderDev.nextGameSec, null);
  assert.equal(runA.saplingDev.shapeSeed, runA.matureDev.shapeSeed);
  assert.equal(runA.matureDev.shapeSeed, elderDev.shapeSeed);
  assert.equal(runA.sapling.id, runA.mature.id);
  assert.ok(runA.mature.habit.heightM > runA.sapling.habit.heightM);
  assert.ok(runA.mature.habit.radiusM > runA.sapling.habit.radiusM);

  // Two seeds on the same siteKey produce distinct geometry (different height or root layout).
  const differs = runA.mature.habit.heightM !== runB.mature.habit.heightM ||
    runA.mature.habit.branchCount !== runB.mature.habit.branchCount ||
    runA.mature.habit.radiusM !== runB.mature.habit.radiusM;
  assert.equal(differs, true, 'Two different world seeds must vary sampled habit');

  // 12% slope root fitting & wind/brush collar pinning.
  for (const contact of runA.mature.fit.contacts) {
    const expectedY = drySlope12(contact.at[0], contact.at[2]).groundY;
    assert.ok(Math.abs(contact.groundY - expectedY) < 1e-6);
    const windOff = runA.mature.wind.offset(contact.local, {
      seconds: 3.5,
      wind: [8, 0, 3],
      brushes: [{ key: 'walker', position: { x: contact.at[0], y: contact.at[1], z: contact.at[2] }, radiusM: 1.5, strength01: 1 }],
    });
    assert.deepEqual(windOff, [0, 0, 0], 'Root contact must stay pinned under wind and brush');
  }
  const collarY = runA.mature.wind.attributes.aPlantWind[1];
  assert.deepEqual(
    runA.mature.wind.offset([0, collarY, 0], { seconds: 2.0, wind: [10, 0, 0] }),
    [0, 0, 0]
  );

  // Solid load-bearing trunk colliders on maple; passable reed has 0 colliders.
  assert.ok(runA.mature.shape.colliders.length > 0);
  assert.ok(runA.mature.shape.colliders.every((c) => c.tag === 'flora_solid' && c.isTrigger === false && c.layerMask === 1));
  assert.equal(runA.reed.shape.colliders.length, 0);

  // Branch-oriented foliage anchors (not identical billboard axes).
  const anchors = skeletonFoliageAnchors(runA.mature.skeleton(0));
  assert.ok(anchors.length >= 2);
  const axisKeys = new Set(anchors.map((a) => a.axis.map((n) => n.toFixed(3)).join(',')));
  assert.ok(axisKeys.size > 1, 'Foliage anchors must orient along varied branch axes');

  // Walk-through bending and rebound verified from Skill 05 snippet output.
  assert.equal(runA.whileInside.activeBrushes, 1);
  assert.equal(runA.whileInside.releasingBrushes, 0);
  assert.equal(runA.rebounding.activeBrushes, 0);
  assert.equal(runA.rebounding.releasingBrushes, 1);
  assert.equal(runA.settled.activeBrushes, 0);
  assert.equal(runA.settled.releasingBrushes, 0);
  assert.equal(runA.settled.brushSlotsUsed, 0);

  // Narrow blade bank + solid + foliage banks stay <= 3 color draw calls, unknown GPU/overdraw.
  assert.ok(runA.whileInside.banks.solid.instances > 0);
  assert.ok(runA.whileInside.banks.foliage.instances > 0);
  assert.ok(runA.whileInside.banks.blade.instances > 0);
  assert.ok(runA.whileInside.drawCalls <= 3);
  assert.equal(runA.whileInside.overdraw, 'unknown');
  assert.equal(runA.whileInside.gpuTimeMs, 'unknown');
  assert.equal(runA.whileInside.overdrawRequiresHardwareCheck, true);

  // Two LOD distances (near 0 vs far 2) + culled (3), plus three-channel material consistency.
  const yarrowProfile = compilePlantProfile(YARROW_SPEC);
  const yarrowDev = plantDevelopment(yarrowProfile, {
    siteKey: siteKeyYarrow, initialAge: 0, originSec: 0, gameSec: yarrowProfile.secondsPerAge, habitat,
  });
  const yarrow = buildPlant(SEED_A, WORLD_ID, {
    regionId: '0,0', placementId: 'skill05_yarrow', species: 'yarrow',
    at: [4, 0, 5], yaw: 0.1, habitat, development: { ...yarrowDev, profile: yarrowProfile },
  }, drySlope12);
  assert.equal(yarrow.ok, true);
  assert.equal(yarrow.shape.colliders.length, 0);
  assert.equal(yarrow.site.itemId, 'herb');

  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: { enabled: true, tier: 'HIGH', alphaTest: 0.45 } });
  try {
    batch.sync([
      { plant: runA.mature, lod: 0, stage: 'ready', visible: true },
      { plant: runA.reed, lod: 0, stage: 'ready', visible: true },
      { plant: yarrow, lod: 0, stage: 'ready', visible: true },
    ]);
    const nearStats = batch.stats;
    assert.ok(nearStats.drawCalls <= 3);

    // Trunk instances in solid bank have brushResponse === 0 (aPlantBase.w === 0).
    const solidBase = batch.mesh.geometry.attributes.aPlantBase;
    let zeroBrushCount = 0;
    for (let i = 0; i < nearStats.banks.solid.instances; i += 1) {
      if (solidBase.getW(i) === 0) zeroBrushCount += 1;
    }
    assert.ok(zeroBrushCount > 0, 'Solid trunk/bough instances must stay rigid (brushResponse === 0)');

    // Three-channel consistency on cutout banks (foliage & blade).
    for (const [label, mesh] of [['foliage', batch.foliageMesh], ['blade', batch.bladeMesh]]) {
      assert.ok(mesh, `${label} mesh must exist`);
      const colorMat = mesh.material;
      const depthMat = mesh.customDepthMaterial;
      const distMat = mesh.customDistanceMaterial;
      assert.ok(depthMat && distMat, `${label} must have depth and distance shadow materials`);
      for (const mat of [colorMat, depthMat, distMat]) {
        assert.equal(mat.side, DoubleSide);
        assert.equal(mat.alphaTest, 0.45);
        assert.equal(mat.userData.plantCutout?.shaderId, 'plant_foliage_cutout_v1');
        assert.equal(mat.userData.plantCutout?.alphaTest, 0.45);
      }
      const cProg = compileProgram(colorMat, 'lambert');
      const dProg = compileProgram(depthMat, 'depth');
      const pProg = compileProgram(distMat, 'distanceRGBA');
      for (const prog of [cProg, dProg, pProg]) {
        assert.ok(prog.vertexShader.includes('plantWindOffset'), `${label} vertex missing plantWindOffset`);
        assert.ok(prog.vertexShader.includes('plantBrushOffset'), `${label} vertex missing plantBrushOffset`);
        assert.ok(prog.vertexShader.includes('aPlantUv'), `${label} vertex missing aPlantUv`);
        assert.ok(prog.fragmentShader.includes('plantFoliageMask'), `${label} fragment missing plantFoliageMask`);
        assert.equal(prog.uniforms.uPlantSeconds, cProg.uniforms.uPlantSeconds);
        assert.equal(prog.uniforms.uPlantWind, cProg.uniforms.uPlantWind);
        assert.equal(prog.uniforms.uPlantBrushPosRadius, cProg.uniforms.uPlantBrushPosRadius);
        assert.equal(prog.uniforms.uPlantBrushState, cProg.uniforms.uPlantBrushState);
        assert.equal(prog.uniforms.uPlantBrushCount, cProg.uniforms.uPlantBrushCount);
      }
    }

    batch.sync([
      { plant: runA.mature, lod: 2, stage: 'ready', visible: true },
      { plant: runA.reed, lod: 2, stage: 'ready', visible: true },
      { plant: yarrow, lod: 2, stage: 'ready', visible: true },
    ]);
    const farStats = batch.stats;
    assert.ok(farStats.instances < nearStats.instances, 'Far LOD 2 must reduce total instances');

    batch.sync([
      { plant: runA.mature, lod: 3, stage: 'ready', visible: true },
    ]);
    assert.equal(batch.stats.instances, 0, 'LOD 3 must cull instances');
  } finally {
    batch.dispose();
  }
  assert.equal(batch.stats.liveGeometries, 0);
  assert.equal(batch.stats.liveMaterials, 0);

  // Reed depth rejection condition.
  const deepWater = () => ({ groundY: 0, normal: [0, 1, 0], material: 'silt', waterY: 0.9 });
  const badReed = buildPlant(SEED_A, WORLD_ID, {
    regionId: '0,0', placementId: 'deep_reed', species: 'cattail', at: [9, 0, 6], yaw: 0,
  }, deepWater);
  assert.equal(badReed.ok, false);
  assert.equal(badReed.reason, 'reed_depth');

  for (const r of [runA, runB]) {
    r.sapling.wind.dispose();
    r.mature.wind.dispose();
    r.reed.wind.dispose();
  }
  yarrow.wind.dispose();
});

test('multiplayer admission: solo stays active, local negotiated:true cannot spoof, unlocked/legacy omit stages, locked agreement mirrors', async (t) => {
  const initialPosition = { x: 4, y: 0, z: 4.6 };
  const makeDev = (extra = {}) => ({
    version: 1,
    originSec: ORIGIN_SEC,
    profiles: { maple: MAPLE_SPEC },
    ...extra,
  });

  // 1. Solo API works with no session and advances stage 0 -> 2.
  const solo = makeHarness(t, { plants: { development: makeDev() } });
  solo.update();
  const digestA = solo.plants().getDevelopmentStatus().digest;
  assert.match(digestA, /^[0-9a-f]{32}$/);
  assert.equal(solo.plants().isDevelopmentActive(), true);
  assert.equal(solo.rowBySpecies('maple').devStageIndex, 0);
  solo.worldClock.advanceBy(2 * SECONDS_PER_DAY, 'exploration');
  solo.update();
  assert.equal(solo.rowBySpecies('maple').devStageIndex, 2);

  // Compute alternate digest (same version 1, different profile).
  const altProbe = makeHarness(t, {
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: ALT_MAPLE_SPEC } } },
  });
  const digestB = altProbe.plants().getDevelopmentStatus().digest;
  assert.match(digestB, /^[0-9a-f]{32}$/);
  assert.notEqual(digestB, digestA);

  // 2. Real HostAuthoritativeSession without plantDevelopment: negotiated:true & plantDevelopmentVersion CANNOT spoof.
  const spoofHub = createTransportHub();
  const spoofHost = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    plants: { development: makeDev({ negotiated: true }) },
  });
  const spoofGuest = makeHarness(t, {
    worldId: GUEST_SOLO_WORLD_ID,
    plants: { development: makeDev({ negotiated: true }) },
  });
  const sh = attachSession(t, spoofHost, spoofHub, { peerId: 'sh', actorId: 'ada' });
  const sg = attachSession(t, spoofGuest, spoofHub, { peerId: 'sg', actorId: 'bea' });
  sh.plantDevelopmentVersion = 1;
  sg.plantDevelopmentVersion = 1;
  await sh.joinRoom('r_spoof', { role: 'host', initialPosition, regionId: 'grove_01' });
  await sg.joinRoom('r_spoof', { role: 'client', hostPeerId: 'sh', initialPosition, regionId: 'grove_01' });
  await flush();
  spoofHost.update();
  await flush();
  spoofGuest.update();
  assert.equal(sh.plantDevelopmentAgreement(), null);
  assert.equal(spoofHost.plants().isDevelopmentActive(), false);
  assert.equal(spoofHost.plants().getDevelopmentStatus().reason, 'unnegotiated_room');
  const spoofPub = spoofHost.plants().publicScene();
  assert.equal(Object.hasOwn(spoofPub, 'development'), false);
  assert.equal(spoofGuest.plants().isRemoteDevelopmentActive(), false);
  assert.equal(spoofGuest.rowBySpecies('maple').plant.development, undefined);

  // Minimal fake room without plantDevelopmentAgreement() also rejects negotiated:true spoofing.
  const fakeHost = makeHarness(t, { plants: { development: makeDev({ negotiated: true }) } });
  fakeHost.game.multiplayerRuntime = { session: { roomId: 'r_fake', role: 'host', plantDevelopmentVersion: 1 } };
  fakeHost.update();
  assert.equal(fakeHost.plants().isDevelopmentActive(), false);
  assert.equal(fakeHost.plants().getDevelopmentStatus().reason, 'unnegotiated_room');

  // 3. Unlocked room with plantDevelopment config stays legacy (agreement is null until locked).
  const unlockHub = createTransportHub();
  const unlockHost = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    plants: { development: makeDev() },
  });
  const unlockGuest = makeHarness(t, {
    worldId: GUEST_SOLO_WORLD_ID,
    plants: { development: makeDev() },
  });
  const uh = attachSession(t, unlockHost, unlockHub, {
    peerId: 'uh', actorId: 'ada', plantDevelopment: { version: 1, digest: digestA },
  });
  const ug = attachSession(t, unlockGuest, unlockHub, {
    peerId: 'ug', actorId: 'bea', plantDevelopment: { version: 1, digest: digestA },
  });
  await uh.joinRoom('r_unlock', { role: 'host', initialPosition, regionId: 'grove_01', locked: false });
  await ug.joinRoom('r_unlock', { role: 'client', hostPeerId: 'uh', initialPosition, regionId: 'grove_01' });
  await flush();
  unlockHost.update();
  await flush();
  unlockGuest.update();
  assert.equal(uh.plantDevelopmentAgreement(), null);
  assert.equal(unlockHost.plants().isDevelopmentActive(), false);
  assert.equal(Object.hasOwn(unlockHost.plants().publicScene(), 'development'), false);
  assert.equal(unlockGuest.plants().isRemoteDevelopmentActive(), false);
  assert.equal(unlockGuest.rowBySpecies('maple').plant.development, undefined);

  // 4. Locked negotiated host + matching guest: mirrors stage 2 with identical shapeSeed;
  //    explicit negotiated:false still opts out; host digest mismatch fails closed;
  //    mismatched latecomer is rejected by session.
  const hub = createTransportHub();
  const host = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    plants: { development: makeDev() },
  });
  const guest = makeHarness(t, {
    worldId: GUEST_SOLO_WORLD_ID,
    plants: { development: makeDev() },
  });
  const optOutGuest = makeHarness(t, {
    worldId: GUEST_SOLO_WORLD_ID,
    plants: { development: makeDev({ negotiated: false }) },
  });
  const badGuest = makeHarness(t, {
    worldId: GUEST_SOLO_WORLD_ID,
    plants: { development: { version: 1, originSec: ORIGIN_SEC, profiles: { maple: ALT_MAPLE_SPEC } } },
  });
  const hs = attachSession(t, host, hub, {
    peerId: 'h_lock', actorId: 'ada', plantDevelopment: { version: 1, digest: digestA },
  });
  const gs = attachSession(t, guest, hub, {
    peerId: 'g_match', actorId: 'bea', plantDevelopment: { version: 1, digest: digestA },
  });
  const os = attachSession(t, optOutGuest, hub, {
    peerId: 'g_optout', actorId: 'cor', plantDevelopment: { version: 1, digest: digestA },
  });
  const bs = attachSession(t, badGuest, hub, {
    peerId: 'g_bad', actorId: 'dan', plantDevelopment: { version: 1, digest: digestB },
  });
  await hs.joinRoom('r_lock', { role: 'host', initialPosition, regionId: 'grove_01', locked: true });
  await gs.joinRoom('r_lock', { role: 'client', hostPeerId: 'h_lock', initialPosition, regionId: 'grove_01' });
  await os.joinRoom('r_lock', { role: 'client', hostPeerId: 'h_lock', initialPosition, regionId: 'grove_01' });
  await assert.rejects(
    () => bs.joinRoom('r_lock', { role: 'client', hostPeerId: 'h_lock', initialPosition, regionId: 'grove_01', joinTimeoutMs: 1200 }),
    /digest_mismatch|incompatible|POLICY_VIOLATION/i
  );
  assert.equal(bs.plantDevelopmentAgreement(), null);
  await flush();
  host.update();
  await flush();
  guest.update();
  optOutGuest.update();

  const hostStatus = host.plants().getDevelopmentStatus();
  const guestStatus = guest.plants().getDevelopmentStatus();
  assert.equal(hostStatus.active, true);
  assert.equal(Object.isFrozen(hostStatus.agreement), true);
  assert.deepEqual(hostStatus.agreement, hs.plantDevelopmentAgreement());
  assert.equal(guestStatus.mirrored, true);
  assert.equal(guestStatus.reason, 'remote_mirrored');
  assert.deepEqual(guestStatus.agreement, gs.plantDevelopmentAgreement());
  assert.equal(host.rowBySpecies('maple').devStageIndex, 2);
  assert.equal(guest.rowBySpecies('maple').devStageIndex, 2);
  assert.equal(
    guest.rowBySpecies('maple').plant.development.shapeSeed,
    host.rowBySpecies('maple').plant.development.shapeSeed
  );

  // Explicit negotiated:false stays disabled even when session negotiated.
  assert.equal(optOutGuest.plants().isRemoteDevelopmentActive(), false);
  assert.equal(optOutGuest.plants().getDevelopmentStatus().reason, 'unnegotiated_room');
  assert.equal(optOutGuest.rowBySpecies('maple').plant.development, undefined);

  // Crafted scene with development injected into unnegotiated spoofGuest is dropped.
  const lockedPub = host.plants().publicScene();
  spoofGuest.plants().receiveScene(structuredClone({ ...lockedPub, worldId: spoofPub.worldId, seedKey: spoofPub.seedKey }));
  assert.equal(spoofGuest.plants().remote.development, null);
  assert.equal(spoofGuest.plants().getDevelopmentStatus().reason, 'unnegotiated_room');

  // Host whose local PlantWorld digest/version disagrees with session agreement fails closed.
  const driftHub = createTransportHub();
  const driftHost = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    plants: { development: makeDev() },
  });
  const dh = attachSession(t, driftHost, driftHub, {
    peerId: 'dh', actorId: 'ada', plantDevelopment: { version: 1, digest: digestB },
  });
  await dh.joinRoom('r_drift', { role: 'host', initialPosition, regionId: 'grove_01', locked: true });
  driftHost.update();
  assert.equal(driftHost.plants().isDevelopmentActive(), false);
  assert.equal(driftHost.plants().getDevelopmentStatus().reason, 'agreement_digest_mismatch');
  assert.equal(driftHost.plants().getDevelopmentStatus().ok, false);
  assert.equal(Object.hasOwn(driftHost.plants().publicScene(), 'development'), false);
});

test('reconnect with same digest restores stage mirror; cross-epoch and hostile agreements clear and fail closed', async (t) => {
  const initialPosition = { x: 4, y: 0, z: 4.6 };
  const makeDev = (extra = {}) => ({
    version: 1,
    originSec: ORIGIN_SEC,
    profiles: { maple: MAPLE_SPEC },
    ...extra,
  });
  const probe = makeHarness(t, { plants: { development: makeDev() } });
  const digestA = probe.plants().getDevelopmentStatus().digest;

  const hub = createTransportHub();
  const host = makeHarness(t, {
    startSec: ORIGIN_SEC + 2 * SECONDS_PER_DAY,
    plants: { development: makeDev() },
  });
  const guest = makeHarness(t, {
    worldId: GUEST_SOLO_WORLD_ID,
    plants: { development: makeDev() },
  });
  const hs = attachSession(t, host, hub, {
    peerId: 'h_rec', actorId: 'ada', plantDevelopment: { version: 1, digest: digestA },
  });
  const gs = attachSession(t, guest, hub, {
    peerId: 'g_rec', actorId: 'bea', plantDevelopment: { version: 1, digest: digestA },
  });
  await hs.joinRoom('r_rec', { role: 'host', initialPosition, regionId: 'grove_01', locked: true });
  await gs.joinRoom('r_rec', { role: 'client', hostPeerId: 'h_rec', initialPosition, regionId: 'grove_01' });
  await flush();
  host.update();
  await flush();
  guest.update();

  const initialEpoch = hs.plantDevelopmentAgreement().epoch;
  const initialShape = guest.rowBySpecies('maple').plant.development.shapeSeed;
  const initialRowRef = guest.rowBySpecies('maple');
  assert.equal(guest.rowBySpecies('maple').devStageIndex, 2);

  // Same-connection snapshot-barrier syncRoom (no disconnect, same epoch) does NOT clear plants.
  guest.game.atomicWorld.syncRoom();
  assert.equal(guest.rowBySpecies('maple'), initialRowRef);

  // Disconnect: agreement drops to null; stage mirror is immediately evicted.
  hub.dropPeer('g_rec');
  hs._handleClientLeaveOrDropOnHost('g_rec', true);
  assert.equal(gs.plantDevelopmentAgreement(), null);
  guest.update();
  assert.equal(guest.plants().isRemoteDevelopmentActive(), false);
  assert.equal(guest.plants().getDevelopmentStatus().reason, 'unnegotiated_room');
  assert.equal(guest.rowBySpecies('maple').plant.development, undefined);
  assert.equal(guest.rowBySpecies('maple').devStageIndex, undefined);

  // Reconnect with same digest and unchanged host portScene -> restores stage 2 & shapeSeed.
  hub.reconnectPeer('g_rec');
  await flush(16);
  assert.ok(gs.plantDevelopmentAgreement());
  assert.equal(gs.plantDevelopmentAgreement().epoch, initialEpoch);
  guest.update();
  assert.equal(guest.plants().isRemoteDevelopmentActive(), true);
  assert.equal(guest.rowBySpecies('maple').devStageIndex, 2);
  assert.equal(guest.rowBySpecies('maple').plant.development.shapeSeed, initialShape);

  // Direct plants.update() path (without connectAtomicWorld) also recovers when portScene is unchanged.
  hub.dropPeer('g_rec');
  hs._handleClientLeaveOrDropOnHost('g_rec', true);
  guest.plants().update(guest.hero);
  assert.equal(guest.plants().remote.development, null);
  assert.equal(guest.rowBySpecies('maple').devStageIndex, undefined);
  hub.reconnectPeer('g_rec');
  await flush(16);
  guest.plants().update(guest.hero);
  assert.equal(guest.rowBySpecies('maple').devStageIndex, 2);
  assert.equal(guest.rowBySpecies('maple').plant.development.shapeSeed, initialShape);

  // Cross-epoch switch on the same session object & same roomId clears both host and guest.
  const stalePub = structuredClone(host.plants().publicScene());
  await gs.leaveRoom();
  await hs.leaveRoom();
  await hs.joinRoom('r_rec', { role: 'host', initialPosition, regionId: 'grove_01', locked: true });
  const nextEpoch = hs.plantDevelopmentAgreement().epoch;
  assert.notEqual(nextEpoch, initialEpoch);
  const hostRowsBeforeSync = host.plants().rows.size;
  assert.ok(hostRowsBeforeSync > 0);
  host.game.atomicWorld.syncRoom();
  assert.equal(host.plants().rows.size, 0, 'Host epoch change must clear stale plant rows');

  // Guest with stale e1 remote record fails closed when session advances to e2.
  await gs.joinRoom('r_rec', { role: 'client', hostPeerId: 'h_rec', initialPosition, regionId: 'grove_01' });
  await flush();
  guest.game.atomicWorld.syncRoom();
  assert.equal(guest.plants().rows.size, 0, 'Guest epoch change must clear stale plant rows');
  host.update();
  await flush();
  guest.update();
  assert.equal(guest.rowBySpecies('maple').devStageIndex, 2);
  assert.equal(guest.plants().getDevelopmentStatus().agreement.epoch, nextEpoch);

  // Verify stale agreementKey is rejected by remoteDevelopmentCheck.
  const staleCheck = guest.plants().remoteDevelopmentCheck({
    version: 1,
    digest: digestA,
    stages: new Map(),
    agreementKey: JSON.stringify([WORLD_ID, 'r_rec', initialEpoch, 1, digestA]),
  });
  assert.equal(staleCheck.mirrored, false);
  assert.equal(staleCheck.reason, 'agreement_epoch_mismatch');

  // Hostile plantDevelopmentAgreement() return values & getter guards.
  let getterHits = 0;
  const getterAgr = { worldId: WORLD_ID, roomId: 'r_h', epoch: 'e1', version: 1 };
  Object.defineProperty(getterAgr, 'digest', {
    enumerable: true,
    get() { getterHits += 1; return digestA; },
  });
  const hostileCases = [
    ['throws', () => { throw new Error('boom'); }],
    ['promise', () => Promise.reject(new Error('async_rejected'))],
    ['short_digest', () => ({ worldId: WORLD_ID, roomId: 'r_h', epoch: 'e1', version: 1, digest: 'deadbeef' })],
    ['upper_digest', () => ({ worldId: WORLD_ID, roomId: 'r_h', epoch: 'e1', version: 1, digest: digestA.toUpperCase() })],
    ['extra_key', () => ({ worldId: WORLD_ID, roomId: 'r_h', epoch: 'e1', version: 1, digest: digestA, extra: 1 })],
    ['wrong_room', () => ({ worldId: WORLD_ID, roomId: 'other', epoch: 'e1', version: 1, digest: digestA })],
    ['wrong_world', () => ({ worldId: 'other_world', roomId: 'r_h', epoch: 'e1', version: 1, digest: digestA })],
    ['getter', () => getterAgr],
  ];
  for (const [label, fn] of hostileCases) {
    const h = makeHarness(t, { plants: { development: makeDev() } });
    h.game.multiplayerRuntime = {
      session: { roomId: 'r_h', role: 'host', worldDescriptor: { worldId: WORLD_ID }, plantDevelopmentAgreement: fn },
    };
    const st = h.plants().getDevelopmentStatus();
    assert.equal(st.active, false, label);
    assert.equal(st.ok, false, label);
    assert.equal(st.reason, 'invalid_development_agreement', label);
  }
  assert.equal(getterHits, 0, 'Must never invoke accessor getter on agreement');

  // AtomicWorld.receiveScene must not invoke an accessor getter on scene.plants.
  let plantsGetterHits = 0;
  const badScene = { slots: [], active: null };
  Object.defineProperty(badScene, 'plants', {
    enumerable: true,
    get() { plantsGetterHits += 1; return stalePub; },
  });
  guest.game.atomicWorld.receiveScene(badScene);
  assert.equal(plantsGetterHits, 0);
});

test('plants.nearbyActors: default brush merge, hero preservation, deduplication, 4-field guard, tier caps, and custom brushes precedence', (t) => {
  const calls = [];
  let getterHits = 0;
  const badGetterActor = { key: 'getter_actor', position: { x: 4, y: 0, z: 5 }, domainId: 0 };
  Object.defineProperty(badGetterActor, 'floorId', {
    enumerable: true,
    get() { getterHits += 1; return 0; },
  });

  const makeActor = (key, x, z, domainId = 0, floorId = 0) => ({
    key,
    position: { x, y: 0, z },
    domainId,
    floorId,
  });

  const actorRows = [
    // Duplicate of hero 'ada' and duplicate of 'boar_1' must not double-count.
    makeActor('ada', 4.1, 4.6),
    makeActor('boar_1', 5.0, 4.6),
    makeActor('boar_1', 5.0, 4.6),
    makeActor('boar_2', 5.5, 4.6),
    makeActor('boar_3', 6.0, 4.6),
    makeActor('boar_4', 6.5, 4.6),
    makeActor('boar_5', 7.0, 4.6),
    makeActor('boar_6', 7.5, 4.6),
    makeActor('boar_7', 8.0, 4.6),
    makeActor('boar_8', 8.5, 4.6),
    // Wrong domain & wrong floor must be skipped.
    makeActor('indoor_npc', 4.2, 4.6, 1, 0),
    makeActor('upstairs_npc', 4.2, 4.6, 0, 1),
    // Extra snapshot field must be rejected (no full population snapshot leakage).
    { key: 'snapshot_leak', position: { x: 4.1, y: 0, z: 4.6 }, domainId: 0, floorId: 0, hp: 50 },
    badGetterActor,
  ];

  // Test LOW=2, MEDIUM=4, HIGH=8 capacities with hero always preserved first.
  for (const [tier, expectedCap] of [['LOW', 2], ['MEDIUM', 4], ['HIGH', 8]]) {
    calls.length = 0;
    const h = makeHarness(t, {
      heroPos: [4, 0, 4.6],
      heroExtra: { brushRadiusM: 0.9, brushStrength01: 0.75 },
      plants: {
        hybrid: { enabled: true, tier },
        nearbyActors: (query) => {
          calls.push(query);
          return actorRows;
        },
      },
    });
    h.update();
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].center, { x: 4, y: 0, z: 4.6 });
    assert.equal(calls[0].domainId, 0);
    assert.equal(calls[0].floorId, 0);
    assert.ok(calls[0].limit >= 1 && calls[0].limit <= 64);

    const stats = h.plants().batch.stats;
    assert.equal(stats.brushCapacity, expectedCap);
    assert.equal(stats.activeBrushes, expectedCap);
    assert.equal(stats.brushKeys[0], 'ada', 'Hero default brush must be kept first');
    assert.equal(new Set(stats.brushKeys).size, stats.brushKeys.length, 'No duplicate brush keys');
    assert.equal(stats.brushKeys.includes('indoor_npc'), false);
    assert.equal(stats.brushKeys.includes('upstairs_npc'), false);
    assert.equal(stats.brushKeys.includes('snapshot_leak'), false);
    assert.equal(stats.brushKeys.includes('getter_actor'), false);

    // Hero custom radius/strength preserved (not overwritten by nearbyActors default).
    const collected = h.plants().collectBrushes(h.hero, h.hero.position);
    const heroBrushes = collected.filter((b) => b.key === 'ada');
    assert.equal(heroBrushes.length, 1);
    assert.equal(heroBrushes[0].radiusM, 0.9);
    assert.equal(heroBrushes[0].strength01, 0.75);
  }
  assert.equal(getterHits, 0, 'Must never invoke getter on nearbyActors entry');

  // Custom brushes callback keeps strict priority: nearbyActors is NOT called.
  let nearbyCalledWithCustom = 0;
  const custom = makeHarness(t, {
    plants: {
      hybrid: { enabled: true, tier: 'HIGH' },
      brushes: () => [{ key: 'only_custom', position: { x: 4, y: 0, z: 4.6 }, radiusM: 0.8, strength01: 1 }],
      nearbyActors: () => { nearbyCalledWithCustom += 1; return [makeActor('ignored', 4.1, 4.6)]; },
    },
  });
  custom.update();
  assert.equal(nearbyCalledWithCustom, 0);
  assert.deepEqual(custom.plants().batch.stats.brushKeys, ['only_custom']);

  // Throwing or Promise-returning nearbyActors preserves hero default brush without crashing.
  for (const fn of [
    () => { throw new Error('nearby_boom'); },
    () => Promise.reject(new Error('nearby_async')),
    () => ({ not: 'an_array' }),
  ]) {
    const faulty = makeHarness(t, {
      plants: { hybrid: { enabled: true, tier: 'HIGH' }, nearbyActors: fn },
    });
    faulty.update();
    assert.deepEqual(faulty.plants().batch.stats.brushKeys, ['ada']);
  }

  // Legacy (non-hybrid) mode without custom brushes does not call nearbyActors.
  let legacyCalls = 0;
  const legacy = makeHarness(t, {
    plants: { nearbyActors: () => { legacyCalls += 1; return []; } },
  });
  legacy.update();
  assert.equal(legacyCalls, 0);

  // dispose() clears nearbyActorsProvider reference.
  legacy.plants().dispose();
  assert.equal(legacy.plants().nearbyActorsProvider, null);
});

test('SpatialEvidence invalidates on solid plant stage change and unmount; harvest source survives stage transition', (t) => {
  const activePaths = new Map();
  const h = makeHarness(t, {
    withSpatialEvidence: true,
    activePaths,
    plants: {
      development: {
        version: 1,
        originSec: ORIGIN_SEC,
        profiles: { maple: MAPLE_SPEC, yarrow: YARROW_SPEC },
      },
    },
  });
  const reasons = [];
  h.spatialEvidence.subscribe((ev) => reasons.push(ev));
  h.update();
  const revAfterMount = h.spatialEvidence.getRevision();
  reasons.length = 0;

  // Register a tracked path at current revision.
  activePaths.set('npc_walker', {
    spatialRevision: revAfterMount,
    domainId: 0,
    floorId: 0,
    waypoints: [{ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }],
  });

  // Advance by 0.5 day -> yarrow advances (passable, 0 colliders), maple stays at stage 0.
  h.worldClock.advanceBy(YARROW_SPEC.secondsPerAge, 'exploration');
  h.update();
  assert.equal(h.rowBySpecies('yarrow').devStageIndex, 1);
  assert.equal(h.rowBySpecies('maple').devStageIndex, 0);
  assert.equal(reasons.length, 0, 'Passable plant stage change must not trigger spatial invalidation');

  // Gather maple partially (requiresCut, durability 3 -> 2) before stage transition.
  const mapleRow = h.rowBySpecies('maple');
  h.hero.position.copy(mapleRow.host.contact);
  const beforeSource = mapleRow.source;
  const beforeShape = mapleRow.plant.development.shapeSeed;
  const pick = h.plants().nearest(h.hero);
  assert.ok(pick);
  const chopRes = h.game.atomicWorld.request('ada', pick.intent);
  assert.equal(chopRes.ok, true);
  assert.equal(mapleRow.source.inspect(mapleRow.plant.id, 'crop').durability, 2);

  // Advance another 0.5 day -> maple transitions stage 0 -> 1 (solid colliders swapped).
  h.worldClock.advanceBy(MAPLE_SPEC.secondsPerAge - YARROW_SPEC.secondsPerAge, 'exploration');
  h.update();
  assert.equal(h.rowBySpecies('maple').devStageIndex, 1);
  assert.ok(reasons.some((e) => e.reason === 'plant_stage_changed'));
  assert.ok(h.spatialEvidence.getRevision() > revAfterMount);
  assert.equal(activePaths.has('npc_walker'), false, 'Stale path must be pruned on plant_stage_changed');

  // Source identity, shapeSeed, and partial chop durability preserved across growth.
  assert.equal(h.rowBySpecies('maple').source, beforeSource);
  assert.equal(h.rowBySpecies('maple').plant.development.shapeSeed, beforeShape);
  assert.equal(h.rowBySpecies('maple').source.inspect(mapleRow.plant.id, 'crop').durability, 2);

  // Unloading chunk emits a single batched plant_unmounted invalidation.
  reasons.length = 0;
  h.loadedChunks.clear();
  h.update();
  assert.equal(reasons.filter((e) => e.reason === 'plant_unmounted').length, 1);
});
