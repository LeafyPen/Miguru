"""Convert a static, size-bounded PNG to Miguru's raw RGBA8 image object.
Optional author tool: requires Pillow. The game itself has no Pillow dependency.
"""
import argparse
import base64
import json
import sys
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=["form", "accessory"])
    parser.add_argument("image", type=Path)
    args = parser.parse_args()
    try:
        from PIL import Image
    except ImportError:
        parser.error("Pillow is required for this optional authoring tool.")
    try:
        if args.image.stat().st_size > 2 * 1024 * 1024:
            raise ValueError("Source image exceeds 2 MiB.")
        with Image.open(args.image, formats=["PNG"]) as image:
            w, h = image.size
            if image.format != "PNG" or getattr(image, "n_frames", 1) != 1:
                raise ValueError("Only static PNG images are supported.")
            if args.kind == "form":
                if not (0 < w <= 220 and 0 < h <= 165 and w * 3 == h * 4):
                    raise ValueError("Form must be 4:3 and at most 220x165.")
            elif not (0 < w <= 128 and 0 < h <= 128):
                raise ValueError("Accessory must be at most 128x128.")
            rgba = base64.b64encode(image.convert("RGBA").tobytes()).decode("ascii")
        json.dump({"width": w, "height": h, "rgba": rgba}, sys.stdout)
        sys.stdout.write("\n")
    except (OSError, ValueError) as error:
        parser.error(str(error))

if __name__ == "__main__":
    main()
