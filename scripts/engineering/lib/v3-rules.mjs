import { categories, categoryIndex } from '../../../src/core/VoxelV3Standards.js';
import { checkAnatomy } from './v3-anatomy.mjs';
import { checkVisual } from './v3-visual.mjs';
import { round } from './v3-evidence.mjs';

// The legacy vessel category also contains wagons and aircraft, and a few
// wheeled assets are classified as props. Production tags disambiguate them.
export function scanCategory(entry) {
  return entry.tags?.includes('vehicle') && entry.id.startsWith('c11_veh_') ? 6 : categoryIndex(entry);
}

export const levels=['P0_BLOCKER','P1_MUST_FIX','P2_POLISH'];
export { budgets } from './v3-budget.mjs';
import { cost } from './v3-budget.mjs';
const skills=['01_SKILL_BUILDINGS_AND_INTERIORS','02_SKILL_SMALL_PROPS_FOOD_AND_RELICS',
  '03_SKILL_FURNITURE_AND_DECOR','04_SKILL_CREATURES_RIGGING_AND_ANIMATION',
  '05_SKILL_FLORA_AND_LANDFORMS','06_SKILL_WEAPONS_TOOLS_AND_WARDROBE',
  '07_SKILL_VEHICLES_SHIPS_AND_MECHANISMS'];
const skill=name=>'docs/voxel_v3_skills/'+name+'.md#v31';
const rectangle=r=>r && [r.x,r.z,r.hx,r.hz].every(Number.isFinite) && r.hx>0 && r.hz>0;
const validRects=a=>Array.isArray(a) && a.every(rectangle);

export function shellReady(spec,floors=1) {
  const rooms=spec?.rooms;
  return Array.isArray(rooms) && rooms.length>0 && rooms.every(r=>rectangle(r) &&
    Number.isInteger(r.floorId) && Number.isFinite(r.floorY) && Number.isFinite(r.ceiling) && r.ceiling>=2.6 &&
    typeof r.kind==='string' && r.kind.trim() && validRects(r.doors) && validRects(r.windows) &&
    validRects(r.stairs) && (r.doors.length || r.stairs.length) && (!r.fixed || validRects(r.fixed))) &&
    Array.from({length:floors},(_,i)=>i).every(i=>rooms.some(r=>r.floorId===i &&
      (i>0 || r.doors.length) && (floors===1 || r.stairs.length)));
}

export function tierFor(row) {
  if(row.kind!==0) return [null,'small_prop','furniture','creature','flora','equipment','vehicle'][row.kind];
  if(/grand_freeport|capital_core|landmark/.test(row.packId) ||
    /palace|cathedral|clocktower|auction_hall/.test(row.id)) return 'major_landmark';
  return row.complex || row.size[0]*row.size[2]>=90 ? 'medium_building' : 'small_building';
}

// Pack ownership stays exclusive. A large shell consumes an entire modelling slot.
export function dedicatedBuilding(row) {
  return row.tier==='major_landmark' || row.tier==='medium_building' || row.shape?.facade?.areaM2>=120;
}

