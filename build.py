"""Build one complete Hermes Desktop plugin and nine standalone plugins.

Also refreshes the desktop folder. Hermes Desktop's "Install from Git" copies that
folder, so commit it with every source change."""
import base64
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
VERSION = '2.3.1'
PREFIX = 'hermeswatcher-nous'
# Indexes match the runtime's palette and pose tables.
SCENES = [
    ('crew', 'After Hours', 'Click the sky to pass a star. Click the city to send all four out.'),
    ('tek', 'Evergreen', 'Start typing in an empty chat and Teknium opens his laptop.'),
    ('witch', 'Gold Rush', 'Rest the pointer on Witcheer’s sunglasses to get a “Peak”.'),
    ('emo', 'Blueprint', 'Tap emozilla for a repair, then sweep the tools away.'),
    ('dill', 'Shortwave', 'Tap Dill to radio the tower. Move through the jungle to stir the fireflies.'),
    ('calvin', 'Base Camp', 'Start typing and Calvin unfolds his map. Click the meadow to stoke the fire.'),
    ('bear', 'Neon Relay', 'Hover for coffee. Type to see Bear sketch on a tablet. Click the boulevard to send up a stack of windows.'),
    ('mark', 'Overclock', 'Type to see Mark S. work on a graphics card. Sweep the chips away and click the lab to spin the fans.'),
    ('florian', 'Night Tram', 'Tap Florian for a notification. Type to light up the signal bars. Sweep the app icons and click the street to call the tram.'),
]


def read(name):
    return (ROOT / 'src' / name).read_text(encoding='utf-8')


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def replace_once(source, before, after):
    if source.count(before) != 1:
        raise ValueError(f'Unexpected template for {before}')
    return source.replace(before, after)


def bundle(index, plugin_id, title):
    # All editions share a portrait atlas. After Hours needs the crew's four pose sheets.
    # Newer characters have dedicated portraits outside that atlas.
    keys = [s[0] for s in SCENES]
    landscapes = keys if index is None else [keys[index]]
    actors = keys[1:] if index is None else keys[1:5] if index == 0 else [keys[index]]
    portraits = ['cast-' + k for k in actors if k in keys[5:]]
    images = [*(['tram'] if 'florian' in landscapes else []), 'cast', *portraits, *landscapes, *('poses-' + k for k in actors)]
    art = {}
    for key in images:
        data = (ROOT / 'art' / (key + '.webp')).read_bytes()
        art[key] = 'data:image/webp;base64,' + base64.b64encode(data).decode('ascii')
    css = read('art.css') + '\n' + read('host.css')
    pieces = {
        'ART': 'const art=' + compact(art) + '\nconst css=' + compact(css),
        'THEMES': read('themes.js'),
        'PILE': read('pile.js'),
        'SKY': read('sky.js') + '\n' + read('signals.js'),
        'LIVING': 'const frames=' + read('frames.json') + '\n' + read('living.js') + '\n' + read('world.js'),
    }
    template = read('plugin.template.js')
    if index is not None:
        # Keep scene indexes stable, including the crew at index zero.
        template = template.replace(PREFIX, plugin_id)
        edits = [
            ('HermesWatcher · Nous Collection', 'HermesWatcher · ' + title),
            ("p=>s===p.name||s.startsWith(p.name+'-accent-')",
             f"(p,j)=>j==={index}&&(s===p.name||s.startsWith(p.name+'-accent-'))"),
            ('of palettes.entries()){', f'of palettes.entries()){{\n   if(i!=={index})continue'),
            ('area:PALETTE_AREA,id,data:', f"area:PALETTE_AREA,id:'{plugin_id}.'+id,data:"),
            ("label:'Nous · '+label", f"label:id.startsWith('show-')?'Nous · '+label:'{title} · '+label"),
            # Give an outgoing standalone plugin time to detach first, in either order.
            ('});sync()', '});task=requestAnimationFrame(sync)'),
            ('clearTimeout(tail);delete html.dataset.ncStatus',
             'clearTimeout(tail);if(active!==-1)delete html.dataset.ncStatus'),
        ]
        for before, after in edits:
            template = replace_once(template, before, after)
    code = re.sub(r'// @([A-Z]+)', lambda m: pieces.pop(m[1]), template)
    if pieces:
        raise ValueError('Missing template markers')
    return code.encode('utf-8')


