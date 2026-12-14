// X/Y/Z are occupied spans, not allocation sizes. Budgets apply to one inspection asset.
export const categories=[
  'buildings_and_architecture','small_props_culinary_relics','furnishings_and_interiors',
  'creatures_fauna_and_pets','flora_and_landforms','weapons_tools_and_wardrobe','vehicles_ships_and_mechanisms'
];
export function categoryIndex(e){
  const c=e.category;
  if(c==='narrative' && /wzone_atlas/.test(e.id))return 5;
  if(c==='building' && /secret_lift|minecart_switch|hydro_hatch|siphon_sluice|chain_zipline/.test(e.id))return 6;
  if(c==='building'||c==='complex')return 0;
  if(c==='vessel'||(['prop','furnishing'].includes(c)&&/商车|巡游车|矿车|邮递车|滑车架|升降板|齿轮|独轮车|绞盘|游春车|攻城车|投石车|轮补车/.test(e.name)))return 6;
  if(c==='furnishing'||(c==='prop'&&e.baseClass==='PlaceableInteriorFurnishingBase'))return 2;
  if(['fauna','pet','creature'].includes(c))return 3;
  if(['flora','biome_wonder','weather_curtain'].includes(c))return 4;
  if(['garment','weapon_tool'].includes(c))return 5;
  return 1;
}
export function standard(e){
  const index=categoryIndex(e);
  const [ceiling,minGrid,colors,maxVertices,maxDrawCalls]=[
    [e.category==='complex'?.08:.0625,[120,90,96],24,400000,6],
    [.008,[24,12,20],16,80000,3],
    [.02,[32,28,32],18,250000,4],
    [e.creatureMeta?.sizeTier==='colossal_megafauna'?.036:.025,[16,22,20],12,360000,36],
    [.05,[24,22,20],12,400000,4],
    [.01,[16,48,8],12,90000,4],
    [.04,[42,36,64],18,180000,10],
  ][index];
  return {index,category:categories[index],ceiling,minGrid,colors,maxVertices,maxDrawCalls};
}
