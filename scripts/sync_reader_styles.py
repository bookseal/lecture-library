"""Embed the shared reader stylesheet so downloaded lectures work offline."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
START = '<style id="reader-theme">'

if __name__ == '__main__':
    style = START + (ROOT / 'assets/reader.css').read_text() + '</style>'
    for lecture in sorted(p for p in (ROOT / 'episodes').glob('*/index.html') if p.parent.name.isdecimal()):
        html = lecture.read_text()
        if 'data-reading-slug=' not in html:
            continue
        head, body = html.split('</head>', 1)
        if START in head:
            before, old = head.split(START)
            _, after = old.split('</style>', 1)
            head = before + after
        lecture.write_text(head + style + '</head>' + body)
