"""Create the next case file: highest existing number + 1."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from sync_case_index import CASE_FILE, case_files, write_index  # noqa: E402


def create(root: Path = Path('.')):
    folder = root / 'data' / 'cases'
    folder.mkdir(parents=True, exist_ok=True)
    numbers = [int(CASE_FILE.fullmatch(n).group(1)) for n in case_files(folder)]
    number = max(numbers, default=0) + 1
    case_id = f'case-{number:03d}'
    data = {
        'id': case_id,
        'number': number,
        'displayNumber': str(number),
        'name': 'حالة إسعافية جديدة',
        'signs': [],
        'intervention': [],
        'precautions': [],
    }
    path = folder / f'{case_id}.json'
    if path.exists():
        raise SystemExit(f'{path} already exists - refusing to overwrite')
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    write_index(root)   # pushes made by GITHUB_TOKEN do not start other workflows,
    return path         # so the index must be updated here too


if __name__ == '__main__':
    print('Created', create())
