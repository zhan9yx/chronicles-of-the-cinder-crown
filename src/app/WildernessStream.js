import { createSettlementTopology } from '../world/topology/SettlementTopology.js';
import { worldSight } from './WorldSight.js';
import { families } from '../ai/ecology/FamilyCatalog.js';
import { terrain } from '../world/placement/PlacementCandidates.js';
import { knownFoodFromSites } from '../world/placement/SiteSubjects.js';
import { motionTerrain } from '../core/creature_motion/MotionTerrain.js';
import { FamilyRuntime } from './FamilyRuntime.js';
import { worldRegistry } from '../content/world_registry/index.js';
import { catalogLoadout } from '../ai/ecology/MoveRepertoire.js';
import { canPursue,planRegion } from '../world/topology/WildernessPlanner.js';
import { CampSimulation } from '../ai/ecology/CampSimulation.js';
import { rollCamp } from '../ai/ecology/VariantSpawner.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';
import { buildSlimeExemplar } from '../core/creature_motion/SlimeExemplar.js';

const distance = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const plainPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.z)
  ? { x: p.x, y: Number.isFinite(p.y) ? p.y : 0, z: p.z } : null;
const names = {
  goblin_scavenger:'地精拾荒者',mossback_bear:'苔背熊',skeleton_warden:'守墓骷髅',
  lizardfolk_stalker:'蜥人猎手',mire_slime:'泥沼史莱姆',
};
const skins = {goblin_scavenger:'goblin_iron_raider',skeleton_warden:'sunken_crypt_skeleton_guard',
  mossback_bear:'bear',lizardfolk_stalker:'lizardfolk'};
const keyedRoll = seed=>key=>{
  let h = 2166136261;
  for (const c of seed+'/'+key) h = Math.imul(h ^ c.charCodeAt(0),16777619);
  h = Math.imul(h ^ h>>>16,0x7feb352d);
  return ((h ^ h>>>15)>>>0)/4294967296;
};

export function terrainAt(graph,p) {
  const s = graph.sampleMacro(p.x,p.z);
  // Lightweight custom graphs may omit flags for dry land. A missing biome or
  // height remains ineligible, and a sampled road always wins over a camp.
  const point=terrain({isWater:false,isLava:false,cliffiness:0,waterY:-1e4,...s});
  if (!point) return {walkable:false};
  return {...point,walkable:point.walkable && !(point.roadFactor>0.1 || point.anchorId)};
}

// Match macro biomes to the behaviour table without changing existing terrain keys or seed IDs.
const campTerrain={frost:'alpine_mountain',alpine_pine_ridge:'alpine_mountain',autumn_oak_wood:'forest',
  grassland:'alluvial_plain',highland_meadow:'rolling_hills',river_gorge:'river_network'};

function gameLowTide(game) {
  return game.worldClock.getHourOfDayFloat()%12 < 3;
}

function topologyFor(graph) {
  const sites = graph.getMacroSettlementPlacements?.() ?? [];
  return createSettlementTopology({
    fixed:graph.getHubTopology?.() ?? graph.fixedCoreHubs,
    secondary:[...(sites.mediumTowns ?? []),...(sites.neutralEnclaves ?? [])],
    frontier:sites.smallVillages ?? [],roads:(graph.roads ?? []).filter(r=>r.points?.length>1),
  });
}

