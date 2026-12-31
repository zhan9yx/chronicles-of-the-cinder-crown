import { Color, Euler, Vector3 } from 'three';
import { readLegacyWaterFeature } from '../water/LegacyWaterSurvey.js';
import { isXpbdGarmentCloth } from './clothPlacementSanitizer.js';
export {
  isArchitecturalCategory,
  isXpbdGarmentCloth,
  sanitizeBuildingClothParts,
  sanitizeBuildingClothPartsWithReport,
} from './clothPlacementSanitizer.js';

const tau = Math.PI * 2;
const cleanZero = n => n === 0 ? 0 : n;
const finite = n => Number.isFinite(n) && Number.isFinite(Math.fround(n));
const vector = (v,n) => Array.isArray(v) && v.length === n && Array.from(v).every(finite);
const fields = ['position','size','rotation','tint','id','name'];
const sheetFields = [...fields,'axis','rotationY','rotY','color'];
const known = {
  glassPanes:new Set([...sheetFields,'opacity']),
  clothParts:new Set([...sheetFields,'pin','pinnedEdge','amplitude','phase','kind','continuous']),
  waterFeatures:new Set([...fields,'kind','amplitude','phase']),
};
const xpbdClothFields = new Set([
  'id','name','socketId','anchorBones','anchorOffset','bone','region',
  'widthM','heightM','restWidthM','restHeightM','pinnedEdge','gridSize',
  'subdivisionsX','subdivisionsY','thicknessM','minClearanceM',
  'maxBackwardPenetrationM','collisionCapsules','stiffness','damping',
  'windDrag','materialId',
]);

function xpbdCloth(p,report) {
  if (p.socketId !== undefined && (typeof p.socketId !== 'string' || !p.socketId.trim()))
    report('error','invalid_socket','socketId','Expected non-empty socketId');
  if (p.anchorBones !== undefined && (!Array.isArray(p.anchorBones) || !p.anchorBones.length || !p.anchorBones.every(b => typeof b === 'string' && b.trim())))
    report('error','invalid_anchor_bones','anchorBones','Expected non-empty bone name list');
  if (p.anchorOffset !== undefined && !vector(p.anchorOffset,3))
    report('error','invalid_anchor_offset','anchorOffset','Expected local XYZ metres');
  for (const dim of ['widthM','heightM','restWidthM','restHeightM']) {
    if (p[dim] !== undefined && (!finite(p[dim]) || Math.fround(p[dim]) <= 0))
      report('error','invalid_size',dim,'Expected positive metres');
  }
  if (p.pinnedEdge !== undefined && !['top','left'].includes(p.pinnedEdge))
    report('error','invalid_pin','pinnedEdge','Expected top or left');
  if (p.gridSize !== undefined && (!vector(p.gridSize,2) || !p.gridSize.every(n => Number.isInteger(n) && n > 0)))
    report('error','invalid_grid_size','gridSize','Expected positive integer [cols, rows]');
  for (const sub of ['subdivisionsX','subdivisionsY']) {
    if (p[sub] !== undefined && (!Number.isInteger(p[sub]) || p[sub] <= 0))
      report('error','invalid_grid_size',sub,'Expected positive integer');
  }
  if (p.thicknessM !== undefined && (!finite(p.thicknessM) || Math.fround(p.thicknessM) <= 0))
    report('error','invalid_thickness','thicknessM','Expected positive metres');
  if (p.minClearanceM !== undefined && (!finite(p.minClearanceM) || p.minClearanceM < 0))
    report('error','invalid_clearance','minClearanceM','Expected nonnegative metres');
  if (p.maxBackwardPenetrationM !== undefined && (!finite(p.maxBackwardPenetrationM) || p.maxBackwardPenetrationM < 0))
    report('error','invalid_penetration','maxBackwardPenetrationM','Expected nonnegative metres');
  if (p.collisionCapsules !== undefined && (!Array.isArray(p.collisionCapsules) || !p.collisionCapsules.every(c => typeof c === 'string' && c.trim())))
    report('error','invalid_collision_capsules','collisionCapsules','Expected capsule name list');
  for (const coeff of ['stiffness','damping','windDrag']) {
    if (p[coeff] !== undefined && (!finite(p[coeff]) || p[coeff] < 0))
      report('error','invalid_cloth_param',coeff,'Expected nonnegative finite number');
  }
  return {...p};
}

function rgb(value) {
  if (Number.isInteger(value) && value >= 0 && value <= 0xffffff) return value;
  if (typeof value === 'string' && (/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value) ||
      Object.hasOwn(Color.NAMES,value.toLowerCase()))) return new Color(value).getHex();
  return null;
}

