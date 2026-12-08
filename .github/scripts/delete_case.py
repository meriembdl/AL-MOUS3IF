"""Delete ONE case file named in the Pages CMS payload, then rebuild the index."""
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from sync_case_index import write_index  # noqa: E402

ALLOWED = re.compile(r'data/cases/case-\d+\.json')   # nothing else may ever be deleted


def delete(payload_text: str, root: Path = Path('.')):
    payload = json.loads(payload_text)
    rel = str((payload.get('context') or {}).get('path', ''))
    if not ALLOWED.fullmatch(rel):
        raise SystemExit(f'Refusing to delete {rel!r}: not a case file')
    target = root / rel
    if not target.exists():
        print(f'{rel} is already gone')
    else:
        target.unlink()
        print('Deleted', rel)
    write_index(root)
    return rel


if __name__ == '__main__':
    delete(os.environ['PAYLOAD'])
