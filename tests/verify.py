"""Validate the static export, sample meshes, distribution archive and documentation."""
from base64 import b64encode
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
from math import isclose, isfinite
from pathlib import Path
from struct import Struct, unpack_from
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile
import json
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "demo"))
from export import embed


class Document(HTMLParser):
    def __init__(self, markup):
        super().__init__()
        self.frames = []
        self.policies = []
        self.feed(markup)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "iframe":
            self.frames.append(attrs)
        if tag == "meta" and attrs.get("http-equiv", "").lower() == "content-security-policy":
            self.policies.append(attrs["content"])


class CaseStudy(unittest.TestCase):
    def test_demo(self):
        page = (ROOT / "demo/index.html").read_bytes()
        self.assertEqual(sha256(page).hexdigest(),
                         "3efc31b1c943b8342b154d318bc93e5f5d8748adb8c0a6fb512da4eac4090422")
        html = page.decode("utf-8")
        fragment = (ROOT / "demo/src/comparison.html").read_text(encoding="utf-8")
        self.assertEqual(embed(html, fragment), html)
        outer = Document(html)
        self.assertEqual(len(outer.frames), 1)
        frame = outer.frames[0]
        self.assertEqual(frame["sandbox"], "allow-scripts")
        self.assertEqual(frame["referrerpolicy"], "no-referrer")
        self.assertIn(fragment.strip(), frame["data-srcdoc"])
        for doc in (outer, Document(frame["data-srcdoc"])):
            self.assertIn("default-src 'none'", doc.policies[0])

    def test_tether_pages(self):
        for filename in ("index.html", "inspect.html"):
            page = (ROOT / "demo/tether" / filename).read_text(encoding="utf-8")
            policy, = Document(page).policies
            self.assertIn("default-src 'none'", policy)
            script, = re.findall(r"<script>(.*?)</script>", page, re.DOTALL)
            digest = b64encode(sha256(script.encode()).digest()).decode()
            self.assertIn(f"script-src 'sha256-{digest}'", policy)
            self.assertNotIn("script-src 'unsafe-inline'", policy)
            ids = re.findall(r' id="([^"]+)"', page)
            self.assertEqual(len(ids), len(set(ids)))
        for name, angle in (("closed", 0), ("parked", 180)):
            data = (ROOT / "models/tether" / f"C-{name}.glb").read_bytes()
            magic, version, size, length, kind = unpack_from("<4sIII4s", data)
            self.assertEqual((magic, version, size, kind), (b"glTF", 2, len(data), b"JSON"))
            study = json.loads(data[20:20 + length])
            self.assertEqual(study["extras"]["poseDegrees"], angle)
            self.assertEqual(study["extras"]["combinedArcFraction"], 2 * 31.5 / 360)
            self.assertEqual(study["extras"]["rootArcDegrees"], 31.5)
            self.assertEqual(len(study["meshes"]), 5)
            self.assertTrue((ROOT / "design/tether" / f"C-{name}.png").is_file())
        for name in ("closeup", "sequence"):
            self.assertTrue((ROOT / "design/tether" / f"{name}.png").is_file())

    def test_models(self):
        # Each edge must occur twice, once in each direction.
        record = Struct("<12fH")
        models = ROOT / "models"
        cases = [("A-round.stl", 64800, 30, 14), ("B-eight-grips.stl", 104544, 33.6, 14.16)]
        with ZipFile(models / "Smoodh-Grip-Samples.zip") as archive:
            self.assertIsNone(archive.testzip())
            for name, total, diameter, height in cases:
                with self.subTest(model=name):
                    data = (models / name).read_bytes()
                    self.assertEqual(data, archive.read(name))
                    self.assertEqual(unpack_from("<I", data, 80)[0], total)
                    self.assertEqual(len(data), 84 + record.size * total)
                    edges = Counter()
                    vertices = set()
                    for face in record.iter_unpack(memoryview(data)[84:]):
                        a, b, c = face[3:6], face[6:9], face[9:12]
                        vertices.update((a, b, c))
                        edges.update(((a, b), (b, c), (c, a)))
                    self.assertTrue(all(n == 1 and edges[b, a] == 1
                                        for (a, b), n in edges.items()))
                    self.assertEqual(len(vertices) - len(edges) // 2 + total, 2)
                    for axis, length in enumerate((diameter, diameter, height)):
                        coords = [v[axis] for v in vertices]
                        self.assertTrue(all(map(isfinite, coords)))
                        self.assertTrue(isclose(max(coords) - min(coords), length, abs_tol=1e-4))

    def test_evidence(self):
        photos = ROOT / "evidence"
        self.assertEqual(len(list((photos / "photos").glob("*.jpg"))), 12)
        for image in photos.rglob("*.jpg"):
            with self.subTest(image=image.name):
                data = image.read_bytes()
                self.assertTrue(data.startswith(b"\xff\xd8"))
                for marker in (b"Exif\x00\x00", b"GPSLatitude", b"xmpmeta"):
                    self.assertNotIn(marker, data)

    def test_document_links(self):
        for doc in ROOT.rglob("*.md"):
            if any(p in doc.parts for p in (".venv", "node_modules", "build")):
                continue
            text = doc.read_text(encoding="utf-8")
            for ref in re.findall(r'\]\(([^)]+)\)|(?:src|href)="([^"]+)"', text):
                target = urlsplit(ref[0] or ref[1])
                if not target.scheme and target.path:
                    dest = doc.parent / unquote(target.path)
                    self.assertTrue(dest.exists(), f"{doc.name} links to missing {dest}")


if __name__ == "__main__":
    unittest.main(verbosity=2)
