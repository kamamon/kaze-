"""Hi3D asset production; no API credentials are stored in the repository."""
import argparse
import json
import os
from pathlib import Path
import re
import struct
import requests

BASE = "https://api.hitem3d.ai/open-api/v1"
ROOT = Path(__file__).resolve().parents[1] / "assets" / "3d"

def checked(response):
    response.raise_for_status()
    body = response.json()
    if str(body.get("code")) != "200":
        raise RuntimeError(f"Hi3D error {body.get('code')}: {body.get('msg', body.get('message'))}")
    return body["data"]

def token():
    return checked(requests.post(BASE + "/auth/token",
        auth=(os.environ["HI3D_ACCESS_KEY"], os.environ["HI3D_SECRET_KEY"]),
        headers={"Content-Type":"application/json"}, timeout=30))["accessToken"]

def output_path(relative):
    if not re.fullmatch(r"(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.glb", relative):
        raise ValueError("Use a repository-relative GLB path, e.g. monsters/j1.glb")
    return ROOT / relative

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="mode", required=True)
    s = sub.add_parser("submit", help="Create one task (consumes credits)")
    s.add_argument("image", type=Path); s.add_argument("output")
    s.add_argument("--resolution", choices=["2048quality","2048master"], default="2048quality")
    s.add_argument("--yes", action="store_true", help="Confirm paid generation")
    c = sub.add_parser("collect", help="Query a task and save GLB when ready")
    c.add_argument("task_id"); c.add_argument("output")
    args = parser.parse_args()
    out = output_path(args.output)
    if out.exists():
        raise FileExistsError(out)
    if args.mode == "submit":
        if not args.image.is_file() or args.image.suffix.lower() not in {".png",".jpg",".jpeg",".webp"}:
            raise ValueError("A PNG/JPEG/WebP reference is required")
        if args.image.stat().st_size > 20*1024*1024:
            raise ValueError("Image exceeds 20 MB")
        if not args.yes and input("Hi3D credits will be consumed. Submit? [y/N] ").lower() != "y":
            return
    headers = {"Authorization":"Bearer " + token()}
    if args.mode == "submit":
        with args.image.open("rb") as image:
            result = checked(requests.post(BASE+"/submit-task", headers=headers,
                data={"request_type":"3","model":"hi3dv3.0","resolution":args.resolution,"format":"2","pbr":"1"},
                files={"images":(args.image.name,image)}, timeout=90))
        task = result["task_id"]
        # Persist before any polling/download; prevents accidental duplicate submission.
        log = Path("hi3d-tasks.jsonl")
        with log.open("a",encoding="utf-8") as f:
            f.write(json.dumps({"task_id":task,"output":args.output},ensure_ascii=False)+"\n")
        print("Task:",task)
        print("Collect with: python tools/hi3d.py collect",task,args.output)
        return
    result = checked(requests.get(BASE+"/query-task",headers=headers,params={"task_id":args.task_id},timeout=40))
    state = result["state"]
    print("State:",state)
    if state == "failed":
        raise RuntimeError("Hi3D generation failed; do not re-submit automatically")
    if state != "success":
        return
    url = result["url"]
    if not url.startswith("https://"):
        raise ValueError("Unexpected result URL")
    out.parent.mkdir(parents=True,exist_ok=True)
    tmp = out.with_suffix(".glb.part")
    try:
        with requests.get(url,stream=True,timeout=(20,180)) as r:
            r.raise_for_status()
            with tmp.open("wb") as f:
                total = 0
                for chunk in r.iter_content(1024*1024):
                    total += len(chunk)
                    if total > 250*1024*1024:
                        raise ValueError("Model exceeds 250 MiB download limit")
                    f.write(chunk)
        with tmp.open("rb") as f:
            magic, version, declared = struct.unpack("<4sII",f.read(12))
        if magic != b"glTF" or version != 2 or declared != tmp.stat().st_size:
            raise ValueError("Invalid GLB v2 output")
        tmp.replace(out)
        print("Saved:",out,"— optimize before adding to manifest")
    finally:
        if tmp.exists(): tmp.unlink()

if __name__ == "__main__":
    main()