export class WildernessStream {
  constructor(game,ports = {}) {
    this.game = game;
    this.graph = game.worldDirector?.macroGraph ?? game.macroGraph;
    this.ports = ports;
    this.roll = ports.roll ?? keyedRoll(game.seed);
    this.mounted = new Set();
    this.dormant = new Map();
    this.entities = new Map();
    this.awaitingVisual = new Set();
    this.goals = new Map();
    this.sites = new Map();
    this.siteRegions = new Map();
    this.siteKey = null;
    this.lastFrame = null;
    this.foodEnabled = ports.observeFood !== false && (ports.siteGeneration?.enabled === true ||
      ports.sharePlantFood === true || typeof ports.siteFoodSource === 'function');
    const species=ports.species ?? families.residents;
    this.species=species;
    const familyPorts = this.foodEnabled && typeof ports.wildActorPos === 'function'
      ? { ...ports, observeWild: id => [...(ports.observeWild?.(id) ?? []), ...this.foodCuesFor(id, ports.wildActorPos(id), 24)] }
      : ports;
    this.population=new FamilyRuntime(familyPorts,this.roll);
    this.loadouts=ports.loadouts ?? ((id,biome,tier,actor)=>catalogLoadout(species[id],biome,tier,actor,this.roll));
    this.camps = new CampSimulation({roll:this.roll,species,loadouts:this.loadouts,
      duties:ports.species?undefined:this.population.duties.bind(this.population),
      ready:(id,skill)=>game.unifiedWorld?.battle?.ready(id,skill) ?? true,
      observe:id=>{
        const cues=this.players.filter(p=>p.alive).map(p=>({kind:'sight',sourceId:p.actorId,origin:p.pos,simMs:this.simMs,
          crouch:p.stealth,occlusion:!worldSight(game,this.entities.get(id)?.unit.position,p.pos,ports.visible)}));
        if (this.foodEnabled) {
          const pos=this.entities.get(id)?.unit.position;
          if (pos) cues.push(...this.foodCuesFor(id,pos,12));
        }
        return cues;
      },
    });
  }

  stream(pos) {
    if (!this.graph?.sampleMacro) return;
    const tile = v=>Math.floor(v/250), x=tile(pos.x), z=tile(pos.z);
    const tide=this.ports.tide?.() ?? {isLowTide:gameLowTide(this.game)};
    this.highTide=tide.isLowTide===false || (tide.phase ?? tide)==='high';
    const key = [x,z,tide.isLowTide ?? tide.phase ?? tide].join(',');
    const wantSites = this.ports.siteGeneration?.enabled === true;
    const campsStale = this.key!==key;
    const sitesStale = wantSites && this.siteKey!==key;
    if (!campsStale && !sitesStale) return;
    this.key = key;
    this.topology ??= this.ports.topology ?? topologyFor(this.graph);
    const samples=new Map();
    const sampleTerrain=p=>{
      const key=p.x+'/'+p.z;
      if (!samples.has(key)) samples.set(key,terrainAt(this.graph,p));
      return samples.get(key);
    };
    if (campsStale) {
    const spawns = [];
    for (let i=x-1;i<=x+1;i++) for (let j=z-1;j<=z+1;j++) {
      const region = {regionId:'outer/'+i+'/'+j,min:{x:i*250,y:0,z:j*250},max:{x:(i+1)*250,y:0,z:(j+1)*250}};
      spawns.push(...planRegion({region,topology:this.topology,roll:this.roll,
        sampleTerrain,tide,
        densityByRing:this.ports.densityByRing ?? {R1:0.15,R2:3,R3:7}}));
    }
    const wanted = new Set(spawns.map(s=>s.campId));
    for (const id of this.mounted) if (!wanted.has(id)) {
      this.dormant.set(id,this.camps.unmount(id));
      this.mounted.delete(id);
    }
    const claimed = this.camps.serialize().data.lords.map(l=>l.family);
    for (const s of spawns) if (!this.mounted.has(s.campId)) {
      let roster = this.dormant.get(s.campId);
      if (!roster) {
        const opts = {roll:this.roll,species:this.ports.species??families.camps,loadouts:this.loadouts,
          tierWeights:this.ports.tierWeights,worldRarity:{claimedWorldUniques:claimed}};
        if (!this.ports.species) s.biomeId=campTerrain[s.biomeId]??s.biomeId;
        roster = rollCamp(s,opts);
        if (!roster.actors.length && !roster.claims.length) continue;
        if (roster.claims.length) {
          opts.worldRarity.approvedClaims = roster.claims;
          roster = rollCamp(s,opts);
          claimed.push(...roster.appearances.filter(a=>a.tier===4).map(a=>a.speciesId));
        }
        // Use validated, dry interior points for the family's daily activity.
        // A content provider can replace these with actual scenery anchors.
        const family=roster.appearances[0]?.speciesId;
        const anchors=this.ports.campAnchors?.(s,family) ?? this.campsites(family,s);
        for (const a of anchors) {
          const site=sampleTerrain(a.pos);
          if (distance(a.pos,s.center)>s.radiusM-2 || !site.walkable || site.slope>0.35 ||
              !this.allowed(s.center,a.pos)) continue;
          s.anchors.push({...a,pos:{...a.pos,y:site.heightM}});
        }
        for (const [i,a] of roster.actors.entries()) {
          const angle = i*2*Math.PI/roster.actors.length;
          a.pos.x+=3*Math.cos(angle);
          a.pos.z+=3*Math.sin(angle);
          a.pos.y=terrainAt(this.graph,a.pos).heightM;
        }
      }
      this.camps.mount(s,roster);
      this.dormant.delete(s.campId);
      this.mounted.add(s.campId);
    }
    }
    if (sitesStale) this.streamSites(x,z,tide,sampleTerrain,key);
  }

