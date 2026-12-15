import { SPECIES, BIOME_MORPHS, validateSpecies } from './SpeciesEcology.js';

const weights = [0.68, 0.19, 0.095, 0.032, 0.003];
const rings = { R0: [], R1: [0], R2: [0, 1, 2], R3: [0, 1, 2, 3, 4] };
const byActor = (a, b) => a.actorId < b.actorId ? -1 : a.actorId > b.actorId ? 1 : 0;
const uniqueIds = ids => [...new Set(ids.filter(id => typeof id === 'string' && id.trim()))].sort();

function limits(spawn) {
  const n = spawn.capacity;
  const caps = [n, Math.floor(n * 0.30), Math.ceil(n / 3), 1, 1];
  return caps.map((cap, t) => rings[spawn.ring]?.includes(t) && spawn.allowedTiers.includes(t) ? cap : 0);
}

function hash(...values) {
  const text = JSON.stringify(values);
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function appearance(actorId, speciesId, biomeId, tier, morphHash, equippedIds) {
  const paletteId = BIOME_MORPHS[biomeId]?.paletteId ?? 'natural';
  return { actorId, speciesId, biomeId, tier, morphHash, paletteId, equippedIds: [...equippedIds],
    appearanceHash: hash(speciesId, biomeId, tier, morphHash, equippedIds) };
}

function occupied(ledger, family) {
  return ledger.claimedWorldUniques?.some(key => key === family || key === 'lord:' + family) ||
    ledger.opportunities?.some(o => o.familyId === family && o.tier === 4 && o.state !== 'available') ||
    ['roaming', 'slain'].includes(ledger.apexCreatureStates?.[family]);
}

export function specialtyFor(spec, tier, actorId) {
  if (tier !== 2 || !spec.specialistRoles.length) return null;
  const index = parseInt(hash(actorId, 'specialist'), 16) % spec.specialistRoles.length;
  return spec.specialistRoles[index];
}

function roleAt(spec, tier, actorId) {
  if (tier >= 3) return 'SUPPORT';
  return ({ heavy: 'TANK', shaman: 'HEALER', mage: 'CC', archer: 'DPS' })[specialtyFor(spec,tier,actorId)] ?? 'DPS';
}

// Legacy definitions keep their original tables. Bound wildlife belongs to a separate population.
export function campEligible(spec,tier) {
  return !spec.family || (spec.family.relation==='hostile' && spec.family.social==='camp' &&
    tier<spec.family.ranks.length);
}

function draw(remaining, u, weights) {
  const total = remaining.reduce((sum, n, t) => sum + (n > 0 ? weights[t] : 0), 0);
  let cursor = u * total;
  for (let t = 0; t < weights.length; t++) {
    if (remaining[t] > 0 && (cursor -= weights[t]) < 0) return t;
  }
  return -1;
}

/**
 * The host binds worldSeed in roll. Collect claims for the whole region batch, then replay
 * with worldRarity.approvedClaims containing the first sorted claim per free family.
 * A pending slot stays empty. The host persists lord:<speciesId> even after death.
 * loadouts resolves socket, tier and body compatibility against the host wearable catalog.
 */
export function rollCamp(spawn, { roll, species = SPECIES, worldRarity = {}, loadouts = () => [], tierWeights = weights }) {
  if (!Array.isArray(tierWeights) || tierWeights.length !== 5 ||
      tierWeights.some(n => !Number.isFinite(n) || n < 0)) throw RangeError('Invalid rarity weights');
  const actors = [], appearances = [], claims = [];
  const { regionId, campId, biomeId, capacity } = spawn;
  const remaining = limits(spawn);
  const campKey = JSON.stringify([regionId, campId]);
  const pool = typeof species === 'string' ? [SPECIES[species]]
    : species.speciesId ? [species] : Object.values(species);
  const candidates = pool.filter(s => !validateSpecies(s).length && campEligible(s,0) && (!s.biomes || s.biomes.includes(biomeId)))
    .sort((a, b) => a.speciesId < b.speciesId ? -1 : a.speciesId > b.speciesId ? 1 : 0);
  if (!candidates.length || !remaining.some(Boolean)) return { actors, appearances, claims };
  const spec = candidates[Math.floor(roll(campKey + '/species') * candidates.length)];
  const { speciesId } = spec;
  for (let t=0;t<remaining.length;t++) if (!campEligible(spec,t)) remaining[t]=0;
  if (occupied(worldRarity, speciesId)) remaining[4] = 0;
  for (let index = 0; index < capacity; index++) {
    const slot = String(index).padStart(8, '0');
    const actorId = 'mob/' + campKey + '/' + slot;
    const tier = draw(remaining, roll(actorId + '/tier'), tierWeights);
    if (tier < 0) break;
    remaining[tier]--;
    if (tier === 4) {
      const claim = JSON.stringify([speciesId, regionId, campId, slot]);
      claims.push(claim);
      const winner = (worldRarity.approvedClaims ?? []).filter(id =>
        id.startsWith('[' + JSON.stringify(speciesId) + ',')).sort()[0];
      if (winner !== claim) continue;
    }
    const morphHash = hash(speciesId, biomeId, BIOME_MORPHS[biomeId]?.morphology ?? [],
      roll(actorId + '/morph'), tier >= 1 ? 'scar' : 'base');
    const equippedIds = uniqueIds(loadouts(speciesId, biomeId, tier, actorId) ?? []);
    actors.push({ actorId, pos: { ...spawn.center }, alive: true, hpRatio: 1,
      role: roleAt(spec, tier, actorId), parts: [...spec.parts].sort(), brokenParts: [],
      equippedIds, availableActions: [...(spec.availableActions ?? ['idle', 'walk', 'attack'])].sort() });
    appearances.push(appearance(actorId, speciesId, biomeId, tier, morphHash, equippedIds));
  }
  return { actors, appearances, claims };
}

// Private camp records carry wins and history separately from the Actor and Appearance seams.
// Process higher tiers first so a vacated specialist slot can be filled on the same day.
export function promoteSurvivors(camp, dayEvent, worldRarity = {}) {
  const next = structuredClone(camp);
  const day = dayEvent.nextDay ?? dayEvent.date?.day;
  const claims = [];
  if (!Number.isSafeInteger(day) || day <= (next.lastDay ?? -1)) return { camp: next, claims };
  next.lastDay = day;
  const remaining = limits(next.spawn ?? next);
  const actors = new Map(next.actors.map(a => [a.actorId, a]));
  const records = new Map(next.records?.map(r => [r.actorId, r]));
  const looks = next.appearances;
  for (const a of looks) if (actors.get(a.actorId)?.alive) remaining[a.tier]--;
  for (const look of [...looks].sort((a, b) => b.tier - a.tier || byActor(a, b))) {
    const { actorId, speciesId, biomeId, tier, morphHash } = look;
    const actor = actors.get(actorId);
    const record = records.get(actorId) ?? actor;
    const spec = (worldRarity.species ?? SPECIES)[speciesId];
    if (spec && !campEligible(spec,tier+1)) continue;
    if (!actor?.alive || ![1, 2].includes(tier) || !(record.survivalWins >= 2) ||
        remaining[tier + 1] <= 0) continue;
    remaining[tier + 1]--;
    remaining[tier]++;
    record.survivalWins -= 2;
    if (spec) actor.role = roleAt(spec, tier + 1, actorId);
    if (worldRarity.loadouts) {
      actor.equippedIds = uniqueIds(worldRarity.loadouts(speciesId, biomeId, tier + 1, actorId) ?? []);
    }
    Object.assign(look, appearance(actorId, speciesId, biomeId, tier + 1, morphHash, actor.equippedIds));
  }
  next.actors.sort(byActor);
  looks.sort(byActor);
  next.records?.sort(byActor);
  return { camp: next, claims };
}
