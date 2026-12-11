"""Add an authored conceptual quiz after every TOC subtopic in episodes 1-11."""
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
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


def short(value, limit=150):
    if len(value) <= limit:
        return value
    cut = value.rfind(' ', 0, limit - 1)
    return value[:cut if cut > 80 else limit - 1].rstrip() + '…'


def timestamp_link(section_html, local_offset):
    links = list(re.finditer(r'<a\b[^>]*href="(https://www\.youtube\.com/watch\?v=[^"]+)"[^>]*>', section_html, flags=re.I))
    timed = [link for link in links if re.search(r'&(?:amp;)?t=\d+s', link.group(1))]
    choices = timed or links
    return min(choices, key=lambda link: abs(link.start() - local_offset)).group(1) if choices else ''


def add_episode(episode):
    page = ROOT / 'episodes' / str(episode) / 'index.html'
    questions = ROOT / 'episodes' / str(episode) / 'topic-questions.json'
    if not questions.exists():
        raise RuntimeError(f'Missing authored quiz bank: {questions}')
    source = page.read_text()
    question_bank = json.loads(questions.read_text())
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
            section_html = source[section.start:section.end or len(source)]
            link = timestamp_link(section_html, heading.start - section.start)
            topic_id = heading.attrs['id']
            if topic_id not in question_bank:
                raise RuntimeError(f'Missing authored quiz for {topic_id}.')
            question, answer, wrong, rationale = question_bank[topic_id]
            if len(wrong) != 2:
                raise RuntimeError(f'{topic_id} must have two distractors.')
            records.append({'heading': heading, 'question': question, 'answer': answer,
                            'wrong': wrong, 'rationale': rationale, 'at': at, 'link':link})
        for index, record in enumerate(records):
            options = [(record['answer'], True), *((wrong, False) for wrong in record['wrong'])]
            rotation = index % 3
            options = options[rotation:] + options[:rotation]
            qid = 'topic-quiz-' + record['heading'].attrs['id']
            qhtml = [f'<!-- topic-quiz:start --><div class="quiz topic-quiz" data-topic-anchor="{escape(record["heading"].attrs["id"], quote=True)}">',
                     f'<h4 id="{qid}">소주제 퀴즈</h4>',
                     f'<p>{escape(record["question"])}</p>',
                     '<div class="options">']
            for text, correct in options:
                note = ('정답입니다. ' if correct else f'이 선택지는 “{text}”라고 보지만, ') + record['rationale']
                qhtml.append(f'<button type="button" data-right="{int(correct)}" data-note="{escape(note, quote=True)}">{escape(short(text))}</button>')
            qhtml.append('</div><p class="feedback" role="status"></p>')
            if record['link']:
                qhtml.append(f'<a class="time" href="{record["link"]}" target="_blank" rel="noopener noreferrer">원본에서 근거 듣기 ↗</a>')
            qhtml.append('</div><!-- topic-quiz:end -->')
            inserts.append((record['at'], ''.join(qhtml)))
    expected_ids = {
        heading.attrs['id'] for section in sections for heading in walk(section)
        if heading.tag == 'h3' and heading.attrs.get('id') and
        not any(has_class(parent, 'quiz') for parent in ancestors(heading, section))
    }
    if set(question_bank) != expected_ids:
        raise RuntimeError(f'Quiz bank mismatch: missing={sorted(expected_ids - set(question_bank))}, extra={sorted(set(question_bank) - expected_ids)}')
    expected = len(expected_ids)
    if len(inserts) != expected:
        raise RuntimeError(f'Generated {len(inserts)} of {expected} required topic quizzes.')
    for at, html in sorted(inserts, reverse=True):
        source = source[:at] + html + source[at:]
    page.write_text(source)
    print(f'Episode {episode}: added {len(inserts)} authored subtopic quizzes.')


def ancestors(node, stop):
    current = node.parent
    while current and current is not stop:
        yield current
        current = current.parent


if __name__ == '__main__':
    for episode in range(1, 12):
        add_episode(episode)
