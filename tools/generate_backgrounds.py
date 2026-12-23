#!/usr/bin/env python3
"""
Draw Things HTTP API 배경 테마 10종 생성 + WebP 변환 스크립트 — DOLL STUDIO
"""
import base64
import json
import sys
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TXT2IMG_URL = "http://127.0.0.1:7860/sdapi/v1/txt2img"


def generate_one(item: dict) -> Path:
    payload = {
        "prompt": item["prompt"],
        "negative_prompt": item["negative_prompt"],
        "width": item.get("width", 1024),
        "height": item.get("height", 576),
        "steps": item.get("steps", 6),
        "cfg_scale": item.get("cfg", 1.0),
        "sampler_name": "UniPC Trailing",
        "seed": item.get("seed", 8101),
    }
    req = urllib.request.Request(
        TXT2IMG_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=240) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    raw = base64.b64decode(res["images"][0].split(",")[-1])
    out_path = ROOT / item["out"]
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(raw)
    return out_path


def main():
    manifest = json.loads((ROOT / "tools/bg_manifest.json").read_text(encoding="utf-8"))
    done, skipped, failed = 0, 0, 0
    for item in manifest["images"]:
        raw_path = ROOT / item["out"]
        webp_path = ROOT / item["webp"]
        try:
            if not raw_path.exists() or raw_path.stat().st_size < 1024:
                generate_one(item)
                done += 1
                print(f"[GEN] {item['id']} -> {item['out']}", flush=True)
            else:
                skipped += 1
            if not webp_path.exists() or webp_path.stat().st_size < 512:
                webp_path.parent.mkdir(parents=True, exist_ok=True)
                im = Image.open(raw_path).convert("RGB")
                im.save(webp_path, "WEBP", quality=86, method=6)
                print(f"[WEBP] {item['id']} -> {item['webp']} ({webp_path.stat().st_size} bytes)", flush=True)
        except Exception as e:
            failed += 1
            print(f"[ERR] {item['id']}: {e}", file=sys.stderr, flush=True)
    print(f"SUMMARY: generated={done}, skipped={skipped}, failed={failed}", flush=True)
    if failed > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
