"""Build the compact reader activity index from the activities in chapter order."""
from collections import Counter
from html import escape, unescape
from pathlib import Path
import re
from urllib.parse import urlsplit

from sync_lab_counts import Activities


ROOT = Path(__file__).resolve().parents[1]
BLOCK = re.compile(r'<(?:aside class="(?:domain-activity|world-gate|chapter-station)"[^>]*>.*?</aside>|figure class="experiment"[^>]*>\s*<h3[^>]*>.*?</h3>|div class="reader-lab"[^>]*>\s*<h3[^>]*>.*?</h3>)', re.S)


def sync(path):
    html = path.read_text()
    catalog = Activities()
    catalog.feed(html)
    entries = {}
    for section in re.finditer(r'<section\b[^>]*\bid="c(\d+)"[^>]*>(.*?)</section>', html, re.S):
        chapter, content = section.groups()
        for match in BLOCK.finditer(content):
            block = match.group()
            heading = re.search(r'<h3[^>]*id="([^"]+)"[^>]*>(.*?)</h3>', block, re.S)
            if heading:
                anchor, title = heading.groups()
            else:
                anchor = re.search(r'<aside[^>]*id="([^"]+)"', block)[1]
                title = re.search(r'<strong>(.*?)</strong>', block, re.S)[1]
            if block.startswith('<figure'):
                key = 'figure:' + re.search(r'data-lab="([^"]+)"', block)[1]
            elif block.startswith('<div'):
                key = '#' + anchor
            else:
                key = unescape(re.search(r'<a [^>]*href="([^"]+)"', block)[1])
                url = urlsplit(key)
                if not url.path and url.fragment:
                    key = '#' + url.fragment
            if key in catalog.keys:
                entries[key] = (chapter, anchor, unescape(re.sub('<[^>]+>', '', title)))
    if entries.keys() != catalog.keys:
        raise ValueError((path, catalog.keys - entries.keys()))
    nav = re.search(r'<ol id="toc-list">.*?</ol>', html, re.S).group()
    nav = nav.replace(' class="toc-lab"', '')
    nav = re.sub(r'<small class="chapter-lab-count">실습 [0-9]+(?:개)?</small>', '', nav)
    rows = []
    for chapter, anchor, title in entries.values():
        href = f'href="#{anchor}"'
        if nav.count(href) != 1:
            raise ValueError((path, anchor))
        nav = nav.replace('<a ' + href, '<a class="toc-lab" ' + href)
        rows.append(f'<li><a {href}><small>{chapter}장</small> {escape(title)}</a></li>')
    for chapter, count in Counter(row[0] for row in entries.values()).items():
        # The older readers include other attributes on chapter links.
        pattern = rf'(<a\b(?=[^>]*class="chapter-link")(?=[^>]*href="#c{chapter}")[^>]*>[^<]*)(</a>)'
        nav, found = re.subn(pattern, lambda match: match[1] + f'<small class="chapter-lab-count">실습 {count}개</small>' + match[2], nav)
        if found != 1:
            raise ValueError((path, chapter, 'chapter link'))
    picker = ('<details class="toc-labs" id="toc-labs"><summary>실습 '
              f'{len(rows)}개</summary><ul>{"".join(rows)}</ul></details>')
    updated = re.sub(r'(?:<details class="toc-labs".*?</details>)?<ol id="toc-list">.*?</ol>',
                     lambda _: picker + nav, html, count=1, flags=re.S)
    updated = updated.replace('aria-controls="toc-list"', 'aria-controls="toc-labs toc-list"')
    if updated != html:
        path.write_text(updated)


if __name__ == '__main__':
    for page in (ROOT / 'episodes').glob('*/index.html'):
        if page.parent.name.isdecimal() and 'data-reading-slug=' in page.read_text():
            sync(page)
