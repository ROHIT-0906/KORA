"""Optimize the 11 Stage 1B architectural photographs into WebP (< 180 KB each).

Reads original JPEG files from assets/originals/, applies exact aspect-ratio
resampling (Lanczos), iteratively selects the highest WebP quality <= 180 KB,
writes outputs to public/images/*.webp, and prints SHA-256 uniqueness + size checks.
"""

from __future__ import annotations

import hashlib
import os
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ORIGINALS_DIR = ROOT / "assets" / "originals"
OUTPUT_DIR = ROOT / "public" / "images"
MAX_BYTES = 180 * 1024  # 180 KB target ceiling

IMAGE_SPECS = [
    ("hero-villa-pool.jpg", "hero-villa-pool.webp", (1920, 1080), (0.5, 0.55)),
    ("estate-courtyard.jpg", "estate-courtyard.webp", (1200, 1500), (0.5, 0.5)),
    ("estate-verandah.jpg", "estate-verandah.webp", (1200, 1500), (0.5, 0.52)),
    ("residence-banyan.jpg", "residence-banyan.webp", (1600, 1000), (0.5, 0.52)),
    ("residence-monsoon.jpg", "residence-monsoon.webp", (1600, 1000), (0.5, 0.5)),
    ("residence-grove.jpg", "residence-grove.webp", (1600, 1000), (0.5, 0.5)),
    ("materiality-01-basalt-pool.jpg", "materiality-01-basalt-pool.webp", (1200, 1500), (0.5, 0.58)),
    ("materiality-02-lime-teak.jpg", "materiality-02-lime-teak.webp", (1600, 900), (0.5, 0.52)),
    ("materiality-03-monsoon-verandah.jpg", "materiality-03-monsoon-verandah.webp", (1600, 900), (0.5, 0.58)),
    ("materiality-04-arrival-court.jpg", "materiality-04-arrival-court.webp", (1200, 1500), (0.5, 0.5)),
    ("location-twilight.jpg", "location-twilight.webp", (1200, 1500), (0.5, 0.58)),
]


def sha256_short(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


def encode_under_limit(img: Image.Image, dest: Path, max_bytes: int = MAX_BYTES) -> tuple[int, int]:
    """Find highest WebP quality fitting under max_bytes, stepping dimensions cleanly if needed."""
    w, h = img.size
    for scale in (1.0, 0.875, 0.75, 0.65):
        candidate = (
            img
            if scale == 1.0
            else img.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
        )
        qualities = (90, 88, 86, 84, 82, 80, 78, 76, 74) if scale == 1.0 else (82, 80, 78, 76, 74, 72)
        for quality in qualities:
            candidate.save(dest, format="WEBP", quality=quality, method=6)
            size = dest.stat().st_size
            if size <= max_bytes:
                return quality, size

    return 72, dest.stat().st_size


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    orig_hashes: set[str] = set()
    webp_hashes: set[str] = set()

    print(f"{'Output File':36s} {'Dimensions':12s} {'Quality':7s} {'Size(KB)':9s} {'OrigHash':18s} {'WebpHash':18s}")
    print("-" * 106)

    for src_name, dst_name, target_size, centering in IMAGE_SPECS:
        src_path = ORIGINALS_DIR / src_name
        dst_path = OUTPUT_DIR / dst_name
        if not src_path.exists():
            raise FileNotFoundError(f"Missing original image: {src_path}")

        orig_hash = sha256_short(src_path)
        if orig_hash in orig_hashes:
            raise ValueError(f"Duplicate original image hash detected: {src_name}")
        orig_hashes.add(orig_hash)

        with Image.open(src_path) as raw:
            transposed = ImageOps.exif_transpose(raw).convert("RGB")
            fitted = ImageOps.fit(
                transposed,
                target_size,
                method=Image.Resampling.LANCZOS,
                centering=centering,
            )
            quality, size_bytes = encode_under_limit(fitted, dst_path)

        with Image.open(dst_path) as out_img:
            actual_dims = f"{out_img.width}x{out_img.height}"

        webp_hash = sha256_short(dst_path)
        if webp_hash in webp_hashes:
            raise ValueError(f"Duplicate WebP hash detected: {dst_name}")
        webp_hashes.add(webp_hash)

        size_kb = size_bytes / 1024
        if size_bytes > MAX_BYTES:
            raise RuntimeError(f"{dst_name} exceeds 180 KB target ({size_kb:.1f} KB)")

        print(f"{dst_name:36s} {actual_dims:12s} q={quality:<5d} {size_kb:8.1f}  {orig_hash:18s} {webp_hash:18s}")

    print(f"\nVerified {len(webp_hashes)} unique WebP images, all under 180 KB.")


if __name__ == "__main__":
    main()
