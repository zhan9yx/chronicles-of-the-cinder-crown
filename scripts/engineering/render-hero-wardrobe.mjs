#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { renderStudioFrame, snapshotHeroMesh } from './lib/hero-studio.mjs';

const TITLES = { base: 'Hero body proportions', lion: 'Scarlet Lion Courtwear', ranger: 'Glade Ranger' };
const COLORS = { base: '#566c76', lion: '#912c25', ranger: '#215b56' };
const FULL = { span: 2.19, aimY: 0.98 };
const FRONT = { view: 'front', caption: 'Front orthographic', yaw: 0, pitch: 0 };
const ANGLED = { view: 'front_3q', caption: 'Front three-quarter', yaw: 30, pitch: 9 };
const SIDE = { view: 'side', caption: 'Right profile  (+X)', yaw: 90, pitch: 0 };
const REAR = { view: 'back_3q', caption: 'Rear three-quarter', yaw: -151, pitch: 9 };
const ABOVE = { view: 'top_down', caption: 'Top-down three-quarter', yaw: 31, pitch: 57, span: 1.58, aimY: 0.97 };
const DETAIL = { view: 'close_up', caption: 'Face and collar', yaw: 17, pitch: 4, span: 0.60, aimY: 1.59, ground: false };
const RAISE = { view: 'raise', caption: 'Arms raised', yaw: 13, pitch: 6, pose: 'raise' };
const STEP = { view: 'step', caption: 'Forward step', yaw: -51, pitch: 8, pose: 'step' };
const BODY_VIEWS = [{ ...FRONT, caption: 'Measured front  (+Z)', offset: 0.08, ruler: true },
  SIDE, REAR, ANGLED, ABOVE, DETAIL];
const OUTFIT_VIEWS = [ANGLED, SIDE, REAR, FRONT, DETAIL, ABOVE, RAISE, STEP];

function measureBody(body) {
  const unit = body.cage.voxelSizeMeters;
  let chin = Infinity;
  let crown = -Infinity;
  let sole = Infinity;
  for (const voxel of body.voxels) {
    const bottom = (voxel.y + (voxel.dy ?? 0)) * unit;
    sole = Math.min(sole, bottom);
    if (voxel.region !== 'HEAD' || voxel.hair || voxel.ear) continue;
    chin = Math.min(chin, bottom);
    crown = Math.max(crown, bottom + unit);
  }
  if (!Number.isFinite(chin) || !(crown > chin)) throw new Error('Missing measured head geometry');
  return { chin, crown, sole, unit, height: crown - sole, head: crown - chin };
}

function makeRuler(frame, body, measured) {
  const landmarks = body.cage.landmarks ?? {};
  const marks = [
    { y: measured.crown, label: 'Skin crown' },
    { y: measured.chin, label: 'Chin' },
    { y: landmarks.hipY, label: 'Hip joint' },
    { y: landmarks.kneeY, label: 'Knee joint' },
    { y: measured.sole, label: 'Sole plane' },
  ].filter(({ y }) => Number.isFinite(y));
  return {
    marks: marks.map(({ y, label }) => ({ row: frame.yAt(y), value: `${y.toFixed(3)} m`, label })),
    steps: Array.from({ length: Math.floor(measured.height / measured.head) + 1 },
      (_, i) => frame.yAt(measured.crown - i * measured.head)),
    referenceTop: frame.yAt(measured.sole + 1.75),
    referenceBottom: frame.yAt(measured.sole),
  };
}

function blit(sheet, width, frame, x, y, panelWidth, panelHeight) {
  const stride = panelWidth * 4;
  for (let row = 0; row < panelHeight; row += 1) {
    sheet.set(frame.pixels.subarray(row * stride, (row + 1) * stride), ((y + row) * width + x) * 4);
  }
}

function closeupFraming(parts, shot) {
  if (shot.view !== 'close_up') return shot;
  const lower = shot.aimY - shot.span / 2;
  let upper = shot.aimY + shot.span / 2;
  for (const part of parts) {
    for (let i = 1; i < part.vertices.length; i += 3) upper = Math.max(upper, part.vertices[i] + 0.045);
  }
  return { ...shot, span: upper - lower, aimY: (upper + lower) / 2 };
}

