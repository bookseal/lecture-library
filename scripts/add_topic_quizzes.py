"""Add a text-grounded check after every TOC subtopic in episode one."""
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / 'episodes' / '1' / 'index.html'
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}


class Node:
    def __init__(self, tag, attrs, start, parent=None):
        self.tag, self.attrs, self.start, self.parent = tag, dict(attrs), start, parent
        self.children, self.end = [], None


class Tree(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.line_starts = [0]
        self.line_starts.extend(i + 1 for i, c in enumerate(source) if c == '\n')
        self.root = Node('root', {}, 0)
        self.stack = [self.root]

    def source_offset(self):
        line, col = self.getpos()
        return self.line_starts[line - 1] + col

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.source_offset(), self.stack[-1])
        node.parent.children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        node = Node(tag, attrs, self.source_offset(), self.stack[-1])
        node.parent.children.append(node)
        node.end = self.getpos()

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                node = self.stack[i]
                node.end = self.source.find('>', self.source_offset()) + 1
                del self.stack[i:]
                return


def walk(node):
    for child in node.children:
        yield child
        yield from walk(child)


def has_class(node, name):
    return name in node.attrs.get('class', '').split()


def section_parent(node, section):
    while node.parent is not section and node.parent is not None:
        node = node.parent
    return node


def strip_html(value):
    value = re.sub(r'<(script|style|svg|video)\b[^>]*>.*?</\1\s*>', ' ', value, flags=re.S | re.I)
    value = re.sub(r'<[^>]+>', ' ', value)
    return re.sub(r'\s+', ' ', unescape(value)).strip()


def sentences(block):
    found = []
    for match in re.finditer(r'<(p|figcaption)\b[^>]*>(.*?)</\1\s*>', block, flags=re.S | re.I):
        value = strip_html(match.group(2))
        value = re.sub(r'^\d{1,2}:\d{2}(?::\d{2})?\s*', '', value)
        for part in re.split(r'(?<=[!?。！？])\s*|(?<!\d)\.(?!\d)\s*', value):
            part = part.strip(' ·')
            if len(part) >= 10 and part not in found:
                found.append(part)
    return found


def short(value, limit=150):
    if len(value) <= limit:
        return value
    cut = value.rfind(' ', 0, limit - 1)
    return value[:cut if cut > 80 else limit - 1].rstrip() + '…'


def sim(a, b):
    words = lambda s: set(re.findall(r'[가-힣A-Za-z0-9]{2,}', s))
    x, y = words(a), words(b)
    return len(x & y) / max(1, len(x | y))


STOP = {'비유', '정의', '다시', '보기', '이해', '확인', '살펴보기', '과정', '설명', '소주제', '짚고', '가기', '실험', '검토', '비교', '무엇', '어떻게', '까지', '에서', '으로', '하는', '하는가', '읽기', '퀴즈'}


def answer_for(title, block):
    # shortcut: choose a sentence by heading overlap; curate manually if the source block has no clear sentence.
    candidates = sentences(block)
    if not candidates:
        return ''
    terms = set(re.findall(r'[가-힣A-Za-z0-9]{2,}', title)) - STOP
    if not terms:
        return candidates[0]
    def score(text):
        words = set(re.findall(r'[가-힣A-Za-z0-9]{2,}', text)) - STOP
        return 3 * len(terms & words) / max(1, len(terms)) + min(1, len(text) / 120) * .1
    return max(candidates, key=score)


def timestamp_link(section_html, local_offset):
    links = list(re.finditer(r'<a\b[^>]*href="(https://www\.youtube\.com/watch\?v=[^"]+)"[^>]*>', section_html, flags=re.I))
    timed = [link for link in links if re.search(r'&(?:amp;)?t=\d+s', link.group(1))]
    choices = timed or links
    return min(choices, key=lambda link: abs(link.start() - local_offset)).group(1) if choices else ''