// In the LA window cutters the axis names the wall normal, not the width.
// It carries no sign. A signed yaw is significant for the pinned edge of cloth.
function orientation(p,cloth,report) {
  let rotation = p.rotation;
  if (rotation !== undefined && !vector(rotation,3)) {
    report('error','invalid_rotation','rotation','Expected XYZ radians');
    return;
  }
  for (const field of ['rotationY','rotY']) {
    const yaw = p[field];
    if (yaw === undefined) continue;
    if (!finite(yaw)) return report('error','invalid_rotation',field,'Expected radians');
    if (rotation && Math.abs(Math.sin((rotation[1]-yaw)/2)) > 5e-6)
      report('error','conflicting_rotation',field,'Yaw disagrees with rotation');
    else report('compat','legacy_rotation_y',field,'Read as XYZ yaw');
    rotation ??= [0,yaw,0];
  }
  if (p.axis !== undefined) {
    if (!['x','z'].includes(p.axis)) return report('error','invalid_axis','axis','Expected wall normal x or z');
    if (!rotation && cloth && (p.pin ?? p.pinnedEdge) === 'left')
      report('warning','unsigned_pin_direction','axis','Specify a signed rotation to verify the pole side');
    rotation ??= [0,p.axis === 'x' ? Math.PI/2 : 0,0];
    const normal = new Vector3(0,0,1).applyEuler(new Euler(...rotation));
    if (Math.abs(normal[p.axis]) < 1-1e-10)
      report('error','conflicting_rotation','axis','Wall normal disagrees with rotation');
    else report('compat','legacy_normal_axis','axis','Read as unsigned wall normal');
  }
  return rotation ?? [0,0,0];
}

function sheet(p,cloth,report) {
  const {rotationY,rotY,axis,color,pinnedEdge,...part} = p;
  if (!vector(p.position,3)) report('error','invalid_position','position','Expected local XYZ metres');
  if (!vector(p.size,2) || !p.size.every(n => Math.fround(n)>0))
    report('error','invalid_size','size','Expected positive width and height');
  part.rotation = orientation(p,cloth,report);
  const tint = rgb(p.tint ?? color ?? (cloth ? 0x962626 : 0xffffff));
  if (tint === null || (color !== undefined && rgb(color) === null))
    report('error','invalid_tint',p.tint !== undefined ? 'tint' : 'color','Expected an RGB colour');
  else if (color !== undefined) {
    if (tint !== rgb(color)) report('error','conflicting_tint','color','Colour disagrees with tint');
    else report('compat','legacy_color','color','Read as tint');
  }
  part.tint = tint;
  if (!cloth && p.opacity !== undefined && !(finite(p.opacity) && p.opacity>=0 && p.opacity<=1))
    report('error','invalid_opacity','opacity','Expected a value from zero to one');
  if (cloth) {
    part.pin = p.pin ?? pinnedEdge ?? 'top';
    if (!['top','left'].includes(part.pin)) report('error','invalid_pin','pin','Expected top or left');
    if (pinnedEdge !== undefined) {
      if (pinnedEdge !== part.pin) report('error','conflicting_pin','pinnedEdge','Edge disagrees with pin');
      else if (p.pin === undefined) report('compat','legacy_pinned_edge','pinnedEdge','Read as pin');
    }
    if (!finite(p.amplitude ?? 0) || p.amplitude < 0) report('error','invalid_amplitude','amplitude','Expected nonnegative metres');
    if (!finite(p.phase ?? 0)) report('error','invalid_phase','phase','Expected finite phase');
  }
  return part;
}

function water(p,index,ids,report) {
  let row;
  try {
    row = readLegacyWaterFeature(p,index);
  } catch (error) {
    report('error','invalid_water_feature','waterFeatures',error.message);
    return;
  }
  const id = row.candidate.subjectId;
  if (ids.has(id)) report('error','duplicate_water_id','id','Duplicate water feature '+id);
  ids.add(id);
  if (p.kind === 'surface' && !row.level)
    report('error','surface_tilted','rotation','A pool surface must be horizontal');
  else if (p.rotation && p.rotation !== row.rotation)
    report('compat','rounded_water_rotation','rotation','Restored the four-decimal quarter turn');
  if (p.tint !== undefined && rgb(p.tint) === null)
    report('error','invalid_tint','tint','Expected an RGB colour');
  return {...p,rotation:row.rotation};
}