function building(row,add,label) {
  const survey=row.shape.facade;
  if (survey?.areaM2>=120 && survey.weak.length) {
    const severe=survey.weak.filter(k=>survey.faces[k].blankM>=3 && survey.faces[k].relief<.08);
    add('sparse_facade_relief',severe.length>=2?1:2,survey,
      {maxBlankM:2.5,minRelief:.19,minContrast:.12,severeBlankM:3,severeRelief:.08,severeFaces:2},
      '按四向首碰热区复测空墙，优先补承重、排水、门洞与用途构件。');
  }
  const {street,roof,front,side,plan,twins}=row.shape;
  const claim=/octagon|rotunda|circular|round_tower|八角|圆形|圆塔/.test(label);
  const mismatch=street>.94 && (claim || (/tower|塔楼/.test(label) && roof<street-.05 && front>.72));
  const box=plan>.9 && (front>.9 || (Math.min(front,side)>.72 && Math.max(front,side)>.88));
  if(mismatch || box) add('fake_silhouette_or_boxiness',1,
    {street,roof,front,side,plan,shapeClaim:claim,roofOnly:mismatch && roof<street-.05},
    {streetMaxForShape:.94,plan:.9,narrow:.72,broad:.88,front:.9},
    mismatch?'让主厅首层外墙、转角与内廊兑现命名轮廓，保留门厅净宽。':'退进临街体块，分开门廊、侧翼与办事窗口，重拍正交三视图。');
  if(twins?.length) add('mirrored_exterior_repetition',1,twins,{identicalPairs:0},
    '给两侧独立构件不同的轮廓、功能与磨损，勿仅换色。');
  if(row.enterable) {
    const mode=row.interiorMode;
    if(!shellReady(row.shellSpec,row.floors)) add('missing_shell_spec',1,
      {floors:row.floors,rooms:row.shellSpec?.rooms?.length??0},{validRoomsPerFloor:1,ceiling:2.6},
      '补齐局部米制房间、门区、窗区和各层楼梯井，对照实际剖切检查。');
    if(!['procedural','hybrid'].includes(mode) || (row.bakedZones && (mode!=='hybrid' || !row.fixedCount))) {
      add('baked_interior_coupling',1,{mode,nonReservedZones:row.bakedZones,fixed:row.fixedCount},
        {modes:['procedural','hybrid'],unmappedMovables:0},
        '拆出可移动家具，声明程序化房壳。混合模式登记固定物，预留区与实体分开标记。');
    }
  }
  const gap=round(Math.max(0,.06*Math.max(row.size[0],row.size[2])+row.minY));
  if(gap>.2 && !row.slopeReady) add('slope_foundation_gap',1,{gap,minY:row.minY,slope:.12},
    {maxGap:.2},'加深连续勒脚或校准四角坡地锚点，复测正反坡、门槛及岸线支撑。');
}

function furniture(row,add,label) {
  const [w,h,d]=row.size,meta=row.furnishing??{};
  const role=label+' '+(meta.role||'')+' '+(meta.functionalSlotType||'');
  const rug=/(?:^|[_ ])(?:rug|mat|carpet)(?:[_ ]|$)|地毯|铺席/.test(role);
  const rolled=meta.rugState==='rolled' && meta.role!=='rug' && meta.functionalSlotType!=='rug';
  if(rug && !rolled && (meta.rugState==='rolled' || h>.08 || h>Math.min(w,d)*.15)) {
    add('rug_orientation_mismatch',1,{height:h,shortSide:Math.min(w,d),role:meta.role??null,state:meta.rugState??null},
      {maxHeight:.08,maxRatio:.15,excludeRolled:true},
      '铺地版展平至 XZ 平面，卷存版独立标 rolled 并移出铺地候选。');
  }
  const supports=meta.supportsClutter || /(?:^|[_ ])(?:table|counter|desk|shelf|workbench)(?:[_ ]|$)|桌|柜台|货架/.test(role);
  const rects=meta.supportRects,top=meta.surfaceTopY;
  if(supports && !(Number.isFinite(top) && top>row.minY && top<=h+row.minY+.0001 &&
    validRects(rects) && rects.length && rects.every(r=>Math.abs(r.x)+r.hx<=w/2+.0001 &&
    Math.abs(r.z)+r.hz<=d/2+.0001) && row.surfaceClear!==false)) {
    add('missing_support_surface_meta',1,{surfaceTopY:top??null,rectangles:rects?.length??0,clear:row.surfaceClear??null},
      {minRectangles:1,topMax:h+row.minY,headroom:.25},'量取裸面高度与无装饰矩形，核对下方实格和上方净空。');
  }
  const sockets=Array.isArray(meta.interactionSockets)?meta.interactionSockets:[];
  const active=!rug && (meta.interactionType || sockets.length || /chair|bed|shelf|desk|counter|table|stool|chest|forge/.test(role));
  const okay=sockets.length && sockets.every(s=>{
    const p=s?.approachLocal?.position;
    return p && [p.x,p.y,p.z].every(Number.isFinite) && p.z>=d/2+.3 && Math.abs(p.x)<=w/2+.3;
  });
  const badSeat=Number.isFinite(meta.seatY) && (meta.seatY<.38 || meta.seatY>.52);
  const badTable=meta.role==='table' && Number.isFinite(top) && (top<.78 || top>.85);
  if(Math.max(w,h,d)>4 || Math.max(w,h,d)<.35 || (/bed/.test(role) && d<1.8) || (active && !okay) || badSeat || badTable) {
    add('furniture_scale_or_socket_gap',1,{size:row.size,seatY:meta.seatY??null,top:top??null,
      approachZ:sockets.map(s=>s?.approachLocal?.position?.z??null)},
      {length:[.35,4],bedDepth:1.8,approachMinZ:d/2+.3,seat:[.38,.52],table:[.78,.85]},
      '按新包围盒校准座面、桌面和正面接近点，留出站位再跑通行测试。');
  }
}

