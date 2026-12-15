import { createDefaultRewardCatalog } from '../../../core/RewardCatalog.js';

const base=createDefaultRewardCatalog().get('rew_ttl_t1_harbor_seasoned_captain');
const titles=[
  ['half_watch','半更掌灯人','小潮夜里，替柳枝守过半更外堤灯。','Half-watch Keeper'],
  ['spring_watcher','守泉人','林芮教你从鹿蹄印里认出浅滩。','Spring Watcher'],
  ['stone_witness','石棚见证人','你把十二名工匠的门楣安回原处。','Witness of the Stone Shed'],
];
export const seedRewardCatalog=createDefaultRewardCatalog(titles.map(([key,nameZh,descriptionZh,nameEn])=>({
  ...base,rewardId:'rew_ttl_t1_'+key,nameZh,descriptionZh,nameEn,descriptionEn:nameEn,
  nameKey:'reward.'+key+'.name',descriptionKey:'reward.'+key+'.description',
  familyId:'fam_ttl_'+key,gameplayEffectId:'eff_ttl_'+key,titleSpec:{socialTags:[key]},
})));
