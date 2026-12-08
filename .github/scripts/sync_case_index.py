"""Rebuild data/case-index.json from the case files that really exist.

The website cannot list a folder, so it reads this index to know which
case files to load. The index is ALWAYS generated from the folder, never
edited by hand, so it can never disagree with the real files.
"""
import json
import re
from pathlib import Path

CASE_FILE = re.compile(r'case-(\d+)\.json')   # only case-001.json, case-002.json ...


def case_files(folder: Path):
    names = [p.name for p in folder.iterdir() if CASE_FILE.fullmatch(p.name)]
    return sorted(names, key=lambda n: int(CASE_FILE.fullmatch(n).group(1)))


def write_index(root: Path = Path('.')):
    folder = root / 'data' / 'cases'
    folder.mkdir(parents=True, exist_ok=True)
    names = case_files(folder)
    (root / 'data' / 'case-index.json').write_text(
        json.dumps(names, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return names


if __name__ == '__main__':
    print('Index now lists:', write_index())
