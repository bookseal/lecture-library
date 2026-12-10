"""Refresh the catalog's visible activity counts from its published episodes."""
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import urlsplit


class Activities(HTMLParser):
    def __init__(self):
        super().__init__()
        self.keys = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if tag == "figure" and "experiment" in classes:
            self.keys.add("figure:" + attrs["data-lab"])
        elif "reader-lab" in classes:
            self.keys.add("#c" + attrs["data-chapter"] + "-interactive")
        elif tag == "a" and "lab-teaser" in classes:
            target = urlsplit(attrs["href"])
            # Some full-screen views are alternate entrances to an inline model.
            self.keys.add("#" + target.fragment if not target.path and target.fragment else attrs["href"])


def main():
    root = Path(__file__).resolve().parents[1]
    catalog = root / "index.html"

    def update(match):
        card = match.group()
        episode = re.search(r'href="(episodes/[0-9]+/)"', card)[1]
        activities = Activities()
        activities.feed((root / episode / "index.html").read_text())
        count_id = "lab-count-" + Path(episode).name
        label = f'<span class="lab-count" id="{count_id}">실습 {len(activities.keys)}개</span>'
        # The card has an explicit accessible name; include the count when tabbing.
        def name(match):
            parts = match[1].split()
            if count_id not in parts:
                parts.append(count_id)
            return 'aria-labelledby="' + " ".join(parts) + '"'

        card = re.sub(r'aria-labelledby="([^"]+)"', name, card, count=1)
        if 'class="lab-count"' in card:
            return re.sub(r'<span class="lab-count"[^>]*>[^<]*</span>', label, card, count=1)
        return card.replace("</p>", " · " + label + "</p>", 1)

    source = catalog.read_text()
    updated = re.sub(r'<a class="book"\s.*?</a>', update, source, flags=re.S)
    if updated != source:
        catalog.write_text(updated)


if __name__ == "__main__":
    main()