function kinetic(p,report) {
  const nonWindRotate = p.mode === 'rotate' && (p.wind === undefined || p.wind === false);
  if (!nonWindRotate) {
    if (p.periodSec !== undefined)
      report('warning','unsupported_kinetic_field','periodSec','periodSec is only consumed on legacy non-wind rotate');
    return {...p};
  }
  const {amplitude,speed,periodSec,phase,...part} = p;
  if (phase !== undefined) {
    if (!Number.isFinite(phase)) report('error','invalid_phase','phase','Expected a finite number');
    else part.phase = cleanZero(phase);
  }
  const hasSpeed = speed !== undefined;
  let resolvedSpeed;
  if (hasSpeed) {
    if (!Number.isFinite(speed)) report('error','invalid_speed','speed','Expected a finite number');
    else resolvedSpeed = cleanZero(speed);
  }
  if (periodSec !== undefined) {
    const rate = Number.isFinite(periodSec) && periodSec > 0 ? tau / periodSec : NaN;
    if (!Number.isFinite(rate)) report('error','invalid_period','periodSec','Expected a positive finite period');
    else if (hasSpeed)
      report('warning','conflicting_rotation_period','periodSec','Both speed and periodSec specified; using speed');
    else {
      resolvedSpeed = rate;
      report('compat','legacy_period_sec','periodSec','Read as angular speed 2pi/periodSec');
    }
  }
  if (resolvedSpeed !== undefined) part.speed = resolvedSpeed;
  if (amplitude !== undefined) {
    if (!Number.isFinite(amplitude) || amplitude < 0)
      report('error','invalid_amplitude','amplitude','Expected a nonnegative finite radian amplitude');
    else if (amplitude >= Math.PI)
      report('warning','legacy_full_turn_amplitude','amplitude','Amplitude at or above pi kept as continuous rotation');
    else {
      part.mode = 'oscillate';
      part.amplitude = cleanZero(amplitude);
      if (part.wind === false) delete part.wind;
      report('compat','legacy_bounded_rotate','amplitude',part.amplitude === 0
        ? 'Explicit zero amplitude locks rotation; author with mode oscillate'
        : 'Read as bounded oscillation; author with mode oscillate');
    }
  }
  return part;
}

/** Decode the same active channels as the driver. No mesh, probe or mutation.
 * Keep original array indices for evidence even when a declaration is unusable.
 * A v2 layout supersedes legacy sheets and is checked by resolveFixtureWater. */
export function inspectSurfaceSpec(spec = {}) {
  const findings = [], normalized = {}, ids = new Set();
  for (const [channel,allowed] of Object.entries(known)) {
    const list = channel === 'waterFeatures' && spec.waterLayout ? [] : spec[channel] ?? [];
    if (!Array.isArray(list)) {
      findings.push({channel,index:-1,field:channel,severity:'error',code:'invalid_channel',message:'Expected an array'});
      normalized[channel] = [];
      continue;
    }
    normalized[channel] = Array.from(list,(p,index) => {
      let invalid = false;
      const report = (severity,code,field,message) => {
        findings.push({channel,index,field,severity,code,message});
        if (severity === 'error') invalid = true;
      };
      if (!p || typeof p !== 'object' || Array.isArray(p)) {
        report('error','invalid_surface',channel,'Expected a surface record');
        return null;
      }
      const isXpbd = channel === 'clothParts' && isXpbdGarmentCloth(p);
      const allowedKeys = isXpbd ? xpbdClothFields : allowed;
      for (const key of Object.keys(p)) if (!allowedKeys.has(key))
        report('warning','unsupported_surface_field',key,'No runtime support for '+key);
      const part = channel === 'waterFeatures'
        ? water(p,index,ids,report)
        : isXpbd
          ? xpbdCloth(p,report)
          : sheet(p,channel === 'clothParts',report);
      return invalid ? null : part;
    });
  }
  if (spec.kineticParts !== undefined) {
    if (!Array.isArray(spec.kineticParts)) {
      findings.push({channel:'kineticParts',index:-1,field:'kineticParts',severity:'error',
        code:'invalid_channel',message:'Expected an array'});
      normalized.kineticParts = [];
    } else {
      normalized.kineticParts = Array.from(spec.kineticParts,(p,index) => {
        let invalid = false;
        const report = (severity,code,field,message) => {
          findings.push({channel:'kineticParts',index,field,severity,code,message});
          if (severity === 'error') invalid = true;
        };
        if (!p || typeof p !== 'object' || Array.isArray(p)) {
          report('error','invalid_kinetic_part','kineticParts','Expected a kinetic part record');
          return null;
        }
        const part = kinetic(p,report);
        return invalid ? null : part;
      });
    }
  }
  return {findings,normalized};
}
