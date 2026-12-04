"""Transfer only the five verified public candidate-art PNGs via a bounded CI log.
No credentials, environment values, arbitrary file paths or writes to Git refs.
"""
from pathlib import Path
import base64
import hashlib
import json

index=json.loads(Path("docs/art/raptor/candidates/source-extraction-index.json").read_text(encoding="utf-8"))
root=Path("hud-browser-results/raptor-source-candidates")
expected={"N","NE","S","SW","W"}
assert {p["direction"] for p in index["poses"]}==expected and len(index["poses"])==5
for pose in index["poses"]:
    direction=pose["direction"]
    name="raptor_source_"+direction.lower()+".png"
    assert pose["file"]==name
    raw=(root/name).read_bytes()
    digest=hashlib.sha256(raw).hexdigest()
    assert digest==pose["sha256"] and len(raw)==pose["bytes"] and len(raw)<200000
    assert raw[:8]==b"\x89PNG\r\n\x1a\n" and raw[16:24]==b"\x00\x00\x02\x00\x00\x00\x02\x00"
    encoded=base64.b64encode(raw).decode("ascii")
    chunks=[encoded[i:i+4096] for i in range(0,len(encoded),4096)]
    print(f"RAPTOR_SOURCE_BEGIN {direction} {len(chunks)} {digest}",flush=True)
    for i,part in enumerate(chunks):
        print(f"RAPTOR_SOURCE_CHUNK {direction} {i} {part}",flush=True)
    print(f"RAPTOR_SOURCE_END {direction}",flush=True)
