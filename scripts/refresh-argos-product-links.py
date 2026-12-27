#!/usr/bin/env python3
"""Discover Argos product destinations from public category cards, without changing prices.

Run with the same day's price-checks file. No external packages or sign-in. The
default is read-only; --write updates just Argos's separate link-evidence batch
after a complete crawl. Stop on a blocked or malformed page, keeping old data.
"""
import argparse
from collections import defaultdict
from datetime import datetime
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import time
from urllib.parse import urljoin
from urllib.request import urlopen
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://www.argos.co.uk"
START = BASE + "/browse/toys/lego/c:30379/"
TARGET = ROOT / "data/verified-product-links.json"


class ListingParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.next = None
        self.titles = defaultdict(set)
        self.data = ""
        self.in_data = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "script" and attrs.get("id") == "__NEXT_DATA__":
            self.in_data = True
        if tag == "a":
            if attrs.get("data-testid") == "pagination-button-next":
                self.next = attrs.get("href")
            if re.fullmatch(r"/product/\d+", attrs.get("href", "")) and attrs.get("title"):
                self.titles[attrs["href"]].add(attrs["title"])

    def handle_endtag(self, tag):
        if tag == "script" and self.in_data:
            self.in_data = False

    def handle_data(self, text):
        if self.in_data:
            self.data += text


def discover(html, checks, checked_date, source):
    parser = ListingParser()
    parser.feed(html)
    page = json.loads(parser.data)["props"]["pageProps"]
    metadata = page["productMetadata"]
    results = defaultdict(list)
    for product in page["productData"]:
        attrs = product["attributes"]
        title = attrs.get("name", "")
        match = re.search(r"(?<!\d)(\d{5,6})\s*$", title)
        if not (match and match[1] in checks and attrs.get("brand") == "LEGO"
                and attrs.get("soldByTrustedSeller") is False
                and attrs.get("hasVariations") is False
                and attrs.get("hasMultiplePrices") is False):
            continue
        set_number = match[1]
        amount, price_date, *_ = checks[set_number]
        if price_date != checked_date or amount not in [attrs.get("price"), attrs.get("wasPrice")]:
            continue
        href = "/product/" + attrs["productId"]
        # The actual product anchor and embedded product data must agree.
        if title not in parser.titles.get(href, set()):
            continue
        results[set_number].append({
            "amount": amount, "url": urljoin(BASE, href), "sourceUrl": source, "title": title,
        })
    return metadata, parser.next, results


def crawl(checks, date):
    url, seen, candidates = START, set(), defaultdict(list)
    expected_total = None
    for number in range(1, 21):
        if url in seen:
            raise ValueError("Repeated page")
        seen.add(url)
        with urlopen(url, timeout=25) as response:
            if response.status != 200 or not response.headers.get("content-type", "").startswith("text/html"):
                raise ValueError("Unexpected response; not retrying")
            if not response.url.startswith(START):
                raise ValueError("Unexpected redirect; not retrying")
            html = response.read().decode("utf-8")
        metadata, next_path, rows = discover(html, checks, date, url)
        total = metadata["totalPages"]
        if expected_total is None:
            expected_total = total
        if not (metadata["currentPage"] == number and total == expected_total and 1 <= total <= 20):
            raise ValueError("Unexpected pagination; leaving existing map unchanged")
        for set_number, entries in rows.items():
            candidates[set_number].extend(entries)
        print(f"Argos page {number}/{total}")
        if number == total and not next_path:
            return {
                "marketId": "UK", "currency": "GBP", "checkedDate": date,
                "links": {key: rows[-1] for key, rows in sorted(candidates.items())
                          if len({row["url"] for row in rows}) == 1},
            }
        next_url = urljoin(BASE, next_path or "")
        if not next_url.startswith(START) or not re.search(r"/opt/page:\d+/$", next_url):
            raise ValueError("Missing or unexpected published next-page link")
        url = next_url
        time.sleep(1)
    raise ValueError("Page cap reached; leaving existing map unchanged")


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--write", action="store_true", help="Update the separate link map after a complete crawl")
    options = args.parse_args()
    today = datetime.now(ZoneInfo("Europe/London")).date().isoformat()
    checks = json.loads((ROOT / "data/price-checks.json").read_text())["Argos"]
    if not any(row[1] == today for row in checks.values()):
        raise ValueError("Run after the day's Argos full-price checks")
    batch = crawl(checks, today)
    print(f"Matched {len(batch['links'])} of {sum(row[1] == today for row in checks.values())} current Argos checks")
    if not batch["links"]:
        raise ValueError("No verified links; keeping previous map")
    if options.write:
        data = json.loads(TARGET.read_text())
        data["Argos"] = batch
        temporary = TARGET.with_suffix(".tmp")
        temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), indent=1) + "\n")
        temporary.replace(TARGET)


if __name__ == "__main__":
    main()
