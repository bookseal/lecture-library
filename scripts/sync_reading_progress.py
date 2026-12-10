"""Embed reading progress in the catalog and standalone lectures."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]


def sync(page):
    html = page.read_text()
    if page != root / 'index.html' and 'data-reading-slug=' not in html:
        return  # Historical redirect.
    scripts = []
    if page == root / 'index.html' or 'data-reading-slug="llm-pretraining"' in html:
        scripts.append('llm-merged-progress')
    scripts.append('reading-progress')
    for name in scripts:
        html = re.sub(rf'<script id="{name}">.*?</script>', '', html, flags=re.S)
        script = f'<script id="{name}">\n' + (root / 'assets' / f'{name}.js').read_text() + '</script>'
        html = html.replace('</body>', script + '</body>')
    page.write_text(html)


if __name__ == '__main__':
    sync(root / 'index.html')
    for page in sorted((root / 'episodes').glob('*/index.html')):
        if page.parent.name.isdecimal():
            sync(page)
