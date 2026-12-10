"""Refresh the standalone lab controls in the standalone lecture HTML files."""
import base64
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets' / 'labs'

def source(name):
    return (ASSETS / name).read_text()

def module_url(source_code):
    encoded = base64.b64encode(source_code.encode()).decode('ascii')
    return 'data:text/javascript;base64,' + encoded

def generated(page, name, first_pattern, content):
    start, end = f'<!-- begin {name} -->', f'<!-- end {name} -->'
    pattern = re.escape(start) + '.*?' + re.escape(end) if start in page else first_pattern
    updated, count = re.subn(pattern, lambda _: start + content + end, page, count=1, flags=re.S)
    if not count:
        raise ValueError(f'Missing insertion point for {name}')
    return updated

def sync():
    style = '<style>' + source('experiments.css') + '</style>'
    player = '<script>' + source('experiments.js') + '</script>'
    math = module_url(source('three-math.js'))
    orbit = source('three-viewport.js').replace("from './three-math.js'", f"from '{math}'")
    for path in sorted(p for p in (ROOT / 'episodes').glob('*/index.html') if p.parent.name.isdecimal()):
        html = path.read_text()
        if 'data-reading-slug=' not in html:
            continue
        page = generated(html, 'lab styles', r'<link rel="stylesheet" href="(?:\.\./)?assets/labs/experiments\.css">', style)
        runtime = player
        if 'data-reading-slug="quantum-mechanics"' in page:
            license_note = source('three-LICENSE.txt')
            runtime = ('<script type="text/plain" id="reader-orbit-module">' + module_url(orbit) +
                       '</script>\n<!-- ' + license_note + ' -->\n' + player)
        page = generated(page, 'lab runtime', r'<script src="(?:\.\./)?assets/labs/experiments\.js"></script>', runtime)
        path.write_text(page)

if __name__ == '__main__':
    sync()
