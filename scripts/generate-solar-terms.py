"""data/solar-terms.json 생성: 사주 월주를 가르는 12절(節)의 시각.

실행: pip install ephem && python scripts/generate-solar-terms.py

값은 UTC 기준 에포크 분(1970-01-01T00:00Z부터의 분, 음수 가능)이다.
태양의 겉보기 황경이 각 절의 각도에 닿는 순간을 계산하고,
db/solar-terms-cache.sql(한국천문연구원, KST)과 비교해 오차를 출력한다.
"""

import json
import math
import re
from datetime import datetime, timedelta
from pathlib import Path

import ephem

ROOT = Path(__file__).resolve().parent.parent
FROM_YEAR, TO_YEAR = 1899, 2051
EPOCH = datetime(1970, 1, 1)
# (이름, 황경, 대략의 월, 일). 양력 연도 안에서 시간 순서다.
JIE = [
    ("소한", 285, 1, 5), ("입춘", 315, 2, 4), ("경칩", 345, 3, 5), ("청명", 15, 4, 5),
    ("입하", 45, 5, 5), ("망종", 75, 6, 5), ("소서", 105, 7, 7), ("입추", 135, 8, 7),
    ("백로", 165, 9, 7), ("한로", 195, 10, 8), ("입동", 225, 11, 7), ("대설", 255, 12, 7),
]


def longitude(date):
    sun = ephem.Sun(date)
    return math.degrees(ephem.Ecliptic(ephem.Equatorial(sun.g_ra, sun.g_dec, epoch=date), epoch=date).lon)


def find_term(year, target, month, day):
    date = ephem.Date((year, month, day))
    for _ in range(12):
        gap = (target - longitude(date) + 180) % 360 - 180
        date = ephem.Date(date + gap * 365.2422 / 360)
    return date.datetime()


def main():
    years = {}
    for year in range(FROM_YEAR, TO_YEAR + 1):
        moments = [find_term(year, lon, month, day) for _, lon, month, day in JIE]
        years[year] = [round((moment - EPOCH).total_seconds() / 60) for moment in moments]

    out = ROOT / "data" / "solar-terms.json"
    payload = {"unit": "utc-epoch-minutes", "names": [item[0] for item in JIE], "years": years}
    out.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")

    names = payload["names"]
    sql = (ROOT / "db" / "solar-terms-cache.sql").read_text(encoding="utf-8")
    gaps = []
    for year, name, when in re.findall(r"\((\d{4}), '(.+?)', '([\d\- :]+)\+09'", sql):
        if name in names:
            kasi = datetime.strptime(when, "%Y-%m-%d %H:%M:%S") - timedelta(hours=9)
            ours = EPOCH + timedelta(minutes=years[int(year)][names.index(name)])
            gaps.append((abs((ours - kasi).total_seconds()) / 60, year, name))
    print(f"{len(years)}년 생성, 천문연구원 자료 {len(gaps)}건과 비교, 큰 오차(분): {sorted(gaps, reverse=True)[:12]}")


if __name__ == "__main__":
    main()
