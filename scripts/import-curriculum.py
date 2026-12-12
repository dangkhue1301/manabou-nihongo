"""Convert Japanese OCR into the six interactive lesson sections.

Works offline after preparing the OCR and a local CTranslate2 model.
Use --prepare to inspect structure before generating and translating lesson modules.
"""
import argparse
from dataclasses import dataclass
import json
from pathlib import Path
import re
import sqlite3
import unicodedata

from fugashi import Tagger


WEB = Path(__file__).resolve().parents[1]
ROOT = WEB.parent
KANJI = re.compile(r"[㐀-䶿一-鿿々]")
JAPANESE = re.compile(r"[ぁ-ヿ㐀-䶿一-鿿々]")
KANA = str.maketrans({chr(i): chr(i - 96) for i in range(0x30A1, 0x30F7)})
ITEM = re.compile(r"^\s*[（(]([1-9]\d?|[a-e])[）)]\s*")
SLOTS = re.compile(r"[（(]([a-e])[）)]")
CHOICE = re.compile(r"^\s*([①②③❶❷❸])\s*")
JP_SPACE = re.compile(r"(?<=[ぁ-ヿ㐀-鿿々])[ \u3000]+(?=[ぁ-ヿ㐀-鿿々])")
TERMINATOR = re.compile(r'[。！？!?][」』）】”]*$')
SOURCE_TERM = re.compile(r"[（(][^)）]*[)）]")
TEXT_FIXES = {
    "しましよう": "しましょう",
    "でしよう": "でしょう",
    "でしょぅ": "でしょう",
    "しよっぱい": "しょっぱい",
    "ということてす": "ということです",
    "1つ選びなさい": "一つ選びなさい",
    "ＴＯＫＹＯ": "TOKYO",
    "TOKY0": "TOKYO",
    "T0KY0": "TOKYO",
    "レべル": "レベル",
    "少しずっ": "少しずつ",
}
READING_FIXES = {"日本": "にほん", "日本語": "にほんご", "私": "わたし", "今日": "きょう", "明日": "あした"}
TAGGER = Tagger()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def clean(text):
    text = JP_SPACE.sub("", text.strip())
    for wrong, right in TEXT_FIXES.items():
        text = text.replace(wrong, right)
    return text.replace("[", "［").replace("]", "］")


def kana(text):
    return "".join(
        (READING_FIXES.get(node.surface) or getattr(node.feature, "kana", None) or node.surface).translate(KANA)
        for node in TAGGER(text)
    ).replace("*", "")


def ruby(text):
    # Keep surrounding punctuation and original Japanese spelling.
    parts, offset = [], 0
    for node in TAGGER(text):
        word = node.surface
        i = text.find(word, offset)
        parts.append(text[offset:i])
        reading = READING_FIXES.get(word) or getattr(node.feature, "kana", None)
        if reading and reading != "*" and KANJI.search(word):
            reading = reading.translate(KANA)
            ending = re.search(r"[ぁ-ゖ]+$", word)
            if ending and reading.endswith(ending[0]) and reading != ending[0]:
                ending = ending[0]
                parts.append(f"[{word[:-len(ending)]}|{reading[:-len(ending)]}]{ending}")
            else:
                parts.append(f"[{word}|{reading}]")
        else:
            parts.append(word)
        offset = i + len(word)
    return "".join(parts) + text[offset:]


def vietnamese(text):
    return {"translate": text} if JAPANESE.search(text) else text


def line(text):
    return {"jp": ruby(text), "vi": vietnamese(text)}


@dataclass(frozen=True)
class Row:
    cells: tuple

    @property
    def y(self):
        return min(a["y"] for a in self.cells)

    @property
    def x(self):
        return self.cells[0]["x"]

    @property
    def end(self):
        return max(a["x"] + a["w"] for a in self.cells)

    def text(self, blanks=False):
        parts = []
        last_end = None
        for a in self.cells:
            term = clean(a["jp"])
            if last_end is not None and a["x"] - last_end > .060:
                if blanks:
                    parts.append("＿＿")
                elif a["x"] - last_end > .11 and len(parts) > 0:
                    parts.append("　")
            parts.append(term)
            last_end = a["x"] + a["w"]
        return "".join(parts)


