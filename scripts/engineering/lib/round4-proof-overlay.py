"""Paint the captured Godot HUD over an offline replay frame using Pillow."""

import json
import math
import sys
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, PngImagePlugin


SALT = '#fff4d9'
OCHRE = '#ffcf8c'
BRONZE = (181, 150, 110, 230)
OUTLINE = (5, 17, 24, 230)
LEDGER = (9, 28, 37, 246)
CHIP = (14, 27, 33, 240)
TAB_TITLES = {'all': '全部', 'dialogue': '对话', 'action': '行动与战斗', 'system': '系统'}
TAGS = {'dialogue': ('对话', '#8de1cf'), 'action': ('行动', '#ffb58c'), 'system': ('系统', '#b4cde5')}
FONT_PATHS = {
    'copy': (
        '/System/Library/Fonts/Hiragino Sans GB.ttc',
        '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
        '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',
        'C:/Windows/Fonts/msyh.ttc',
    ),
    'title': (
        '/System/Library/Fonts/Supplemental/Songti.ttc',
        '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc',
        'C:/Windows/Fonts/simsun.ttc',
    ),
    'latin': (
        '/System/Library/Fonts/Supplemental/Arial.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        'C:/Windows/Fonts/arial.ttf',
    ),
}


@lru_cache
def font(size, style='copy'):
    for name in FONT_PATHS[style]:
        if Path(name).is_file():
            return ImageFont.truetype(name, size)
    if style == 'title':
        return font(size)
    if style == 'latin':
        return ImageFont.load_default(size)
    raise RuntimeError('No CJK font is installed for the captured HUD text')


@lru_cache
def atlas_index(directory):
    with open(Path(directory) / 'icon-manifest.json', encoding='utf-8') as file:
        return json.load(file)


@lru_cache
def atlas_page(directory, page):
    with Image.open(Path(directory) / Path(page).name) as image:
        return image.convert('RGBA')


def icon(directory, icon_id, size):
    index = atlas_index(directory)
    entry = index['assets'].get(icon_id)
    if not entry:
        return None
    x, y, width, height = entry['rect']
    page_info = index['pages'][entry['page']]
    source = atlas_page(directory, page_info['url'])
    return source.crop((x, y, x + width, y + height)).resize((size, size), Image.Resampling.LANCZOS)


def user_lines(draw, message, text_font, first_width, remaining_width):
    line = ''
    width = first_width
    for char in message:
        if char == '\n':
            yield line
            line = ''
            width = remaining_width
        elif line and draw.textlength(line + char, font=text_font) > width:
            yield line
            line = char
            width = remaining_width
        else:
            line += char
    yield line