def instructions(index, plugin_id, title):
    label = 'Nous' if index is None else title
    choices = SCENES if index is None else [SCENES[index]]
    tips = '\n'.join(f'- **{name}** · {hint}' for _, name, hint in choices)
    return f"""# Nous · {title} · v{VERSION}

An independent Hermes Desktop theme project by HermesWatcher.

## Install

1. Quit Hermes Desktop. Use either the full collection or any combination of individual themes.
   Move previous or overlapping folders outside the desktop-plugins directory first.
2. Copy the entire folder named `{plugin_id}` into the desktop-plugins directory in your Hermes home.
   Check that the result ends in `desktop-plugins/{plugin_id}/plugin.js`.
3. Reopen Desktop, start a new chat and press Ctrl+K or Cmd+K. Search for a theme by name and select it.

## Try it

{tips}

Sweep across the top of the prompt. Click a character for a reaction. In Alive mode, click the
sky or the landscape to start a trip. Give the characters a moment to return before trying again.

Search the command palette for **{label} · Alive**, **{label} · Interactive** or **{label} · Ambient**.
**{label} · Toggle motion** pauses the scene. **{label} · Toggle silhouette** switches to portraits.
Your operating system's reduced-motion setting takes priority. Artwork clears when the conversation starts.

To uninstall, choose another theme, quit Desktop, move this folder outside desktop-plugins and reopen.

## License and credits

The MIT license below covers HermesWatcher’s original code only. Artwork and media,
including images embedded in plugin.js, are excluded. Lucide and Feather icons retain
their own notices in Lucide-LICENSE.txt. Keep both files with the plugin.

Base Camp was contributed by [Calvin (@calvinnwq)](https://github.com/calvinnwq) in [#1](https://github.com/HermesWatcher/nous-collection/pull/1).

The artwork interprets avatar references. This project is
independent of Nous Research. See https://github.com/HermesWatcher/nous-collection for the guide and credits.

{(ROOT / "LICENSE").read_text(encoding="utf-8").rstrip()}
""".encode('utf-8')


def build(index):
    title = 'Collection' if index is None else SCENES[index][1]
    slug = title.replace(' ', '-')
    plugin_id = PREFIX if index is None else PREFIX + '-' + slug.lower()
    path = DIST / f'Nous-{slug}-v{VERSION}.zip'
    files = {
        'plugin.js': bundle(index, plugin_id, title),
        'README.md': instructions(index, plugin_id, title),
        'Lucide-LICENSE.txt': (ROOT / 'LICENSES' / 'Lucide.txt').read_bytes(),
    }
    if index is None:
        (ROOT / 'desktop').mkdir(exist_ok=True)
        for name, content in files.items():
            (ROOT / 'desktop' / name).write_bytes(content)
    with ZipFile(path, 'w') as archive:
        for name, content in files.items():
            entry = ZipInfo(f'{plugin_id}/{name}', (2026, 12, 22, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as archive:
        if archive.testzip() or len(archive.namelist()) != len(files):
            raise ValueError(f'Invalid package {path.name}')
        for name, content in files.items():
            if archive.read(f'{plugin_id}/{name}') != content:
                raise ValueError(f'Content mismatch in {name}')
    print(path.name, path.stat().st_size, 'bytes')
    return hashlib.sha256(path.read_bytes()).hexdigest() + '  ' + path.name + '\n'


if __name__ == '__main__':
    DIST.mkdir(exist_ok=True)
    sums = [build(i) for i in [None, *range(len(SCENES))]]
    (DIST / 'SHA256SUMS.txt').write_bytes(''.join(sorted(sums)).encode('ascii'))
