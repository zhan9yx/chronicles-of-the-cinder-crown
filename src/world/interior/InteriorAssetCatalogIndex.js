/** Selection uses real pack entries. Never use a decorative high point as a table surface. */
export const interiorPacks = [
  'pack_c1_furnishings_interior_fixtures','pack_c8_interior_shops_and_guild_rooms',
  'pack_c11_artisan_workshops_and_machines','pack_c6_isekai_slow_life_homestead',
  'pack_c10_urban_streets_lanterns_and_clutter','pack_c2_culinary_tableware_feasts',
  'pack_c2_relics_artifacts_curios','pack_c8_artisan_crafts_music_and_alchemy',
];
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

export function indexInteriorAssets(entries) {
  const index = new Map();
  for (const e of entries) {
    const meta = e.furnishingMeta || {};
    if (/dock|outdoor|_swing|_alley_|lamppost|awning|_row$|_canopy$/.test(e.id)) continue;
    const role = meta.role || roles.find(([re]) => re.test(e.id+' '+(meta.functionalSlotType==='dining_table'?'':meta.functionalSlotType)))?.[1];
    if (!role || !e.bounds || (!e.furnishingMeta && !['rug','clutter'].includes(role))) continue;
    const { min,max } = e.bounds;
    const hx = Math.max(Math.abs(min.x),Math.abs(max.x)), hz = Math.max(Math.abs(min.z),Math.abs(max.z));
    // The trestle has a built-in centrepiece. These are its two bare oak end boards at y=.84.
    const trestle = e.id==='c1_furn_trestle_feast_dining_table' && e.craftTier!=='v3_mastercraft';
    const supports = meta.supportRects || (trestle ? [-.72,.72].map(x=>({x,z:0,hx:.15,hz:.30})) : []);
    const surfaceTopY = meta.surfaceTopY ?? (trestle ? .84 : null);
    const item = { assetId:e.id,role,hx,hz,height:max.y-min.y,base:min.y,
      footprint:[hx*2,hz*2],wallAffinity:meta.wallAffinity ?? !['chair','table','clutter','rug'].includes(role),
      surfaceTopY, supports, supportsClutter:Number.isFinite(surfaceTopY)&&supports.length>0,
      interactionType:meta.interactionType || actions[role] || null, culture:meta.culture || e.polityId,
      wealthTier:meta.wealthTier || 0,
      approach:meta.interactionSockets?.[0]?.approachLocal?.position,
      approaches:(meta.interactionSockets || []).map(s=>s.approachLocal?.position) };
    if (!index.has(role)) index.set(role,[]);
    index.get(role).push(item);
  }
  for (const items of index.values()) items.sort((a,b)=>a.assetId.localeCompare(b.assetId));
  return index;
}