// Geometry and lighting are finished in Node. Pillow supplies only system
// typography and the final PNG container, without a window or GPU context.
const LETTER_PROOF = String.raw`
import json, sys
from PIL import Image, ImageDraw, ImageFont

cfg = json.loads(sys.argv[1])
scale = cfg['scale']
img = Image.frombytes('RGBA', (cfg['width'], cfg['height']), sys.stdin.buffer.read()).convert('RGB')
d = ImageDraw.Draw(img)
ink, muted, line = '#272822', '#5e5a52', '#d8d0c2'
accent = cfg['accent']

def u(n):
    return round(n * scale)

def font(size, style='regular'):
    names = {
        'regular': ['/System/Library/Fonts/Supplemental/Arial.ttf', 'DejaVuSans.ttf'],
        'bold': ['/System/Library/Fonts/Supplemental/Arial Bold.ttf', 'DejaVuSans-Bold.ttf'],
        'serif': ['/System/Library/Fonts/Supplemental/Georgia.ttf', 'DejaVuSerif.ttf'],
        'mono': ['/System/Library/Fonts/Menlo.ttc', 'DejaVuSansMono.ttf'],
    }
    for name in names[style]:
        try:
            return ImageFont.truetype(name, u(size))
        except OSError:
            pass
    return ImageFont.load_default(size=u(size))

def label(x, y, text, size, color=ink, style='regular', anchor='lt'):
    d.text((x, y), text, font=font(size, style), fill=color, anchor=anchor)

def rule(points, color=line, weight=1):
    d.line(points, fill=color, width=max(1, u(weight)))

pad = cfg['pad']
d.rectangle((pad, u(44), pad + u(54), u(48)), fill=accent)
label(pad, u(63), cfg['title'], 69, style='serif')
label(pad, u(147), cfg['subtitle'], 23, muted)
label(cfg['width'] - pad, u(51), 'CHRONICLES OF THE CINDER CROWN', 19, muted, 'bold', 'rt')

for pane in cfg['panels']:
    x, y, w, h = [pane[key] for key in ('x', 'y', 'width', 'height')]
    rule([(x, y), (x+w-1, y), (x+w-1, y+h-1), (x, y+h-1), (x, y)])
    label(x + u(2), y + h + u(13), pane['caption'], 25, style='bold')
    if 'ruler' not in pane:
        continue
    scale_bar = pane['ruler']
    ruler_x = x + u(205)
    marks = scale_bar['marks']
    rule([(ruler_x, y + marks[0]['row']), (ruler_x, y + marks[-1]['row'])], '#83796a', 1)
    for tick in scale_bar['steps']:
        rule([(ruler_x - u(7), y + tick), (ruler_x, y + tick)], '#9f9688')
    for mark in marks:
        gy = y + mark['row']
        rule([(ruler_x - u(8), gy), (ruler_x + u(27), gy)], accent, 2)
        label(ruler_x - u(16), gy - u(12), mark['value'], 23, ink, 'mono', 'rt')
        label(ruler_x - u(16), gy + u(14), mark['label'], 17, muted, 'regular', 'rt')
    rx = x + w - u(36)
    top = y + scale_bar['referenceTop']
    bottom = y + scale_bar['referenceBottom']
    rule([(rx, top), (rx, bottom)], '#a69c8d')
    rule([(rx - u(10), top), (rx, top)], '#a69c8d')
    rule([(rx - u(10), bottom), (rx, bottom)], '#a69c8d')
    label(rx - u(14), top - u(7), '1.750 m', 19, muted, 'mono', 'rt')
    label(rx - u(14), top + u(18), 'reference', 16, muted, 'regular', 'rt')

img.save(sys.argv[2], 'PNG', compress_level=5)
`;

async function finishPng(pixels, layout, out) {
  await mkdir(path.dirname(out), { recursive: true });
  const temp = `${out}.${randomUUID()}.tmp`;
  try {
    await new Promise((resolve, reject) => {
      const child = spawn(process.env.SEED_PROOF_PYTHON || 'python3',
        ['-c', LETTER_PROOF, JSON.stringify(layout), temp], { stdio: ['pipe', 'ignore', 'pipe'] });
      let error = '';
      child.stderr.setEncoding('utf8').on('data', (chunk) => { error += chunk; });
      // If Python exits before it reads the image, its exit status contains
      // the useful error (for example Pillow is missing).
      child.stdin.on('error', () => {});
      child.on('error', reject);
      child.on('close', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`Could not letter proof (Python 3 with Pillow): ${error.trim() || code}`));
      });
      child.stdin.end(pixels);
    });
    await rename(temp, out);
  } finally {
    await rm(temp, { force: true });
  }
}