/** Check display transforms in the avatar rig, independently of physical mesh size. */
function attachment(row,add) {
  if(row.assetType==='garment') {
    const m=row.garment??{},clearance=Object.values(m.clearanceByRegion??{});
    const positive=n=>Number.isFinite(n) && n>0;
    const labels=a=>Array.isArray(a) && a.length && a.every(s=>typeof s==='string' && s.trim());
    if(!labels(m.requiredBones) || !labels(m.bodyMask) || !positive(m.shellOffsetMeters) ||
      !clearance.length || !clearance.every(positive)) {
      add('garment_clearance_gap',1,{bones:m.requiredBones??[],mask:m.bodyMask??[],
        offset:m.shellOffsetMeters??null,clearance},{minBones:1,minMask:1,positiveClearance:true},
        '补齐角色骨架引用与遮罩，量取服装净空，核对绑定姿势和抬臂时的穿插。');
    }
  }
  if(row.assetType!=='weapon_tool') return;
  const sockets=Array.isArray(row.sockets)?row.sockets:[];
  const bad=[];
  for(const s of sockets) {
    const q=['x','y','z','w'].map(k=>s?.rotation?.[k]),m=s?.localMatrix;
    const p=['x','y','z'].map(k=>s?.position?.[k]);
    const valid=Array.isArray(m) && m.length===16 && m.every(Number.isFinite);
    const error=valid && p.every(Number.isFinite)?Math.hypot(...p.map((v,i)=>v-m[12+i])):null;
    const norm=q.every(Number.isFinite)?Math.hypot(...q):null;
    if(!s?.parentBoneId || !s?.socketId || error==null || error>.02 || norm==null || Math.abs(norm-1)>.001) {
      bad.push({id:s?.socketId??null,translationError:error,rotationNorm:norm});
    }
  }
  if(!sockets.length || bad.length) add('avatar_socket_transform_gap',1,{count:sockets.length,bad},
    {minCount:1,maxTranslationError:.02,maxNormError:.001},
    '核对角色挂点的局部矩阵、旋转和父骨骼，复查换装姿势。');
}

