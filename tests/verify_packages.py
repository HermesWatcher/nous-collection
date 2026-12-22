"""Validate the ten distribution archives and the desktop folder, and load each plugin once with Node.js."""
import hashlib
import json
from pathlib import Path
import shutil
import stat
import subprocess
import sys
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import build


def check(condition, message):
    if not condition:
        raise ValueError(message)


def load(script, plugin, themes, label):
    node = shutil.which('node')
    check(node, 'Install Node.js 22 or later. The verifier uses it to load every plugin.')
    run = subprocess.run([node, str(ROOT / 'tests' / 'check_plugin.mjs'), plugin, str(themes)],
                         input=script, capture_output=True)
    check(run.returncode == 0, label + ' does not load\n' + run.stderr.decode(errors='replace')[-1500:])


def verify():
    rows = (build.DIST / 'SHA256SUMS.txt').read_text(encoding='ascii').splitlines()
    sums = dict(row.split('  ', 1)[::-1] for row in rows)
    check(len(sums) == len(rows) == len(build.SCENES) + 1, 'Expected one checksum per ZIP')
    frames = json.loads(build.read('frames.json'))
    check(len(frames) == len(build.SCENES), 'Missing frame coordinates')
    for index in [None, *range(len(build.SCENES))]:
        title = 'Collection' if index is None else build.SCENES[index][1]
        slug = title.replace(' ', '-')
        folder = build.PREFIX if index is None else build.PREFIX + '-' + slug.lower()
        path = build.DIST / f'Nous-{slug}-v{build.VERSION}.zip'
        check(hashlib.sha256(path.read_bytes()).hexdigest() == sums[path.name], path.name)
        expected = {
            folder + '/plugin.js': build.bundle(index, folder, title),
            folder + '/README.md': build.instructions(index, folder, title),
            folder + '/Lucide-LICENSE.txt': (ROOT / 'LICENSES' / 'Lucide.txt').read_bytes(),
        }
        with ZipFile(path) as archive:
            names = archive.namelist()
            check(len(names) == len(expected) and set(names) == set(expected), path.name)
            for item in archive.infolist():
                check(stat.S_ISREG(item.external_attr >> 16), item.filename)
                check(len(expected[item.filename]) == item.file_size, item.filename)
                check(archive.read(item) == expected[item.filename], item.filename)
        load(expected[folder + '/plugin.js'], folder, len(build.SCENES) if index is None else 1, path.name)
        if index is None:
            desktop = ROOT / 'desktop'
            found = {folder + '/' + p.name: p.read_bytes() for p in desktop.iterdir()} if desktop.is_dir() else {}
            check(found == expected, 'The desktop folder is missing or stale. Desktop installs it from Git. '
                  'Run python build.py and commit it.')
        if index:
            check(len(frames[index]) == (10 if index == 8 else 9), title)
            for x, y, width, height in frames[index]:
                check(0 <= x < x + width <= 1254 and 0 <= y < y + height <= 1254, title)
        print(path.name, 'matches local sources and SHA256SUMS')


if __name__ == '__main__':
    verify()