def page_rows(page):
    raw = [a for a in page["lines"] if .046 <= a["y"] < .93 and a["score"] >= .47]
    # Furigana sit higher and are smaller than the word below them.
    body = []
    for a in raw:
        if a["h"] < .0115:
            continue
        if a["h"] <= .016 and re.fullmatch(r"[ぁ-ゖー・、。=,＜<>\s]+", a["jp"]):
            below = any(
                a["y"] + .004 < b["y"] < a["y"] + .020 and b["h"] > a["h"] * 1.08
                and a["x"] < b["x"] + b["w"] and a["x"] + a["w"] > b["x"]
                and KANJI.search(b["jp"]) for b in raw
            )
            if below:
                continue
        body.append(a)

    groups = []
    for a in sorted(body, key=lambda c: c["y"] + c["h"] / 2):
        center = a["y"] + a["h"] / 2
        if groups and center - groups[-1][0] < .0093:
            groups[-1][1].append(a)
        else:
            groups.append((center, [a]))
    return [Row(tuple(sorted(group, key=lambda a: a["x"]))) for _, group in groups]


def marker_index(rows, prefix, earliest=0):
    return next(
        (i for i, r in enumerate(rows) if r.y >= earliest and r.x < .20
         and clean(r.cells[0]["jp"]).replace(" ", "").startswith(prefix)),
        len(rows),
    )


def vocab_boundary(rows, offset):
    if offset == 1:
        i = marker_index(rows, "新出", .68)
        return i + 1 if i < len(rows) else next((i for i, r in enumerate(rows) if r.y > .80), len(rows))
    # The vocabulary footer forms short type in one or more lines across the page.
    # The previous section normally ends with a larger vertical gap.
    last = len(rows)
    for i in range(len(rows) - 1, -1, -1):
        r = rows[i]
        if r.y < .76 or r.x > .55:
            break
        cells = [clean(a["jp"]) for a in r.cells if JAPANESE.search(a["jp"])]
        if not cells or any(len(x) > 25 or TERMINATOR.search(x) for x in cells):
            break
        previous_gap = r.y - rows[i - 1].y if i else 1
        last = i
        if previous_gap > .044:
            break
    if last == len(rows) and offset in (3, 5, 7):
        for i in range(len(rows) - 1, -1, -1):
            if rows[i].y > .855 and len(rows[i].cells) >= 2:
                return i
    return last


def passages(rows, indented=False, blanks=False):
    result, current, prev = [], "", None
    for row in rows:
        text = row.text(blanks)
        if not text or not JAPANESE.search(text):
            continue
        starts = bool(
            prev and (row.y < prev.y or row.y - prev.y > .047 or
                      (indented and row.x - prev.x > .019 and TERMINATOR.search(current)) or
                      "name：" in prev.text().lower() or
                      re.match(r"^(?:Re[:：]|質問[:：]|[QAＱＡ][：:])", text))
        )
        if starts and current:
            result.append(current)
            current = ""
        current += text
        prev = row
    if current:
        result.append(current)
    return result


def paragraph(text):
    # Keep punctuation and closing quotes attached to the sentence.
    sentences = []
    cursor = 0
    for mark in re.finditer(r'[。！？!?]+[」』）】”]*(?![」』）】”])', text):
        piece = text[cursor:mark.end()]
        if piece:
            sentences.append(line(piece))
        cursor = mark.end()
    if cursor < len(text):
        sentences.append(line(text[cursor:]))
    return {"jp": "".join(s["jp"] for s in sentences), "vi": "", "sentences": sentences}


def question_units(rows):
    units = []
    for row in rows:
        if row.x >= .30 and (not units or row.y - units[-1][1] > .038):
            continue     # reference artwork below the question prompts
        text = re.sub(r"^(?:[①-⑩❶-❿]|[1-9](?=[「『ぁ-ヿ㐀-鿿]))\s*", "", row.text())
        if not JAPANESE.search(text):
            continue
        if units and row.y - units[-1][1] < .042 and not TERMINATOR.search(units[-1][0]):
            before, _ = units.pop()
            units.append((before + text, row.y))
        elif row.x < .30 or not units:
            units.append((text, row.y))
    return [text for text, _ in units]


def choice_units(rows):
    choices = []
    for row in rows:
        text = row.text()
        label = CHOICE.match(text) or re.match(r"^([1-3])(?=[「『ぁ-ヿ㐀-鿿])", text)
        if label:
            choices.append((label[0].strip(), text[label.end():]))
        elif choices:
            num, before = choices[-1]
            choices[-1] = (num, before + text)
    return choices