  siteWorldId() {
    return this.ports.worldId ?? this.ports.siteGeneration?.worldId ?? this.game.activeWorldId ?? 'local';
  }

  streamSites(x,z,tide,sampleTerrain,key) {
    this.siteKey = key;
    const domainId = Number.isInteger(this.ports.domainId) ? this.ports.domainId : 0;
    const floorId = Number.isInteger(this.ports.floorId) ? this.ports.floorId : 0;
    const genCfg = this.ports.siteGeneration;
    const generation = {
      ...genCfg,
      worldId: genCfg.worldId ?? this.siteWorldId(),
      worldSeed: genCfg.worldSeed ?? String(this.game.seed ?? ''),
    };
    const nextSites = new Map();
    const nextRegions = new Map();
    const rawSample = p => {
      const base = this.graph.sampleMacro(p.x, p.z);
      const point = sampleTerrain(p);
      return Number.isFinite(base?.moisture01) ? { ...point, moisture01: base.moisture01 } : point;
    };
    const sampler = typeof genCfg.sampleTerrain === 'function' ? genCfg.sampleTerrain : rawSample;
    for (let i=x-1;i<=x+1;i++) for (let j=z-1;j<=z+1;j++) {
      const region = {
        regionId: 'outer/'+i+'/'+j, domainId, floorId,
        min: { x: i*250, y: 0, z: j*250 }, max: { x: (i+1)*250, y: 0, z: (j+1)*250 },
      };
      const planned = planRegion({ region, topology: this.topology, sampleTerrain: sampler, tide, generation });
      for (const site of planned) {
        if (nextSites.has(site.siteId)) continue;
        nextSites.set(site.siteId, site);
        const rKey = site.regionKey.encoded;
        if (!nextRegions.has(rKey)) nextRegions.set(rKey, new Set());
        nextRegions.get(rKey).add(site.siteId);
      }
    }
    for (const [id, prev] of this.sites) if (!nextSites.has(id)) this.ports.onSiteUnmount?.(prev);
    for (const [id, site] of nextSites) if (!this.sites.has(id)) this.ports.onSiteMount?.(site);
    this.sites = nextSites;
    this.siteRegions = nextRegions;
  }

  clearSites() {
    for (const site of this.sites.values()) this.ports.onSiteUnmount?.(site);
    this.sites.clear();
    this.siteRegions.clear();
    this.siteKey = null;
  }

  subjectFor(idOrKey,context={}) {
    if (this.disposed || typeof idOrKey !== 'string' || !idOrKey.trim()) return null;
    const live = this.game.atomicWorld?.plants?.subjectFor?.(idOrKey, context);
    if (live && live.ok !== false) return live;
    const direct = this.sites.get(idOrKey);
    if (direct?.subject) return direct.subject;
    for (const site of this.sites.values()) if (site.subject?.key === idOrKey) return site.subject;
    return null;
  }

