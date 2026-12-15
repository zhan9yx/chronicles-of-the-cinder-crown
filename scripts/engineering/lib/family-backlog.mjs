// Production targets, not a parallel world registry. A nominated model is reference material only.
// The exact asset pair is recovered from the live manifest, never guessed from a name.
const groups = [
  ['hostile',[
    ['goblin','哥布林'],['skeleton','骷髅'],['slime','史莱姆','c2_mon_stalactite_amber_gel_slime'],
    ['lizardfolk','蜥蜴人'],['orc','兽人'],['kobold','狗头人'],['zombie','僵尸'],
    ['cave_spider','巨蛛','c6_mhe_silversilk_spider'],['ogre','食人魔'],['giant_bat','巨蝠','c9_dws_mon_blind_echo_giantbat'],
  ]],
  ['neutral',[
    ['wolf','狼','c2_fauna_northern_grey_wolf'],['bear','熊','c2_fauna_mountain_brown_bear'],
    ['wild_boar','野猪','c2_fauna_bramble_wild_boar'],['deer','鹿','c2_fauna_forest_sika_deer'],
    ['hare','野兔','c2_fauna_meadow_grey_hare'],['red_fox','狐狸','c5_fau_woodland_red_fox'],
    ['sparrow','麻雀','c2_fauna_tree_sparrow'],['frog','青蛙','c2_fauna_pond_green_frog'],
    ['brook_fish','鳟鱼','c7_life_redspot_brook_trout'],['sand_crab','沙蟹','c2_fauna_tidal_sand_crab'],
  ]],
  ['friendly',[
    ['hound','狗','c2_pet_border_shepherd_dog'],['cat','猫','c2_pet_calico_mouser_cat'],
    ['horse','马','c6_mnt_dapple_saddle_horse'],['donkey','驴','c2_pet_pack_companion_burro'],
    ['cattle','牛','c8_rnch_holstein_dairy_cow'],['sheep','绵羊','c2_fauna_highland_wool_sheep'],
    ['goat','山羊','c8_rnch_curved_horn_goat'],['pig','猪','c8_rnch_pink_snout_spotted_pig'],
    ['chicken','鸡','c2_fauna_speckled_farm_hen'],['duck','鸭','c8_rnch_mallard_puddle_duck'],
  ]],
];

export function familyBacklog(catalog,registry,species) {
  return groups.flatMap(([track,rows])=>rows.map(([key,nameZh,candidate])=>{
    const card=registry.get(key)??registry.get(nameZh);
    const entry=candidate && catalog.get(candidate);
    if (candidate && (!entry || entry.route || !entry.creature)) throw Error('Review model reference '+candidate);
    const creature=card?.kind==='creature'?card:null;
    const spec=creature?.species && species[creature.species];
    return {key,nameZh,track,card:creature?.id??null,species:spec?.speciesId??null,
      model:creature?.asset??null,reference:entry?[entry.packId,entry.id]:null};
  }));
}