def vocabulary(page_sets, lesson_id, known):
    entries = []
    seen = set()
    for section, rows, number in page_sets:
        for row in rows:
            for cell in row.cells:
                raw = clean(cell["jp"])
                if not JAPANESE.search(raw) or raw in seen or raw in ("新出語彙", "語彙"):
                    continue
                if len(raw) > 28 or TERMINATOR.search(raw):
                    continue
                seen.add(raw)
                base = SOURCE_TERM.sub("", raw).strip("〜～・…")
                nodes = list(TAGGER(base))
                pos = nodes[-1].feature.pos1 if nodes else ""
                kind = {
                    "名詞": "Danh từ", "副詞": "Phó từ", "形容詞": "Tính từ -i",
                    "形状詞": "Tính từ -na", "接尾辞": "Hậu tố", "接続詞": "Liên từ",
                }.get(pos, "Cụm từ")
                if pos == "動詞":
                    kind = "Động từ (nhóm 2)" if "一段" in (nodes[-1].feature.cType or "") else "Động từ (nhóm 1)"
                if "する" in raw and ("（" in raw or "(" in raw):
                    kind = "Danh từ / V-suru"
                reviewed = known.get(unicodedata.normalize("NFKC", raw))
                entries.append({
                    "id": f"{lesson_id}-v{len(entries)+1:03}",
                    "word": ruby(raw),
                    "reading": reviewed[0] if reviewed else kana(raw),
                    "meaningVi": reviewed[1] if reviewed else vietnamese(base or raw),
                    "pos": reviewed[2] if reviewed else kind,
                    "page": number, "section": section,
                })
    return entries


def grammar_title(row, tags, missing_titles):
    left = clean(row.cells[0]["jp"])
    first = unicodedata.normalize("NFKC", left)
    if len(row.cells) == 1 and .13 <= row.x <= .205 and first in missing_titles:
        return missing_titles[first]
    if row.x >= .13 and row.x <= .205 and len(row.cells) >= 2 and re.fullmatch(r"[1-6１-６①-⑥]", left):
        return clean("".join(a["jp"] for a in row.cells[1:])).strip("〜～~ ")
    raw = row.text()
    right = raw.strip("〜～~ ")
    compare = re.sub(r"[〜～~（）()…\s]", "", right)
    anchors = [
        re.sub(r"[〜～~（）()…\s]", "", part)
        for tag in tags for part in re.split(r"[／/]", tag)
    ]
    near_catalog = any(len(part) >= 2 and (part in compare or compare in part) for part in anchors)
    if .218 <= row.x < .32 and 1 < len(right) <= 32 and not TERMINATOR.search(right) and (
        raw.startswith(("〜", "～", "~")) or near_catalog
    ):
        if JAPANESE.search(right) and not right.startswith(("に言葉", "に入る", "のところ", "例", "練習")):
            return right
    return None


def is_exercise(row):
    return row.x < .21 and re.match(r"^[練綀][習翌習]", row.cells[0]["jp"].replace(" ", ""))


def item_rows(rows):
    units = []
    for row in rows:
        text = row.text(blanks=True)
        if ITEM.match(text) or CHOICE.match(text):
            units.append([text, row.end])
        elif units and not re.match(r"^(?:例[:：]|[練綀][習翌習])", text):
            units[-1][0] += text
            units[-1][1] = row.end
        elif JAPANESE.search(text):
            units.append([text, row.end])
    return units


def practice_group(group_id, title, instruction, rows, force_blank=False):
    units = item_rows(rows)
    fill = force_blank or bool(re.search(r"言葉を入|に入る|文を完成|にことばを入", instruction))
    items = []
    for original, right in units:
        match = ITEM.match(original)
        circled = CHOICE.match(original)
        number = match[1] if match else str(len(items)+1)
        text = original[(match or circled).end():] if match or circled else original
        text = text.strip(" 　")
        if not JAPANESE.search(text):
            continue
        if fill and "＿＿" not in text and right < .79 and not TERMINATOR.search(text):
            text += "＿＿"
        spec = {
            "id": f"{group_id}-{len(items)+1}", "numberLabel": f"（{number}）",
            "promptJp": ruby(text), "promptVi": vietnamese(text),
            "sampleAnswerJp": "", "sampleAnswerVi": "",
        }
        if fill and "＿＿" in text:
            spec["promptJp"] = ""
            spec["blanks"] = {"segments": [ruby(x) for x in text.split("＿＿")]}
        items.append(spec)
    return {
        "id": group_id, "titleJp": title, "instructionJp": ruby(instruction),
        "instructionVi": vietnamese(instruction), "mode": "open", "items": items,
    }


