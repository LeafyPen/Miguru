# Portable mod packaging — Miguru v0.9.20

Phase 7G prepares a stable local package format for eventual Steam Workshop distribution. It is **not** a Steam Workshop uploader, subscriber, SDK integration or entitlement implementation. All content is still validated and installed manually from local JSON, and works offline.

## Existing packs

Existing API-1 theme, cosmetic, behavior, media and study/room packs continue to work unchanged. Optional top-level `workshop` metadata may be added to any supported pack. Content limits, IDs, exact payload schemas and all existing data-only restrictions still apply. Metadata is included in the portable JSON, not in the gameplay save.

Example (add this field to the existing pack root):

```json
{
  "workshop": {
    "formatVersion": 1,
    "author": "Creator name",
    "description": "Description of the content",
    "tags": ["theme", "garden"],
    "minAppVersion": "0.9.20",
    "maxAppVersion": null,
    "dependencies": [
      {"id": "miguru.example", "minVersion": "1.0.0", "maxVersion": null}
    ]
  }
}
```

The metadata requires exactly these seven keys. Author: 1–60 Unicode code points; description: 0–400; no angle brackets or specified control/bidi characters. Tags: 0–8 unique lowercase identifiers (1–24 characters, letters/digits/hyphens). Versions: three numeric components, each up to six digits, no leading zero except zero itself. Minimum and maximum bounds are inclusive; null maximum means no upper bound. Dependencies: 0–8 unique required author.pack IDs, exact id/minVersion/maxVersion keys; self-dependencies rejected. Metadata author is a creator-supplied label, not a verified identity. The full portable JSON is bounded at 512 KiB, with the existing payload limits still applied (64 KiB for theme/behavior, 512 KiB otherwise).

## Availability, upgrades and safety

Install using Settings → Mods & Workshop. The manager shows whether each pack is active, disabled, blocked by safe mode, incompatible with this app version or blocked by a missing/version-incompatible/inactive dependency. Dependencies must be installed and enabled independently; no auto-download. Cycles and transitive failures stay inactive. Resolving or disabling a dependency automatically restores or suspends dependents, without deleting their enabled flags or saved selections. Replacing a pack requires confirmation, and downgrades receive a distinct warning. A new pack with incompatible metadata can be retained but does not activate. Old clients that predate metadata may reject packaged mods: use the original legacy file when targeting them.

## Export and local staging

Use **Export pack** in the mod manager to download a validated portable JSON (including inactive packs). Existing metadata is preserved. Legacy packs get default metadata using their namespace as an author label, content kinds as tags, the current app version as minimum, and no dependencies; edit these fields as appropriate. Export contains only the mod, never personal saves or other packs. Large packs may need to reduce assets to leave room for metadata.

Creators with Node.js 22 can prepare a local staging directory:

```sh
node tools/prepare-workshop.cjs examples/workshop-garden.json new-output-directory
```

The directory must not exist. The tool writes validated `pack.json` and descriptive `workshop-info.json`. The latter is Miguru's own staging metadata, not a Steam SDK/VDF upload manifest. It is not read by the game. No archives, network connections, credentials, publishing, Workshop item IDs or automatic subscriptions. Real platform integration requires separate native work, Steam application configuration, permissions and testing.

The [Workshop Garden example](../examples/workshop-garden.json) demonstrates a theme dependent on the existing Moon Garden pack. All previously shipped examples and guides remain valid. Windows Beta 3 remains unchanged.