  nearbyFood(origin,options={}) {
    const pt = !this.disposed ? plainPoint(origin) : null;
    if (!pt) return Object.freeze({ entries: Object.freeze([]), known: Object.freeze([]), cues: Object.freeze([]) });
    const maxDistanceM = options.maxDistanceM ?? 24;
    const domainId = options.domainId ?? (Number.isInteger(this.ports.domainId) ? this.ports.domainId : undefined);
    const floorId = options.floorId ?? (Number.isInteger(this.ports.floorId) ? this.ports.floorId : undefined);
    const candidates = [];
    const suppressedKeys = new Set();
    const plants = this.game.atomicWorld?.plants;
    if (plants && typeof plants.foodCandidates === 'function') {
      const live = plants.foodCandidates(pt, { ...options, maxDistanceM, domainId, floorId });
      for (const entry of live.candidates) candidates.push(entry);
      for (const key of live.suppressedKeys) suppressedKeys.add(key);
    }
    if (typeof this.ports.siteFoodSource === 'function') {
      const extra = this.ports.siteFoodSource(pt, options);
      if (extra) for (const entry of extra) candidates.push(entry);
    }
    for (const site of this.sites.values()) {
      if (distance(pt, site.center) <= maxDistanceM) {
        candidates.push({ subject: site.subject, position: site.center, owned: site.owned, ownerId: site.ownerId });
      }
    }
    const res = knownFoodFromSites(candidates, {
      origin: pt,
      maxDistanceM,
      domainId,
      floorId,
      frame: options.frame ?? this.lastFrame ?? undefined,
      simMs: options.simMs ?? this.simMs,
      observedAt: options.observedAt,
      expiresAt: options.expiresAt,
      ttlSec: options.ttlSec,
      canSee: options.canSee,
      suppressedKeys,
    });
    return res?.ok === false
      ? Object.freeze({ entries: Object.freeze([]), known: Object.freeze([]), cues: Object.freeze([]) })
      : res;
  }

  foodCuesFor(actorId,origin,maxDistanceM) {
    const pt = !this.disposed ? plainPoint(origin) : null;
    if (!pt) return [];
    const canSee = p => worldSight(this.game, pt, p, this.ports.visible);
    return [...this.nearbyFood(pt, { maxDistanceM, frame: this.lastFrame, simMs: this.simMs, canSee }).cues];
  }

  campsites(family,s) {
    const spec=this.species[family];
    const kinds=new Set(Object.values(spec?.phaseSlots ?? {}).map(([,primary,fallback])=>
      ['spring','shallows'].includes(primary)?fallback:primary));
    const missing=[...kinds].filter(k=>!s.anchors.some(a=>a.kind===k)).sort();
    return missing.map((kind,i)=>{
      const angle=(i+0.5)*2*Math.PI/missing.length;
      return {kind,id:s.campId+':'+kind,slots:s.capacity,roofed:['den','alcove'].includes(kind),
        pos:{x:s.center.x+5*Math.cos(angle),z:s.center.z+5*Math.sin(angle)}};
    });
  }

  spawn(a) {
    const g=this.game, look=a.appearance, species=look.speciesId;
    const unit = this.ports.makeMonster?.(a) ?? createCharacter({id:a.actorId,name:names[species] ?? worldRegistry.get(species)?.nameZh ?? species,
      classId:({HEALER:'cleric',CC:'wizard'})[a.role] ?? 'fighter',level:1+look.tier,
      faction:'hostile',position:{...a.pos}});
    Object.assign(unit,{id:a.actorId,monsterSpeciesId:species,role:a.role,campId:a.campId,parts:a.parts,brokenParts:a.brokenParts,
      availableActions:a.availableActions,equippedIds:a.equippedIds,monsterAppearance:look});
    g._primeUnitV10CombatStats?.(unit);
    unit.hp = Math.max(1,Math.round(unit.maxHp*a.hpRatio));
    const ent = g._spawnUnitEntity(unit,{kind:'camp_resident',archetype:skins[species] ?? species});
    const catalog=g.worldDirector?.packWorldHydrator;
    const deferred=catalog?.loadFamilyEntries && !this.ports.buildMonster &&
      !this.ports.resolveFamily && !this.ports.familyEntries && families.profiles[species];
    if (deferred) {
      this.awaitingVisual.add(a.actorId);
      this.requestModels(catalog,a.actorId);
    }
    const visual = this.ports.buildMonster?.(look) ?? (deferred?null:this.population.visual(look,1)) ??
      (species==='mire_slime'?buildSlimeExemplar({
      lodLevel:1,channels:g.worldDirector?.packWorldHydrator?.assetRuntime?.materials,
      phase:this.roll(a.actorId+'/phase')*Math.PI*2,
      gelColor:{frost:0x80bdea,volcanic:0xcb614a,swamp:0x77ae58,coastal:0x4daac6}[look.biomeId],
    }):null);
    if (visual) this.attachVisual(ent,visual);
    this.entities.set(a.actorId,ent);
    this.dirty=true;
  }