def exercise_groups(rows, prefix):
    positions = [i for i, row in enumerate(rows) if is_exercise(row)]
    if not positions and rows:
        group = practice_group(prefix + "-1", "練習", "テキストの問いに答えましょう。", rows)
        return [group] if group["items"] else []
    results = []
    for n, i in enumerate(positions):
        row = rows[i]
        pre = clean(row.cells[0]["jp"]).replace(" ", "")
        title = "練習" + (str(n+1) if len(positions) > 1 else "")
        instruction = clean(pre[2:] if len(pre) > 2 and not pre[2:].isdigit() else "")
        other_cells = [a for a in row.cells[1:] if JAPANESE.search(a["jp"])]
        instruction += "".join(clean(a["jp"]) for a in other_cells)
        end = positions[n+1] if n+1 < len(positions) else len(rows)
        start = i + 1
        while start < end and rows[start].y - rows[start-1].y < .034 and rows[start].x >= .25 and not ITEM.match(rows[start].text()):
            instruction += rows[start].text()
            start += 1
        example = []
        if start < end and re.match(r"^[（(]?例", rows[start].text()):
            while start < end and not ITEM.match(rows[start].text()):
                example.append(rows[start])
                start += 1
        group = practice_group(f"{prefix}-{n+1}", title, instruction or "テキストの問いに答えましょう。", rows[start:end])
        if example:
            group["example"] = line("".join(passages(example)))
        if not group["items"] and instruction:
            group["items"] = [{
                "id": f"{group['id']}-1", "numberLabel": "（1）", "promptJp": ruby(instruction),
                "promptVi": vietnamese(instruction), "sampleAnswerJp": "", "sampleAnswerVi": "",
            }]
        if group["items"]:
            results.append(group)
    return results


def grammar_points(rows, lesson_id, tags, missing_titles, glosses):
    positions = []
    for i, row in enumerate(rows):
        title = grammar_title(row, [*tags, *glosses], missing_titles)
        if not title:
            continue
        # Ignore short fragments in drills that cannot start a numbered model.
        if not any(re.match(r"^例", r.cells[0]["jp"]) and r.x < .21 for r in rows[i+1:i+4]):
            continue
        positions.append((i, title))
    if not positions:
        positions = [(-1, tags[0] if tags else "文型と表現")]
    results = []
    for n, (start, title) in enumerate(positions):
        end = positions[n+1][0] if n+1 < len(positions) else len(rows)
        body = rows[start+1:end]
        practice_at = next((i for i, row in enumerate(body) if is_exercise(row)), len(body))
        examples = body[:practice_at]
        groups = exercise_groups(body[practice_at:], f"{lesson_id}-g{n+1}-p")
        if practice_at == len(body):
            apparent = next((i for i, row in enumerate(body) if ITEM.match(row.text())), len(body))
            if apparent != len(body):
                examples = body[:apparent]
                groups = exercise_groups(body[apparent:], f"{lesson_id}-g{n+1}-p")
        starts = [i for i, row in enumerate(examples) if re.match(r"^例", row.cells[0]["jp"]) and row.x < .215]
        if not starts:
            starts = [-1]
        if starts[0] > 0:
            starts[0] = 0
        patterns = []
        for p, i in enumerate(starts):
            bound = starts[p+1] if p+1 < len(starts) else len(examples)
            heading = examples[i] if i >= 0 else None
            formula = title
            if heading:
                formula = clean("".join(a["jp"] for a in heading.cells[1:])) or heading.text()
                formula = formula.removeprefix("例").strip()
            ex = [line(text) for text in passages(examples[i+1:bound], indented=True)]
            desc = re.findall(r"[（(]([^（）()]*)[）)]", formula)
            nuance = next((x for x in reversed(desc) if len(x) > 4 and JAPANESE.search(x)), "")
            patterns.append({
                "label": f"例{p+1}", "formula": ruby(formula), "nuanceJp": ruby(nuance),
                "nuanceVi": vietnamese(nuance), "examples": ex,
            })
        pattern = title if title.startswith("〜") else "〜" + title
        results.append({
            "id": f"{lesson_id}-g{n+1}", "number": n+1, "pattern": ruby(pattern),
            "patternVi": next((vi for jp, vi in glosses.items() if jp in title), vietnamese(title)),
            "explanationVi": patterns[0]["nuanceVi"], "subPatterns": patterns, "practices": groups,
        })
    return results