class Overlay:
    def __init__(self, shot, atlas_dir):
        self.shot = shot
        self.atlas_dir = atlas_dir
        self.hud = shot['hud']
        self.controls = {control['name']: control for control in self.hud.get('ui_layout_audit', {}).get('controls', [])}
        ui_size = self.controls.get('SeedHudRoot', {}).get('rect', [0, 0, *shot['viewport']])[2:4]
        self.sx = shot['width'] / ui_size[0]
        self.sy = shot['height'] / ui_size[1]
        self.layer = Image.new('RGBA', (shot['width'], shot['height']))
        self.draw = ImageDraw.Draw(self.layer)
        self.dock_rows = 0
        self.hotbar_icons = 0

    def size(self, value):
        return max(1, round(value * self.sy))

    def rect(self, value):
        if isinstance(value, dict):
            value = [value['x'], value['y'], value['width'], value['height']]
        x, y, w, h = value
        return (round(x * self.sx), round(y * self.sy), round((x + w) * self.sx), round((y + h) * self.sy))

    def control_rect(self, name):
        rect = self.controls.get(name, {}).get('rect')
        return self.rect(rect) if rect else None

    def plate(self, rect, fill=LEDGER, rim=BRONZE, radius=5):
        self.draw.rounded_rectangle(rect, self.size(radius), fill=fill, outline=rim, width=self.size(1))

    def centered(self, rect, value, size, fill=SALT):
        self.draw.text(((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2), value, fill=fill, font=font(self.size(size)), anchor='mm')

    def stamp(self):
        label = self.shot['provenance_label']
        text = font(self.size(11), 'latin')
        l = round(18 * self.sx)
        t = self.size(15)
        pad = self.size(8)
        w = math.ceil(self.draw.textlength(label, font=text))
        rect = (l, t, l + w + 2 * pad, t + self.size(25))
        self.plate(rect, (6, 17, 25, 222), (141, 147, 147, 136), radius=3)
        self.draw.text((l + pad, (rect[1] + rect[3]) / 2), label, font=text, fill='#dae8e8', anchor='lm')

    def reticle(self):
        if self.hud.get('crosshair_visible') is False:
            return
        direct_rect = self.hud.get('crosshair_screen_rect_px')
        box = self.rect(direct_rect) if direct_rect else self.control_rect('FirstPersonReticle')
        if not box:
            return
        cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
        mode = self.hud.get('reticle_and_notifications', {}).get('reticle_mode')
        if mode == 'combat_lock':
            lines = [((a * 12, b * 6), (a * 12, b * 12), (a * 6, b * 12)) for a in (-1, 1) for b in (-1, 1)]
        elif mode == 'interact':
            lines = [[(0, -8), (8, 0), (0, 8), (-8, 0), (0, -8)]]
        else:
            lines = [((a * 4, b * 4), (a * 7, b * 7)) for a, b in [(0, 1), (0, -1), (1, 0), (-1, 0)]]
        for line in lines:
            points = [(cx + x * self.sx, cy + y * self.sy) for x, y in line]
            self.draw.line(points, fill=OUTLINE, width=self.size(3.5), joint='curve')
            self.draw.line(points, fill=SALT if mode == 'default' else OCHRE, width=self.size(1.25), joint='curve')
        for radius, color in [(2.6, OUTLINE), (1.5, SALT)]:
            r = self.size(radius)
            self.draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)

    def hotbar(self):
        for slot in self.hud.get('hotbar', {}).get('slots', []):
            box = self.control_rect(f"HotbarSlot_{slot['slot']}")
            if not box:
                continue
            self.plate(box, CHIP, OCHRE if slot.get('active') else BRONZE, radius=3)
            x, y, right, bottom = box
            size = min(right - x - self.size(4), bottom - y - self.size(4), self.size(32))
            sprite = icon(self.atlas_dir, slot.get('atlas_id'), size) if size > 0 and slot.get('atlas_id') else None
            if sprite:
                self.layer.alpha_composite(sprite, ((x + right - size) // 2, (y + bottom - size) // 2))
                self.hotbar_icons += 1
            self.draw.text((x + self.size(4), y + self.size(3)), str(slot['slot']), font=font(self.size(9), 'latin'), fill=SALT, anchor='lt', stroke_width=1, stroke_fill=OUTLINE)

    def interaction_prompt(self):
        prompt = self.hud.get('hotbar', {}).get('interaction_prompt', {})
        if not prompt.get('visible') or not prompt.get('screen_rect_px') or not prompt.get('text'):
            return
        box = self.rect(prompt['screen_rect_px'])
        self.plate(box, radius=3)
        self.centered(box, prompt['text'], 13)

    def event_dock(self):
        event = self.hud.get('event_dock')
        if not event or not event.get('visible', True):
            return
        expanded = event.get('expanded', event.get('open', False))
        toggle = event.get('toggle_rect')
        if toggle:
            box = self.rect(toggle)
            self.plate(box, CHIP, BRONZE, radius=3)
            self.centered(box, event.get('toggle_text', '收起  [L]' if expanded else '事件记录  [L]'), 13)
        if not expanded:
            return

        box = self.rect(event.get('screen_rect_px') or event['rect'])
        l, t, r, b = box
        self.plate(box)
        inset = self.size(12)
        pad = self.size(5)
        title = event['caption']
        title_font = font(self.size(17), 'title')
        self.draw.text((l + inset, t + self.size(10)), title, font=title_font, fill=OCHRE, anchor='lt')
        count = event.get('visible_count')
        if count is not None:
            x = l + inset + self.draw.textlength(title, font=title_font) + self.size(10)
            self.draw.text((x, t + self.size(13)), f'{count} 条', font=font(self.size(12)), fill='#b2c9ca', anchor='lt')
        latest = (r - inset - self.size(70), t + pad, r - inset, t + self.size(32))
        self.plate(latest, CHIP, BRONZE, radius=3)
        self.centered(latest, '回到最新', 13)

        selected = event.get('category')
        tab_x = l + inset
        tab_font = font(self.size(14))
        for tab in event.get('tabs', []):
            tab_width = math.ceil(self.draw.textlength(tab, font=tab_font) + self.size(20))
            tab_rect = (tab_x, t + self.size(37), tab_x + tab_width, t + self.size(62))
            is_current = TAB_TITLES.get(selected) == tab
            if is_current:
                self.plate(tab_rect, (33, 66, 74, 255), OCHRE, radius=3)
            self.centered(tab_rect, tab, 14, OCHRE if is_current else '#b2c9ca')
            tab_x += tab_width

        content = self.rect(event['content_rect']) if event.get('content_rect') else (l + inset, t + self.size(63), r - inset, b - inset)
        cl, ct, cr, cb = content
        if cb <= ct or cr <= cl:
            raise ValueError(f"{self.shot['id']} captured an empty event-dock body")
        body = Image.new('RGBA', (cr - cl, cb - ct), (4, 14, 18, 140))
        draw = ImageDraw.Draw(body)
        style = font(self.size(14))
        line_step = self.size(18)
        rows = event.get('visible_rows', event.get('rows', []))
        for index, row in enumerate(rows):
            text = row.get('message', row.get('text', ''))
            y = round(row['y'] * self.sy) if 'y' in row else pad + index * line_step
            x = pad
            time = row.get('time', '')
            if time:
                stamp = time + '  '
                draw.text((x, y), stamp, font=style, fill='#9eb5b8', anchor='lt')
                x += draw.textlength(stamp, font=style)
            if selected == 'all' and row.get('category') in TAGS:
                tag, ink = TAGS[row['category']]
                draw.text((x, y), tag, font=style, fill=ink, anchor='lt')
                x += draw.textlength(tag + '  ', font=style)
            for line in user_lines(draw, text, style, cr - cl - x - pad, cr - cl - pad * 2):
                draw.text((x, y), line, font=style, fill=SALT, anchor='lt')
                y += line_step
                x = pad
            self.dock_rows += 1
        if not rows and event.get('visible_text'):
            draw.text((pad, pad), event['visible_text'], font=style, fill=SALT, anchor='lt')
        self.layer.alpha_composite(body, (cl, ct))

    def save(self):
        with Image.open(self.shot['source']) as source:
            if source.format != 'PNG' or source.size != self.layer.size:
                raise ValueError(f"{self.shot['id']} input must be a {self.layer.width}x{self.layer.height} PNG")
            image = source.convert('RGBA')
        if self.shot['show_hud']:
            self.reticle()
            self.hotbar()
            self.interaction_prompt()
            self.event_dock()
        self.stamp()
        metadata = PngImagePlugin.PngInfo()
        for name, value in self.shot['png_info'].items():
            metadata.add_text(name, str(value))
        result = Image.alpha_composite(image, self.layer).convert('RGB')
        temp_path = Path(self.shot['target']).with_suffix('.tmp')
        result.save(temp_path, format='PNG', pnginfo=metadata)
        temp_path.replace(self.shot['target'])
        return {'id': self.shot['id'], 'eventRowsDrawn': self.dock_rows, 'atlasIconsDrawn': self.hotbar_icons}


if __name__ == '__main__':
    config = json.load(sys.stdin)
    results = [Overlay(shot, config['atlas_dir']).save() for shot in config['shots']]
    json.dump(results, sys.stdout)