  requestModels(catalog,actorId) {
    if (this.modelSource===catalog && this.loadingModels) return;
    this.modelSource=catalog;
    this.modelsReady=false;
    const pending=catalog.loadFamilyEntries().then(entries=>{
      if (this.disposed || this.loadingModels!==pending) return;
      if (catalog!==this.game.worldDirector?.packWorldHydrator || !entries.length) {
        this.loadingModels=null;
        return;
      }
      this.population.installVisuals(entries,this.ports.familyChannels??catalog.assetRuntime?.materials);
      this.modelsReady=true;
    }).catch(error=>{
      if (this.disposed || this.loadingModels!==pending) return;
      this.loadingModels=null;
      this.ports.onFamilyGap?.(actorId,error.message);
    });
    this.loadingModels=pending;
  }

  attachVisual(ent,visual) {
    const g=this.game;
    ent.campVisual?.dispose();
    ent.campVisual?.group.removeFromParent();
    ent.motionTerrain=null;
    for (const child of ent.mesh.children) if (child!==ent.ringMesh) child.visible=false;
    ent.mesh.add(visual.group);
    visual.group.traverse(n=>{n.userData.entity=ent;});
    ent.campVisual = visual;
    if (visual.motionFit) ent.motionTerrain=motionTerrain(visual.group,(x,z)=>{
      if (g.worldDirector?.getWalkableY) return g.worldDirector.getWalkableY(x,z);
      const plane=this.graph?.sampleMacro?.(x,z);
      return plane?.walkableY??plane?.height;
    });
  }

  remove(id) {
    const ent=this.entities.get(id), g=this.game;
    ent.campVisual?.dispose();
    ent.mesh.removeFromParent();
    ent.ringMesh?.geometry.dispose();
    ent.ringMesh?.material.dispose();
    const index=g.worldEntities.indexOf(ent);
    if (index>=0) g.worldEntities.splice(index,1);
    if (g.hoveredEntity===ent) g.hoveredEntity=null;
    this.entities.delete(id);
    this.awaitingVisual.delete(id);
    this.goals.delete(id);
    this.dirty=true;
  }

  refresh() {
    if (this.dirty) this.game._rebuildInteractableCache?.();
    this.dirty=false;
  }

  engage(unit,from) {
    if (!this.entities.has(unit.id) || !this.allowed(unit.position,from)) return false;
    for (const e of this.entities.values()) if (e.unit.campId===unit.campId) e.kind='enemy';
    this.offer=null;
    this.game._beginCombatEncounterWithNearby(unit.position,28);
    return this.game.combat.inCombat;
  }

  allowed(from,to) {
    return !this.topology || canPursue(this.topology,from,to);
  }

  hide() {
    this.offer=null;
    this.clearSites();
    for (const id of this.entities.keys()) this.remove(id);
    this.refresh();
  }