def review_section(rows, exercise, lesson_id, theme):
    first = marker_index(rows, "復習", .09)
    uses = marker_index(rows, "【使い", .24)
    other = marker_index(rows, "【そのほか", .22)
    advice = marker_index(rows, "上手な", .37)
    if advice == len(rows):
        advice = next((i for i, r in enumerate(rows) if r.y >= .55), len(rows))
    heading = rows[first].text().removeprefix("復習").strip() if first < len(rows) else ""
    core_rows = rows[first+1:min(uses, other, advice)]
    formulas = [row.text() for row in core_rows[:2]]
    practice = exercise_groups(exercise, f"{lesson_id}-r-p")
    return {
        "reviewTopicJp": ruby(heading or "復習と関連表現"),
        "reviewTopicVi": vietnamese(heading or "復習と関連表現"),
        "corePattern": ruby(formulas[0] if formulas else ""),
        "formulas": [ruby(f) for f in formulas[1:]],
        "examples": [line(text) for text in passages(core_rows[2:], indented=True)],
        "otherExpressions": [line(row.text()) for row in rows[other+1:min(uses, advice)]],
        "usageTitleJp": "使い方", "usageTitleVi": "Cách dùng",
        "usageCases": [{
            "labelJp": "本文の用例", "labelVi": "Ví dụ trong sách", "tone": "good",
            "lines": [{"speaker": "", **line(text)} for text in passages(rows[uses+1:advice], True)],
        }] if uses < advice else [],
        "adviceTitleJp": ruby(rows[advice].text()) if advice < len(rows) else theme,
        "adviceTitleVi": vietnamese(rows[advice].text()) if advice < len(rows) else vietnamese(theme),
        "adviceRuleJp": "", "adviceRuleVi": "",
        "flowSteps": [],
        "extraNote": {
            "titleJp": "表現と例", "titleVi": "Cách diễn đạt và ví dụ",
            "items": [line(r.text()) for r in rows[advice+1:]],
        },
        "practices": practice,
    }


def dialogue(rows):
    speech = []
    for row in rows:
        text = row.text().replace("　", "")
        split = re.match(r"^([^：:]{1,12})[：:](.*)$", text)
        if split and len(split[1]) < 12 and JAPANESE.search(split[1]):
            speech.append([split[1], split[2]])
        elif speech:
            speech[-1][1] += text
        elif JAPANESE.search(text):
            speech.append(["", text])
    return [{"speaker": ruby(name), **line(SLOTS.sub("", text))} for name, text in speech if JAPANESE.search(text)]


def speaking_section(rows, following, lesson_id):
    cut = marker_index(rows, "課題", .24)
    if cut == len(rows):
        cut = next((i for i, r in enumerate(rows) if r.y > .39 and "入れ替" in r.text()), len(rows))
    second = next((i for i, r in enumerate(rows) if cut < i and (
        r.text().strip() in ("II", "Ⅱ", "ＩＩ", "ll", "11") and r.x <= .18)), len(rows))
    put = cut + 1
    instruction = clean(rows[cut].text().removeprefix("課題")) if cut < len(rows) else ""
    task_items = item_rows(rows[put:second])
    tasks = []
    for raw, _ in task_items:
        match = ITEM.match(raw)
        text = raw[match.end():] if match else raw
        if not JAPANESE.search(text):
            continue
        slots = {}
        matches = list(SLOTS.finditer(text))
        for j, slot in enumerate(matches):
            excerpt = text[slot.end():matches[j+1].start() if j+1 < len(matches) else len(text)].strip("　 —－-")
            if excerpt:
                slots[slot[1]] = line(excerpt)
        tasks.append({
            "id": f"{lesson_id}-s-t{len(tasks)+1}", "label": f"課題 ({len(tasks)+1})",
            "titleJp": ruby(text) if not slots else "入れ替え練習",
            "titleVi": vietnamese(text) if not slots else "Luyện thay thế",
            "replacements": slots,
        })
    body = rows[:min(cut, second)]
    body = [r for r in body if r.y > .10 and r.text().strip() not in ("I", "Ⅰ", "Ｉ", "1")]
    result = {
        "situationVi": "",
        "instructionJp": ruby(instruction.replace("　", "＿＿") or "会話を読んで練習しましょう。"),
        "instructionVi": vietnamese(instruction or "会話を読んで練習しましょう。"),
        "originalSlots": {}, "dialogue": dialogue(body), "tasks": tasks,
    }
    if following is not None:
        presentation = marker_index(following, "課題", .046)
        if presentation == len(following):
            presentation = next((i for i, r in enumerate(following) if "発表しましょ" in r.text()), len(following))
        extra_lines = dialogue((rows[second+1:] if second < len(rows) else []) + following[:presentation])
        if extra_lines:
            result["additionalDialogues"] = [{"id": "dialogue-ii", "titleJp": "会話 II", "lines": extra_lines}]
        if presentation < len(following):
            task_text = following[presentation].text().removeprefix("課題").lstrip("　")
            work = practice_group(f"{lesson_id}-s-presentation", "課題",
                                  task_text or "出来事を発表しましょう。", following[presentation+1:], True)
        else:
            work = practice_group(f"{lesson_id}-s-presentation", "課題", "会話IIの出来事を発表しましょう。", [])
        if work["items"]:
            result["presentation"] = work
    return result


