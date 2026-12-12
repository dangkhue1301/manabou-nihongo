"""Prepare OCR drafts for manual transcription. Results stay outside the web bundle."""
import argparse
import json
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]


def lesson_numbers(values):
    result = set()
    for value in values:
        first, separator, last = value.partition("-")
        start, stop = int(first), int(last if separator else first)
        if not 1 <= start <= stop <= 40:
            raise ValueError(f"Invalid lesson range: {value}")
        result.update(range(start, stop + 1))
    return sorted(result)


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


class PageScanner:
    def __init__(self, threads):
        import cv2
        import numpy
        import pymupdf
        from rapidocr import RapidOCR

        self.cv2 = cv2
        self.numpy = numpy
        self.pymupdf = pymupdf
        cv2.setNumThreads(1)
        self.engine = RapidOCR(params={
            "Rec.lang_type": "japan",
            "EngineConfig.onnxruntime.intra_op_num_threads": threads,
            "EngineConfig.onnxruntime.inter_op_num_threads": 1,
            "Global.max_side_len": 2200,
            "Det.limit_side_len": 1856,
            "Det.limit_type": "max",
        })

    def scan(self, pdf, page):
        with self.pymupdf.open(pdf) as doc:
            pix = doc[page + 2].get_pixmap(
                matrix=self.pymupdf.Matrix(.69, .69), colorspace=self.pymupdf.csRGB, alpha=False,
            )
        rgb = self.numpy.frombuffer(pix.samples, dtype=self.numpy.uint8).reshape(pix.height, pix.width, 3)
        scan = self.engine(
            self.cv2.cvtColor(rgb, self.cv2.COLOR_RGB2BGR),
            use_cls=False, text_score=.45, box_thresh=.48,
        )
        lines = []
        if scan.boxes is not None:
            for text, score, box in zip(scan.txts, scan.scores, scan.boxes, strict=True):
                left, top = box.min(axis=0)
                right, bottom = box.max(axis=0)
                lines.append({
                    "jp": text,
                    "score": round(float(score), 3),
                    "x": round(float(left) / pix.width, 4),
                    "y": round(float(top) / pix.height, 4),
                    "w": round(float(right - left) / pix.width, 4),
                    "h": round(float(bottom - top) / pix.height, 4),
                })
        if not lines:
            raise RuntimeError(f"No text detected on page {page} of {pdf.name}")
        return sorted(lines, key=lambda item: (item["y"], item["x"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lesson", action="append", help="Lesson number or range. Repeat to select more.")
    parser.add_argument("--output", type=Path, default=ROOT / "curriculum-drafts")
    parser.add_argument("--cache", type=Path, default=Path(tempfile.gettempdir()) / "manabou-curriculum")
    parser.add_argument("--threads", type=int, default=4)
    args = parser.parse_args()
    numbers = lesson_numbers(args.lesson or ["5-40"])
    args.output.mkdir(parents=True, exist_ok=True)
    args.cache.mkdir(parents=True, exist_ok=True)
    scanner = None
    manifest = []

    for lesson in numbers:
        volume = 3 if lesson <= 20 else 4
        pdf, = sorted((ROOT / f"Manabou! Nihongo Vol. {volume}").glob("*.pdf"))
        start = 12 + ((lesson - 1) % 20) * 8
        lesson_id = f"v{volume}-l{lesson:02}"
        pages = []
        for offset, page in enumerate(range(start, start + 8)):
            cache_file = args.cache / f"l{lesson:02}-p{page:03}.json"
            if cache_file.is_file():
                cached = json.loads(cache_file.read_text(encoding="utf-8"))
                if (cached["volume"], cached["lesson"], cached["page"]) != (volume, lesson, page):
                    raise ValueError(f"Cache contains the wrong page: {cache_file}")
                lines = cached["lines"]
            else:
                scanner = scanner or PageScanner(args.threads)
                lines = scanner.scan(pdf, page)
                write_json(cache_file, {"volume": volume, "lesson": lesson, "page": page, "lines": lines})
            if not lines:
                raise ValueError(f"Page {page} for {lesson_id} has no OCR results")
            sections = ["reading", "reading", "grammar", "grammar", "review", "review", "speaking", "writing"]
            pages.append({
                "bookPage": page,
                "pdfPage": page + 3,
                "sectionHint": "speaking/writing" if volume == 4 and offset == 7 else sections[offset],
                "lines": lines,
            })
        filename = f"{lesson_id}.json"
        write_json(args.output / filename, {
            "lessonId": lesson_id,
            "sourcePdf": pdf.relative_to(ROOT).as_posix(),
            "status": "needs_review",
            "pages": pages,
        })
        manifest.append({
            "lessonId": lesson_id, "file": filename, "bookPageStart": start,
            "bookPageEnd": start + 7, "pageCount": len(pages),
        })
        print(f"{lesson_id}: {len(pages)} OCR pages")

    write_json(args.output / "manifest.json", {
        "status": "needs_review",
        "lessonCount": len(manifest),
        "pageCount": sum(lesson["pageCount"] for lesson in manifest),
        "lessons": manifest,
    })


if __name__ == "__main__":
    main()