def main():
    source = PAGE.read_text()
    source = re.sub(r'<!-- topic-quiz:start -->.*?<!-- topic-quiz:end -->\s*', '', source, flags=re.S)
    style = '<style id="topic-quiz-style">.topic-quiz h4{margin:.1em 0 .6em;font-size:1.05em}</style>'
    if 'id="topic-quiz-style"' not in source:
        source = source.replace('</head>', style + '</head>')
    parser = Tree(source)
    parser.feed(source)
    nodes = list(walk(parser.root))
    sections = [n for n in nodes if n.tag == 'section' and re.fullmatch(r'c\d+', n.attrs.get('id', ''))]
    inserts = []
    for section in sections:
        headings = [n for n in walk(section) if n.tag == 'h3' and n.attrs.get('id')]
        topics = [h for h in headings if not any(has_class(p, 'quiz') for p in ancestors(h, section))]
        records = []
        for index, heading in enumerate(topics):
            next_heading = next((h for h in headings if h.start > heading.start), None)
            if not next_heading:
                continue
            top = section_parent(heading, section)
            next_top = section_parent(next_heading, section)
            at = next_heading.start if top is next_top else next_top.start
            block = source[heading.end:at]
            title = strip_html(source[heading.start:heading.end])
            answer = answer_for(title, block)
            if not answer:
                continue
            section_html = source[section.start:section.end or len(source)]
            link = timestamp_link(section_html, heading.start - section.start)
            records.append({'heading': heading, 'title': title, 'answer': answer, 'block': block, 'at': at, 'link':link})
        for index, record in enumerate(records):
            alternatives = []
            # Choose statements from other nearby TOC topics in the same chapter.
            for distance in range(1, len(records)):
                for candidate_index in (index - distance, index + distance):
                    if 0 <= candidate_index < len(records):
                        candidate = records[candidate_index]
                        for text in [candidate['answer'], *sentences(candidate['block'])[1:]]:
                            if text != record['answer'] and sim(text, record['answer']) < .55 and all(text != item[0] for item in alternatives):
                                alternatives.append((text, candidate['title']))
                                break
                    if len(alternatives) == 2:
                        break
                if len(alternatives) == 2:
                    break
            if len(alternatives) < 2:
                continue
            options = [(record['answer'], record['title'], True), (*alternatives[0], False), (*alternatives[1], False)]
            rotation = index % 3
            options = options[rotation:] + options[:rotation]
            qid = 'topic-quiz-' + record['heading'].attrs['id']
            qhtml = [f'<!-- topic-quiz:start --><div class="quiz topic-quiz" data-topic-anchor="{escape(record["heading"].attrs["id"], quote=True)}">',
                     f'<h4 id="{qid}">소주제 퀴즈</h4>',
                     f'<p>「{escape(record["title"])}」 부분의 본문에서 설명한 내용은?</p>',
                     '<div class="options">']
            for text, source_title, correct in options:
                note = (f'「{record["title"]}」의 본문에서 확인할 수 있는 설명입니다.' if correct else
                        f'이 설명은 「{source_title}」 소주제에서 다룹니다. 「{record["title"]}」에서는 “{short(record["answer"], 90)}”라고 설명합니다.')
                qhtml.append(f'<button type="button" data-right="{int(correct)}" data-note="{escape(note, quote=True)}">{escape(short(text))}</button>')
            qhtml.append('</div><p class="feedback" role="status"></p>')
            if record['link']:
                qhtml.append(f'<a class="time" href="{record["link"]}" target="_blank" rel="noopener noreferrer">원본에서 근거 듣기 ↗</a>')
            qhtml.append('</div><!-- topic-quiz:end -->')
            inserts.append((record['at'], ''.join(qhtml)))
    expected = sum(
        1 for section in sections for heading in walk(section)
        if heading.tag == 'h3' and heading.attrs.get('id') and
        not any(has_class(parent, 'quiz') for parent in ancestors(heading, section))
    )
    if len(inserts) != expected:
        raise RuntimeError(f'Generated {len(inserts)} of {expected} required topic quizzes.')
    for at, html in sorted(inserts, reverse=True):
        source = source[:at] + html + source[at:]
    PAGE.write_text(source)
    print(f'Added {len(inserts)} topic quizzes; existing chapter quizzes remain in place.')


def ancestors(node, stop):
    current = node.parent
    while current and current is not stop:
        yield current
        current = current.parent


if __name__ == '__main__':
    main()