def writing_section(rows):
    sample_at = next((i for i, row in enumerate(rows) if re.match(r"^[（(]?例(?:[：:]|[）)]|$)", row.text())), len(rows))
    sample = "".join(passages(rows[sample_at:])).removeprefix("例").lstrip("：:")
    prompt = "".join(passages(rows[:sample_at], True))
    format_name = "email" if ("件名" in prompt or "メールを書" in prompt and "宛先" in prompt) else "free"
    outline = []
    for row in rows[:sample_at]:
        label = re.match(r"^([①-⑧])(.+)", row.text())
        if label and row.y < .7 and all(item["num"] != label[1] for item in outline):
            outline.append({
                "num": label[1], "questionJp": ruby(label[2]), "questionVi": vietnamese(label[2])
            })
    return {
        "promptJp": ruby(prompt), "promptVi": vietnamese(prompt), "format": format_name,
        "outlineQuestions": outline, "sampleJp": ruby(sample), "sampleVi": vietnamese(sample),
        "checklist": [{"id": "draft", "labelJp": "[課題|かだい]の[本文|ほんぶん]を[書|か]いた",
                       "label": "Đã viết phần nội dung", "keywords": [], "requireBody": True}],
    }


def extract_lesson(draft, catalog, known, corrections, figures):
    lesson_id = draft["lessonId"]
    intermediate = []
    for offset, page in enumerate(draft["pages"]):
        regions = [box for _, page_offset, box, _, _ in figures if offset == page_offset]
        def inside_figure(a):
            x, y = a["x"] + a["w"]/2, a["y"] + a["h"]/2
            return any(l+.008 < x < r-.008 and t+.005 < y < b-.005 for l,t,r,b in regions)
        intermediate.append(page_rows({**page, "lines": [a for a in page["lines"] if not inside_figure(a)]}))
    cutoffs = {i: vocab_boundary(intermediate[i], i) for i in (1, 3, 5, 7)}
    footer_start = {int(i): value for i, value in corrections.get("vocabY", {}).items()}
    for i, y in footer_start.items():
        cutoffs[i] = next((k for k, r in enumerate(intermediate[i]) if r.y >= y), len(intermediate[i]))

    first, second, gram_a, gram_b, review, review_work, speaking, applied = intermediate
    second_text = second[:cutoffs[1]]
    if cutoffs[1] and second_text[-1].text().startswith("新出"):
        second_text = second_text[:-1]
    q = marker_index(second_text, "質問", .05)
    summary = marker_index(second_text, "まとめ", .45)
    goal = marker_index(first, "目標", .20)
    first_text = [row for row in first if row.y >= max(.274, (first[goal].y if goal < len(first) else .24) + .023)]
    first_text = [r for r in first_text if not r.text().endswith("ようにしましょう。") and r.text() != "ましょう。"]
    if corrections.get("readingStartY"):
        first_text = [r for r in first_text if r.y >= corrections["readingStartY"]]
    para_rows = passages(first_text, True) + passages(second_text[:q], True)
    questions = corrections.get("questions") or question_units(second_text[q+1:summary])
    fixes = corrections.get("readingCorrections", {})
    for src, replacement in fixes.items():
        para_rows = [text.replace(src, replacement) for text in para_rows]
    if corrections.get("readingParagraphs"):
        para_rows = corrections["readingParagraphs"]
    answers = corrections.get("readingAnswers", [])
    reader_questions = []
    for i, text in enumerate(questions):
        answer = answers[i] if i < len(answers) else ""
        reader_questions.append({
            "id": f"{lesson_id}-q{i+1}", "number": i+1, **line(text),
            "sampleAnswerJp": ruby(answer), "sampleAnswerVi": vietnamese(answer),
        })
    result_reading = {
        "format": "article",
        "paragraphs": [paragraph(text) for text in para_rows],
        "questions": reader_questions,
    }
    if corrections.get("tables"):
        result_reading["tables"] = [
            {"title": line(title), "rows": [[line(cell) for cell in row] for row in rows]}
            for title, rows in corrections["tables"]
        ]
    if summary < len(second_text):
        choices = corrections.get("choices") or [text for _, text in choice_units(second_text[summary+1:])]
        if choices:
            mcq = {
                "id": f"{lesson_id}-summary", "instruction": line("本文の内容と合っているものを一つ選びなさい。"),
                "choices": [{"id": str(i+1), "label": "①②③④"[i], **line(text)} for i, text in enumerate(choices[:4])],
            }
            if corrections.get("correctChoice"):
                mcq["correctChoiceId"] = str(corrections["correctChoice"])
                if corrections.get("explanation"):
                    mcq["explanation"] = line(corrections["explanation"])
            result_reading["summaryMcq"] = mcq
    writer = next((i for i, r in enumerate(applied) if "応用練習" in r.text() and (
        "書" in r.text() or r.y > .20)), 0)
    gram_rows = [r for r in gram_a if r.y > .10] + gram_b[:cutoffs[3]]
    review_rows = [r for r in review[:cutoffs.get(4, len(review))] if r.y > .078]
    review_exercises = [r for r in review_work[:cutoffs[5]] if r.y > .086]
    pages = draft["pages"]
    output = {
        "id": lesson_id, "contentReview": "machine",
        "reading": result_reading,
        "vocabulary": vocabulary([
            (section, intermediate[i][cutoffs[i]:], pages[i]["bookPage"])
            for i, section in ((1, "reading"), (3, "grammar"), (5, "review"), (7, "applied"))
        ], lesson_id, known),
        "grammarPoints": grammar_points(
            gram_rows, lesson_id, catalog["tags"], corrections.get("grammarTitles", {}), catalog["grammar"]
        ),
        "review": review_section(review_rows, review_exercises, lesson_id, catalog["theme"]),
        "speaking": speaking_section(speaking, applied[:writer] if lesson_id.startswith("v4") else None, lesson_id),
        "writing": writing_section(applied[writer+1:cutoffs[7]]),
    }
    sample = corrections.get("writingSample")
    writing = output["writing"]
    if prompt := corrections.get("writingPrompt"):
        writing.update(promptJp=ruby(prompt), promptVi=vietnamese(prompt))
    if fields := corrections.get("writingOutline"):
        writing["outlineQuestions"] = [
            {"num": str(i+1), "questionJp": ruby(name), "questionVi": vietnamese(name)}
            for i, name in enumerate(fields)
        ]
    if sample:
        if writing["sampleJp"] and writing["outlineQuestions"]:
            writing["outlineExampleSentence"] = {"jp": writing["sampleJp"], "vi": writing["sampleVi"]}
        writing.update(sampleJp=ruby(sample), sampleVi=vietnamese(sample))
    return output


