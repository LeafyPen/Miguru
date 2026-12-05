# Cosmetic pack authoring — API 1

Use [Star Sprout](../examples/star-sprout.json) as a template. The existing theme pack format continues to work unchanged. A cosmetic pack has exactly four top-level keys: manifest, name, forms, accessories. Use the manifest namespace, version and ID rules in [Theme pack authoring](theme-pack-api.md). Declare each form or accessory by kind and local ID in manifest.content; include exactly one matching payload for each declaration. A pack can contain up to two forms and four accessories (at least one total). Mixed theme/cosmetic packs are not supported yet.

A form has id, name, image, anchors. An accessory has id, name, image, slot, size. A form is a 4:3 transparent raster, at most 220x165 pixels, and has four anchors: head, face, neck, charm. Each anchor is a two-number array of horizontal and vertical percentages from 0 to 100, measured from the art canvas's top-left. An accessory is at most 128x128 pixels, has one of these four slots, and a width (size) of 5–45 percent of the portrait width. Keep transparent space within the artwork to accommodate different character silhouettes. Sample art is deliberately low resolution placeholder art.

The image object contains width, height, rgba. RGBA is standard canonical Base64 of tightly packed, row-major, 8-bit red/green/blue/alpha pixels (exactly width x height x 4 bytes). No external URL, file path, SVG, compressed image data, scripts, or arbitrary CSS is allowed. Miguru produces a PNG from the validated pixels. The strict small raster format reduces complexity and bounds decoding and storage costs. It is not a general-purpose PNG importer.

For mod authors with Python and Pillow already installed, the optional helper converts a local PNG into an image object:

```sh
python tools/raster-to-json.py form character.png > image.json
python tools/raster-to-json.py accessory hat.png > hat.json
```

Copy the generated JSON object into the corresponding image field. The helper requires static PNGs of the stated dimensions; resize artwork before converting. Keep the complete pack under 512 KiB. Theme packs retain their 64 KiB limit; both share a maximum of 16 installed packs and 1 MiB serialized library storage. Do not include copyrighted assets without permission.

Install via Settings > Mods & Workshop, then Settings > Appearance. Custom accessories are free visual overrides per slot, not purchased or earned items. They do not change shop currency, chest odds, achievements or collection ownership. Choose "Use shop equipment" to remove an override. Disabling/removing a pack or entering safe mode falls back to the classic slime and/or the underlying owned shop accessories without erasing the saved reference. Reinstalling the same pack IDs restores those selections. New selections replace the previous references. Backup exports contain references only, not mod assets. Keep the pack JSON separately. This initial format is local/manual, not yet a Steam Workshop or native Windows integration.
