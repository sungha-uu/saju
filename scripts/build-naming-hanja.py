"""인명용 한자 자료를 만든다: python3 scripts/build-naming-hanja.py <webhanja.db>

원자료는 대법원 사이트에서 2024-07-16에 모은 https://github.com/delvier/KoreaSCourtCode 의 webhanja.db다.
라이선스 표시가 없어 원자료와 만든 파일(data/private/)은 공개 저장소에 올리지 않는다.
한 줄 = [한자, 인명용 음, 뜻, 강희 부수 번호, 부수를 뺀 획수, 자주 쓰는 글자(KS X 1001) 여부]
"""
import json
import re
import sqlite3
import sys
from pathlib import Path

db = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True)
rows, skipped = [], 0
for code, kind, meaning, readings in db.execute("select cd, type, inm, ineum from hanja_info where isin = 1 order by cd"):
    if kind not in "02":  # 유니코드에 없는 글자는 화면에 보일 수 없다
        skipped += 1
        continue
    radical, rest = db.execute("select rad_id, stroke from rad_stroke where cd = ? order by rad_id, stroke", (code,)).fetchone()
    char = chr(int(code, 16))
    words = dict.fromkeys(word.strip() for word in re.findall(r"([^():,]+)\([^)]*\)", meaning.split(":", 1)[-1]))
    try:
        common = len(char.encode("euc-kr")) == 2
    except UnicodeEncodeError:
        common = False
    rows.append([char, readings.split(","), [word for word in words if word], radical, rest, int(common)])

out = Path(__file__).resolve().parent.parent / "data" / "private" / "naming-hanja.json"
out.parent.mkdir(parents=True, exist_ok=True)
lines = ",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in rows)
out.write_text(f'{{"source":"대법원 인명용 한자(2024-07-16 수집)","skipped":{skipped},"rows":[\n{lines}\n]}}\n', encoding="utf-8")
print(f"{len(rows)}자 저장, 유니코드에 없는 {skipped}자 제외")