  step(frame,players,underground) {
    this.simMs=frame.simMs;
    this.lastFrame=frame;
    this.players=players;
    const g=this.game, pos=players[0].pos;
    if (underground) return this.hide();
    this.stream(pos);
    this.population.step({...frame,highTide:this.highTide},players);
    const visible = new Set();
    for (const a of this.camps.actors(pos,125)) {
      visible.add(a.actorId);
      const existing=this.entities.get(a.actorId);
      if (existing && existing.unit.monsterAppearance.appearanceHash!==a.appearance.appearanceHash)
        this.remove(a.actorId);
      if (!this.entities.has(a.actorId)) this.spawn(a);
    }
    for (const id of this.entities.keys()) if (!visible.has(id)) this.remove(id);
    this.refresh();
    if (!this.mounted.size) { this.offer=null; return; }
    const {decisions}=this.camps.step({...frame,highTide:this.highTide},players);
    const signalling=new Set(decisions.filter(d=>d.kind==='signal').map(d=>this.entities.get(d.actorId)?.unit.campId));
    if (!this.entities.has(this.offer?.actorId) || this.offer.expiresAtMs<=frame.simMs) this.offer=null;
    for (const d of decisions) {
      const e=this.entities.get(d.actorId);
      if (!e) continue;
      if (d.destination && !this.allowed(e.unit.position,d.destination)) d.destination=null;
      this.goals.set(e.id,d);
      if (d.dialogue) this.offer=d.dialogue;
      if (d.engaged && !signalling.has(e.unit.campId) && distance(e.unit.position,pos)<22 &&
          !g.combat.inCombat && this.engage(e.unit,pos)) break;
    }
    if (this.offer && this.lastOffer!==this.offer.expiresAtMs) {
      this.lastOffer=this.offer.expiresAtMs;
      g.hud?.showRegionBanner(this.offer.lineZh,(this.offer.tellZh ?? '')+' [Shift+U] 交涉');
    }
  }

  animate(dt,time,timelines) {
    // Attach at most one visible family per frame. Never capture an actor in
    // a loader callback: the camp can unload or change its roster in flight.
    let canBuild=this.modelsReady && this.awaitingVisual.size>0 &&
      this.modelSource===this.game.worldDirector?.packWorldHydrator;
    for (const [id,e] of this.entities) {
      const d=this.goals.get(id), p=e.unit.position;
      if (canBuild && this.awaitingVisual.has(id) && distance(p,this.game.party[0].position)<95) {
        this.awaitingVisual.delete(id);
        const visual=this.population.visual(e.unit.monsterAppearance,1);
        if (visual) this.attachVisual(e,visual);
        canBuild=false;
      }
      const dest=!this.game.combat.inCombat && d?.destination;
      const active=timelines?.find(t=>t.actorId===id);
      const moving=dest && distance(p,dest)>0.35;
      const startX=p.x,startZ=p.z;
      if (moving) {
        const k=Math.min(1,dt*1.55/distance(p,dest));
        e.mesh.rotation.y=Math.atan2(dest.x-p.x,dest.z-p.z);
        const q={x:p.x+(dest.x-p.x)*k,z:p.z+(dest.z-p.z)*k};
        const site=terrainAt(this.graph,q);
        if (site.walkable && site.slope<0.4) {
          Object.assign(p,q,{y:site.heightM});
          e.mesh.position.copy(p);
        }
      }
      if (moving) this.camps.updatePose(id,p,e.mesh.rotation.y);
      const clip=e.unit.hp<=0?'death':active?.clip ?? (moving?'walk':d?.clip ?? 'idle');
      e.animState=clip==='death'?'dead':clip;
      const h=e.campVisual;
      if (h) {
        const params=active?{actionElapsed:active.elapsedMs/1000,skillId:active.skillId,
          timeline:{startMs:active.startMs,activeAtMs:active.activeAtMs,recoverAtMs:active.recoverAtMs,
            endMs:active.endMs,elapsedMs:active.elapsedMs}}:{activity:d?.activity};
        if (e.motionTerrain) {
          e.motionTerrain(params);
          if (moving && dt>0) params.speedMps=Math.hypot(p.x-startX,p.z-startZ)/dt;
          if (clip==='graze') params.forageTarget=this.ports.forageTarget?.(id,d);
          params.distance=distance(p,this.game.party[0].position);
        }
        h.animate(time,h.availableActions.includes(clip)?clip:'idle',params);
      }
    }
  }

  serialize() { return {population:this.population.serialize(),active:this.camps.serialize(),dormant:[...this.dormant]}; }

  restore(save) {
    if (save.population) this.population.restore(save.population);
    this.camps.restore(save.active);
    this.mounted=new Set(save.active.data.camps.map(c=>c.spawn.campId));
    this.dormant=new Map(save.dormant);
  }

  dispose() {
    this.disposed=true;
    this.lastFrame=null;
    this.hide();
    this.population.dispose();
    this.camps.dispose();
  }
}