/** @typedef {{code:string,severity:string,category:string,metric:object,threshold:object,skillRef:string,fixActionZh:string}} Finding */
/** @returns {Finding[]} */
export function diagnose(row) {
  const defects=[],kind=row.kind,category=categories[kind];
  const add=(code,index,metric,threshold,fixActionZh,core=false)=>defects.push({
    code,severity:levels[index],category,metric,threshold,
    skillRef:skill(core?'00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD':skills[kind]),fixActionZh,
  });
  if(row.error) {
    add('build_or_evidence_failure',0,{error:row.error},{errors:0},'修复构建或缺失的占用证据，重新执行准入。',true);
    return defects;
  }
  const label=(row.id+' '+row.name).toLowerCase(),[w,h,d]=row.size,long=Math.max(w,h,d);
  if(row.replacement) {
    add('replace_with_engine_system',2,{system:row.replacement},{staticWorld:false},
      '保留画廊预览，世界侧改由效果、布局或数据系统消费，禁止派体素返修。',true);
    return defects;
  }
  cost(row,tierFor(row),add);
  checkVisual(row.shape,add);
  if(kind===0) building(row,add,label);
  if(kind===1) {
    const limit=row.dish ? .9 : 1.2;
    if(long>limit || Math.max(w,d)<.06) add('prop_scale_anomaly',1,row.size,{max:limit,minSpan:.06},
      '按手掌与桌面校准实物尺寸，重新量取有效格数。');
    if(row.shape.tones<16 || row.shape.dominant>.82) add('monochrome_or_low_detail_density',1,
      {tones:row.shape.tones,dominant:row.shape.dominant},{minTones:16,maxShare:.82},
      '沿口沿、接缝和磨损分出明暗与材质，保留连续色块。');
    if(Math.abs(row.minY)>.001) add('base_grounding_offset',1,{minY:row.minY},{tolerance:.001},
      '将底部承托面校回局部零高，复测桌面放置。');
  }
  if(kind===2) furniture(row,add,label);
  if(kind===3) {
    checkAnatomy(row,label,add);
    if(row.rig?.errors?.length || !row.rig) add('rig_or_clip_defect',0,row.rig??{rig:null},
      {errors:0},'补齐骨架父子接触与关节，逐段检查动作差异和有限姿态。');
    if(!row.aquatic && (Math.abs(row.minY)>.001 || row.rig?.footGap>.025)) {
      add('creature_grounding_offset',1,{minY:row.minY,footGap:row.rig?.footGap??null},
        {tolerance:.001,maxFootGap:.025},'对齐绑定姿势足底，复查四肢和躯干的相对高度。');
    }
    if(h<.08 || long>25) add('scale_or_aspect_anomaly',1,row.size,{heightMin:.08,max:25},'以人像重核体型和绑定姿态。');
  }
  if(kind===4) {
    const tree=/tree|乔木/.test(label),{crownVoid,trunkFill}=row.shape;
    if(tree && (h<2.5 || Math.min(w,d)<.6*h || crownVoid<.15 || (trunkFill<.09 && crownVoid<.32))) {
      add('lollipop_canopy_boxiness',1,{size:row.size,crownVoid,trunkFill},
        {minHeight:2.5,minRatio:.6,minVoid:.15,thinTrunk:.09,thinVoid:.32},'拆分偏心树冠和转折枝杈，保留侧向透光间隙。');
    }
    if((tree || /rock|boulder|cliff|岩|石块/.test(label)) && row.minY>-.15) {
      add('flora_slope_root_gap',1,{minY:row.minY},{maxMinY:-.15},'延长根张或基岩至地表以下，沿坡脚复核四向接地。');
    }
  }
  if(kind===5) attachment(row,add);
  if(kind===5 && (long<.15 || long>2.8 || long/Math.min(w,h,d)>45)) {
    add('scale_or_aspect_anomaly',1,row.size,{length:[.15,2.8],maxAspect:45},'以角色和局部挂点重核展示尺度及长宽比。');
  }
  if(kind===6) {
    const cart=/wagon|carriage|stagecoach|商车/.test(label);
    const flying=row.tags?.some(t=>['airship','aerostat','sail_glider','biplane','vertical_hoist'].includes(t));
    const ship=!flying && (row.tags?.some(t=>['rivercraft','seafaring'].includes(t)) ||
      /ship|boat|vessel|ferry|barge|帆船|渔船/.test(label));
    if(long<1.5 || (cart && (w<1.5 || h<1.5 || d<2.5))) {
      add('scale_or_aspect_anomaly',1,row.size,{min:1.5,cart:[1.5,1.5,2.5]},'用人像复测舱室与轮距，重校车体尺寸。');
    }
    const hullMismatch=ship && (row.hull?.length>d*1.1 || row.hull?.beam>w*1.1);
    const axle=row.rig ?? row.parked;
    if(cart && !row.rig && row.parked) add('static_wheel_motion',1,row.parked,{movingWheels:4},
      '停放时逐轮查接地，行驶前拆出四个轮节点并测滚动与轮轴。');
    if(hullMismatch || (cart && (axle?.wheels!==4 || axle.errors?.length || !(axle.footGap<=.04))) ||
      (!ship && !flying && Math.abs(row.minY)>.01) || (ship && !(row.waterline>row.minY && row.waterline<row.minY+h))) {
      add('vehicle_grounding_or_wheel_gap',1,{minY:row.minY,rig:row.rig??null,parked:row.parked,waterline:row.waterline??null,hull:row.hull,size:row.size},
        {cartWheels:4,maxWheelGap:.04,tolerance:.01,waterlineInsideHull:true,maxHullToBounds:1.1},'核对轮缘、轴心、吃水和船体长宽，复测滚动、甲板站位与靠岸。');
    }
  }
  const rotor=row.shape.rotor;
  if(rotor && (rotor.clearanceM<.3 || rotor.projected>=16)) {
    add('kinetic_clearance_clip',rotor.evidence==='projection_only'?2:1,rotor,
      {minClearanceM:.3,maxProjected:15},'检查叶端整周扫掠和正面遮挡，外移转轴或调整屋檐，交侧面净距和整周回放。');
  }
  const mechanism=label.match(/clock|gear|windmill|watermill|winch|钟楼|齿轮|风车|绞盘/);
  if((kind===0 || kind===6) && mechanism) add('mechanical_detail_review',2,
    {cue:mechanism[0],animated:!!row.rig},{manualReview:true},'逐面核对指针、轴线与传动关系，附侧视图。静态纹章注明用途。');
  return defects.sort((a,b)=>a.severity.localeCompare(b.severity) || a.code.localeCompare(b.code));
}
