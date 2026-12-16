import { socketTransformToMat4 } from '../../physics/InteractionSocket.js';
import { compileFixtureBindings, resolveFixtureRole } from '../architecture/FixtureBindings.js';

/** Selection uses real pack entries. Never use a decorative high point as a table surface. */
export const interiorPacks = [
  'pack_c1_furnishings_interior_fixtures','pack_c8_interior_shops_and_guild_rooms',
  'pack_c11_artisan_workshops_and_machines','pack_c6_isekai_slow_life_homestead',
  'pack_c10_urban_streets_lanterns_and_clutter','pack_c2_culinary_tableware_feasts',
  'pack_c2_relics_artifacts_curios','pack_c8_artisan_crafts_music_and_alchemy',
];
const INTERIOR_PACK_SET = new Set(interiorPacks);
const roles = [
  [/sconce|hanging_tapestry/,'wall'],[/chair|stool/,'chair'],[/bar_counter/,'bar'],
  [/tailor|cutting_table|loom/,'tailor'],[/forge_anvil/,'anvil'],[/forge/,'forge'],
  [/alchem|alembic/,'alchemy'],[/desk|drafting_workbench/,'desk'],[/bookcase|book_wall/,'books'],
  [/tankard_copper|goblet_chilled|dew_vial|ledger_box|_plate$|_candle$|_potion$/,'clutter'],
  [/brocade_rug/,'rug'],[/trestle_feast_dining_table/,'table'],[/storage_chest|crate_pile/,'storage'],
  [/bed_rest/,'bed'],[/display_shelf/,'shelf'],[/hearth/,'hearth'],[/counter/,'counter'],[/lighting/,'light'],
];
const actions = {chair:'sit',bar:'trade',counter:'trade',anvil:'craft',forge:'craft',hearth:'craft',
  alchemy:'craft',tailor:'tailor',bed:'sleep',books:'read',desk:'read',storage:'store',shelf:'read',table:'sit',light:'light'};

function clearApproach(p,hx,hz) {
  if (!p) return p;
  const pad=.3, ax=Math.abs(p.x), az=Math.abs(p.z);
  if (ax>=hx+pad || az>=hz+pad) return p;
  if (ax/Math.max(hx,.1)>=az/Math.max(hz,.1)) return {...p,x:(p.x<0?-1:1)*(hx+pad)};
  return {...p,z:(p.z<0?-1:1)*(hz+pad)};
}

function staticCatalogGaps(compiled, entryId) {
  if (compiled.ok === false) {
    return Object.freeze([Object.freeze({ scope: 'entry', target: entryId ?? null, reason: compiled.reason, detail: '' })]);
  }
  const missingRootNodes = new Set();
  for (const g of compiled.gaps) {
    if (g.reason === 'missing_root' && g.target) missingRootNodes.add(g.target);
  }
  if (missingRootNodes.size === 0) return compiled.gaps;
  return Object.freeze(compiled.gaps.filter(g => {
    if (g.reason === 'missing_root') return false;
    if (g.reason === 'unbound_node' && g.detail.endsWith('(missing_root)')) return false;
    if (g.scope === 'socket' && g.reason === 'missing_socket_part') {
      const part = g.detail.slice('socket references unavailable part '.length);
      if (missingRootNodes.has(part)) return false;
    }
    return true;
  }));
}

export function indexInteriorAssets(entries, options = {}) {
  const index = new Map();
  const allowedPacks = options?.packs ? new Set(options.packs) : INTERIOR_PACK_SET;
  const filterByPack = options?.packs !== undefined || options?.filterByPack === true;
  const defaultPackId = typeof options?.packId === 'string' && options.packId.trim() ? options.packId.trim() : null;
  for (const e of entries) {
    const meta = e.furnishingMeta || {};
    if (/dock|outdoor|_swing|_alley_|lamppost|awning|_row$|_canopy$/.test(e.id)) continue;
    const packId = typeof e.packId === 'string' && e.packId.trim() ? e.packId.trim() : defaultPackId;
    const declared = resolveFixtureRole(e);
    const inLegacyWhitelist = packId ? allowedPacks.has(packId) : !filterByPack;
    let role = declared ? declared.role : null;
    let roleSource = declared ? 'declared' : null;
    if (!role && inLegacyWhitelist) {
      role = roles.find(([re]) => re.test(e.id+' '+(meta.functionalSlotType==='dining_table'?'':meta.functionalSlotType)))?.[1] ?? null;
      if (role) roleSource = 'legacy';
    }
    if (!role || !e.bounds || (!e.furnishingMeta && !['rug','clutter'].includes(role))) continue;
    const { min,max } = e.bounds;
    const hx = Math.max(Math.abs(min.x),Math.abs(max.x)), hz = Math.max(Math.abs(min.z),Math.abs(max.z)) + (meta.motionClearanceM??0);
    // Known bare oak tabletop rects on trestle table (legacy y=.84, V3 mastercraft y=.816 away from baked runner/plates).
    const isTrestle = e.id==='c1_furn_trestle_feast_dining_table';
    const trestleLegacy = isTrestle && e.craftTier!=='v3_mastercraft';
    const trestleV3 = isTrestle && e.craftTier==='v3_mastercraft';
    const supports = meta.supportRects || (trestleLegacy
      ? [-.72,.72].map(x=>({x,z:0,hx:.15,hz:.30}))
      : trestleV3
        ? [{x:-.07,z:-.25,hx:.26,hz:.135},{x:-.07,z:.26,hx:.26,hz:.135}]
        : []);
    const surfaceTopY = meta.surfaceTopY ?? (trestleLegacy ? .84 : trestleV3 ? .816 : null);
    const approaches = (meta.interactionSockets || []).map(s=>clearApproach(s.approachLocal?.position,hx,hz));
    // Measured rooms must use the socket the controller actually registers.
    const halfZ=Math.max(.24,((max.z || .4)-(min.z || -.4))*.5);
    const liveApproaches=(meta.interactionSockets || []).map(s=>{
      const m=socketTransformToMat4(s.approachLocal ?? {z:halfZ+.55});
      return {x:m[12],z:m[14]};
    });
    const compiled = compileFixtureBindings({ entry: e });
    const fixtureGaps = staticCatalogGaps(compiled, e.id);
    const item = {liveApproaches,liveApproach:liveApproaches[0] ?? {x:0,z:halfZ+.58}, assetId:e.id,role,roleSource,
      declaredRole:roleSource==='declared',inPool:roleSource==='declared' || inLegacyWhitelist,fixtureGaps,
      hx,hz,height:max.y-min.y,base:min.y,
      articulations:meta.articulations, storageProfile:meta.storageProfile, interactionSockets:meta.interactionSockets,
      footprint:[hx*2,hz*2],wallAffinity:meta.wallAffinity ?? !['chair','table','clutter','rug'].includes(role),
      surfaceTopY, supports, supportsClutter:Number.isFinite(surfaceTopY)&&supports.length>0,
      interactionType:meta.interactionType || actions[role] || null, culture:meta.culture || e.polityId,
      wealthTier:meta.wealthTier || 0,
      approach:approaches[0],
      approaches };
    if (!index.has(role)) index.set(role,[]);
    index.get(role).push(item);
  }
  for (const items of index.values()) items.sort((a,b)=>a.assetId.localeCompare(b.assetId));
  return index;
}
