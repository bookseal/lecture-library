"""Embed reading progress in the catalog and standalone lectures."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
script = '<script id="reading-progress">\n' + (root / 'assets/reading-progress.js').read_text() + '</script>'
for page in [root / 'index.html', *sorted((root / 'episodes').glob('*/index.html'))]:
    html = re.sub(r'<script id="reading-progress">.*?</script>', '', page.read_text(), flags=re.S)
    page.write_text(html.replace('</body>', script + '</body>'))