export async function renderHeroSheet(model, { id, title = TITLES[id] ?? 'Hero wearable', out, scale = 1 } = {}) {
  if (!out || !Number.isFinite(scale) || scale <= 0) throw new Error('Provide an output PNG path and positive scale');
  const isBody = id === 'base';
  const shots = isBody ? BODY_VIEWS : OUTFIT_VIEWS;
  const cols = isBody ? 3 : 4;
  const px = (n) => Math.round(n * scale);
  const panelWidth = px(760);
  const panelHeight = px(848);
  const gap = px(16);
  const pad = px(56);
  const header = px(195);
  const caption = px(63);
  const width = cols * panelWidth + (cols - 1) * gap + pad * 2;
  const height = header + 2 * (panelHeight + caption) + gap + pad;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const paper = 0xffedf4f7;
  new Uint32Array(pixels.buffer).fill(paper);
  const measured = measureBody(model.body);
  const metric = [`${measured.height.toFixed(3)} m body`, `${Math.round(measured.unit * 1000)} mm voxels`];
  if (isBody) metric.splice(1, 0, `${measured.head.toFixed(3)} m head`, `${(measured.height / measured.head).toFixed(2)} heads`);
  else metric.push(`${model.garments.length} fitted ${model.garments.length === 1 ? 'piece' : 'pieces'}`);
  const panels = [];
  const views = [];
  const snapshots = new Map();
  for (const [i, shot] of shots.entries()) {
    const pose = shot.pose ?? 'neutral';
    if (!snapshots.has(pose)) {
      model.pose(pose);
      snapshots.set(pose, snapshotHeroMesh(model.group));
    }
    const parts = snapshots.get(pose);
    const frame = renderStudioFrame(parts, {
      ...FULL, ...closeupFraming(parts, shot), width: panelWidth, height: panelHeight,
    });
    const x = pad + (i % cols) * (panelWidth + gap);
    const y = header + Math.floor(i / cols) * (panelHeight + caption + gap);
    blit(pixels, width, frame, x, y, panelWidth, panelHeight);
    const panel = { x, y, width: panelWidth, height: panelHeight, caption: shot.caption };
    if (shot.ruler) panel.ruler = makeRuler(frame, model.body, measured);
    panels.push(panel);
    views.push({ view: shot.view, pose, x, y, width: panelWidth, height: panelHeight,
      vertices: frame.vertices, triangles: frame.triangles });
  }
  model.pose('neutral');
  const absolute = path.resolve(out);
  await finishPng(pixels, { width, height, pad, scale, accent: COLORS[id] ?? COLORS.base,
    title, subtitle: metric.join('  /  '), panels }, absolute);
  return { out: absolute, width, height, views };
}

async function main() {
  const { values } = parseArgs({ options: { out: { type: 'string' }, only: { type: 'string' },
    scale: { type: 'string', default: '1' }, help: { type: 'boolean' } } });
  if (values.help) {
    console.log('Usage: node scripts/engineering/render-hero-wardrobe.mjs --out <directory> [--only base|lion|ranger] [--scale 1]');
    return;
  }
  if (!values.out) throw new Error('Pass --out to select the proof directory');
  const ids = values.only ? [values.only] : Object.keys(TITLES);
  const { buildHeroModel } = await import('../../src/avatar/hero/HeroModel.js');
  for (const id of ids) {
    if (!Object.hasOwn(TITLES, id)) throw new Error(`Unknown hero proof ${id}`);
    const model = buildHeroModel(id);
    try {
      const report = await renderHeroSheet(model, { id, scale: Number(values.scale),
        out: path.join(values.out, `astra_8head_wardrobe_proof_${id}.png`) });
      console.log(JSON.stringify(report));
    } finally {
      model.dispose();
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