def catalog_metadata():
    text = (WEB / "src/data/catalog.ts").read_text(encoding="utf-8")
    results = {}
    for match in re.finditer(r"id: '(v[34]-l\d+)'.*?commTheme: '([^']*)'.*?grammarTags: \[(.*?)\]", text, re.S):
        lesson, theme, literals = match.groups()
        plain = re.sub(r"\[([^|]+)\|[^\]]+\]", r"\1", theme)
        results[lesson] = {"theme": plain, "tags": re.findall(r"'([^']+)'", literals)}
    return results


def translation_terms(data):
    if isinstance(data, list):
        for item in data:
            yield from translation_terms(item)
    elif isinstance(data, dict):
        if "translate" in data and len(data) == 1:
            yield data["translate"]
        else:
            for item in data.values():
                yield from translation_terms(item)


def finalize(data, result):
    if isinstance(data, list):
        return [finalize(x, result) for x in data]
    if isinstance(data, dict):
        if "translate" in data and len(data) == 1:
            return result.get(data["translate"], "")
        built = {k: finalize(v, result) for k, v in data.items()}
        if "sentences" in built:
            built["vi"] = " ".join(s["vi"] for s in built["sentences"] if s["vi"])
        return built
    return data


def translate(model, phrases, db_file):
    from ctranslate2 import Translator
    from sentencepiece import SentencePieceProcessor

    db_file.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(db_file) as db:
        db.execute("CREATE TABLE IF NOT EXISTS vi (jp TEXT PRIMARY KEY, vi TEXT NOT NULL)")
        cached = dict(db.execute("SELECT jp, vi FROM vi"))
        missing = sorted(set(phrases) - cached.keys(), key=lambda s: (len(s), s))
        if not missing:
            return cached
        translator = Translator(str(model), device="cpu", compute_type="int8", inter_threads=2, intra_threads=4)
        shared_spm = model / "sentencepiece.bpe.model"
        multilingual = shared_spm.is_file()
        source = SentencePieceProcessor(model_file=str(shared_spm if multilingual else model / "source.spm"))
        target = source if multilingual else SentencePieceProcessor(model_file=str(model / "target.spm"))
        print(f"Translating {len(missing)} new Japanese text units on this machine", flush=True)
        for start in range(0, len(missing), 160):
            raw = missing[start:start+160]
            language = ["jpn_Jpan"] if multilingual else []
            tokens = [language + source.encode(s.replace("＿＿", "…"), out_type=str) + ["</s>"] for s in raw]
            batches = translator.translate_batch(
                tokens, beam_size=1, max_batch_size=800, batch_type="tokens",
                max_input_length=256, max_decoding_length=310, repetition_penalty=1.08,
                target_prefix=[["vie_Latn"]] * len(tokens) if multilingual else None,
            )
            chunk = []
            for jp, batch in zip(raw, batches, strict=True):
                hypothesis = batch.hypotheses[0]
                vi = target.decode(hypothesis[1:] if multilingual else hypothesis).strip()
                chunk.append((jp, vi))
            db.executemany("INSERT OR REPLACE INTO vi VALUES (?, ?)", chunk)
            db.commit()
            cached.update(chunk)
            print(f"{min(start+len(raw), len(missing))}/{len(missing)} translated", flush=True)
        return cached


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stage", type=Path, required=True)
    parser.add_argument("--model", type=Path)
    parser.add_argument("--prepare", action="store_true")
    parser.add_argument("--only", nargs="+")
    return parser.parse_args()


def add_figures(lesson, source, figures):
    if not figures:
        return
    import pymupdf
    from PIL import Image

    asset_directory = WEB / "public/images/lessons"
    with pymupdf.open(ROOT / source["sourcePdf"]) as book:
        for i, (section, offset, rectangle, jp, vi) in enumerate(figures, 1):
            page_number = source["pages"][offset]["pdfPage"]
            page = book[page_number-1]
            width, height = page.rect.width, page.rect.height
            left, top, right, bottom = rectangle
            crop = pymupdf.Rect(left*width, top*height, right*width, bottom*height)
            pixmap = page.get_pixmap(clip=crop, colorspace=pymupdf.csRGB, alpha=False)
            image = Image.frombytes("RGB", (pixmap.width, pixmap.height), pixmap.samples)
            image.thumbnail((860, 860), Image.Resampling.LANCZOS)
            filename = f'l{lesson["id"][-2:]}-{section}-textbook-{i}.webp'
            image.save(asset_directory / filename, "WEBP", quality=85)
            figure = {
                "src": f"./images/lessons/{filename}", "page": source["pages"][offset]["bookPage"],
                "altJp": jp, "captionJp": ruby(jp), "captionVi": vi,
            }
            content = lesson[section]
            if "illustration" not in content:
                content["illustration"] = figure
            elif section == "reading":
                content.setdefault("additionalIllustrations", []).append(figure)


def main():
    args = parse_args()
    corrections_path = WEB / "scripts/curriculum-corrections.json"
    figures_path = WEB / "scripts/curriculum-figures.json"
    grammar_path = WEB / "scripts/curriculum-grammar.json"
    known_path = args.stage / "known-vocabulary.json"
    catalog = catalog_metadata()
    corrections = read(corrections_path) if corrections_path.is_file() else {}
    figures = read(figures_path) if figures_path.is_file() else {}
    grammar = read(grammar_path) if grammar_path.is_file() else {}
    known = read(known_path) if known_path.is_file() else {}
    lessons = []
    for path in sorted((ROOT / "curriculum-drafts").glob("v*-l*.json")):
        if args.only and path.stem not in args.only:
            continue
        source = read(path)
        figure_specs = figures.get(path.stem, [])
        catalog[path.stem]["grammar"] = grammar.get(path.stem, {})
        detail = extract_lesson(source, catalog[path.stem], known, corrections.get(path.stem, {}), figure_specs)
        if not args.prepare:
            add_figures(detail, source, figure_specs)
        write(args.stage / "structured" / path.name, detail)
        lessons.append(detail)
        print(f"{path.stem}: {len(detail['reading']['questions'])} questions, "
              f"{len(detail['vocabulary'])} words, {len(detail['grammarPoints'])} patterns, "
              f"{len(detail['speaking']['dialogue'])} dialogue turns")
    if args.prepare:
        return
    if not args.model:
        raise SystemExit("--model is required to produce bilingual lesson modules.")
    phrases = {s for detail in lessons for s in translation_terms(detail)}
    vi = translate(args.model, phrases, args.stage / f"translations-{args.model.name}.sqlite")
    for detail in lessons:
        volume, lesson = re.fullmatch(r"v([34])-l(\d{2})", detail["id"]).groups()
        output = WEB / "src/data/lessons" / f"vol{volume}" / f"lesson{lesson}.ts"
        if output.is_file() and '"contentReview": "machine"' not in output.read_text(encoding="utf-8"):
            raise RuntimeError(f"Refusing to overwrite edited lesson {output.name}")
        value = finalize(detail, vi)
        output.write_text(
            "import type { LessonDetail } from '../../../types/lesson';\n\n"
            f"export const lesson{lesson}: LessonDetail = {json.dumps(value, ensure_ascii=False, indent=2)};\n",
            encoding="utf-8",
        )


if __name__ == "__main__":
    main()
