# Complete Image Audit — Veyomint

Generated from scripts/images/audit-images.ts (read-only scan of public/).

## Summary

| Metric | Value |
|--------|-------|
| Total image files in public/ | 718 |
| Total image storage | 117.97 MB (123699265 bytes) |
| Category A (Keep Local) | 574 files (12.06 MB) |
| Category B (Migrate to ImageKit) | 144 files (105.91 MB) |
| Category C (Never Public) | 0 files |
| Exact SHA-256 duplicates | 36 |
| Oversized non-SVG (>500 KB) | 59 |
| P0 Critical (>1.5 MB) | 34 |
| P1 High (500 KB–1.5 MB) | 22 |
| Possibly unreferenced non-SVG | 290 (may be DB-driven — do NOT delete blindly) |

Full machine-readable inventory: [reports/image-audit.json](./reports/image-audit.json)

## Top 40 Largest Images

| ID | File Path | Component | Page / Ref | Image | Dimensions | File Size | Problem | Severity | Recommended Fix | Migration Required | Current Status |
|----|-----------|-----------|------------|-------|------------|-----------|---------|----------|-----------------|--------------------|----------------|
| IMG-001 | public/creative/projects/choukhat-village-night.png | See refs | prisma/seed.ts | /creative/projects/choukhat-village-night.png | 1672x941 | 2726 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-002 | public/marketing/creative/three-indian-animated-worlds.png | See refs | src/modules/creative/creative-studio.visuals.ts | /marketing/creative/three-indian-animated-worlds.png | 1672x941 | 2658 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (carousel) | Yes (ImageKit) | Planned (dry-run) |
| IMG-003 | public/creative/projects/garib-pav-bhaji-city.png | See refs | prisma/seed.ts | /creative/projects/garib-pav-bhaji-city.png | 1672x941 | 2638 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-004 | public/creative/projects/vidhi-sadhu-king.png | See refs | prisma/seed.ts | /creative/projects/vidhi-sadhu-king.png | 1672x941 | 2619 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-005 | public/products/road-rush/feature-graphic.png | See refs | prisma/seed.ts | /products/road-rush/feature-graphic.png | 2048x768 | 2571 KB | Oversized (>1.5 MB); Uncompressed/large PNG; High resolution source (2048x768) | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-006 | public/products/road-rush/screenshot-1.png | See refs | prisma/seed.ts | /products/road-rush/screenshot-1.png | 2048x768 | 2571 KB | Oversized (>1.5 MB); Uncompressed/large PNG; High resolution source (2048x768); Duplicate of /products/road-rush/feature-graphic.png | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-007 | public/creative/projects/vidhi-ka-vidhan.png | See refs | prisma/seed.ts | /creative/projects/vidhi-ka-vidhan.png | 1672x941 | 2501 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-008 | public/products/road-rush/screenshot-4.png | See refs | prisma/seed.ts | /products/road-rush/screenshot-4.png | 941x1672 | 2493 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-009 | public/products/road-rush/icon.png | See refs | prisma/seed.ts | /products/road-rush/icon.png | 1254x1254 | 2441 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-010 | public/products/road-rush/screenshot-2.png | See refs | prisma/seed.ts | /products/road-rush/screenshot-2.png | 1254x1254 | 2441 KB | Oversized (>1.5 MB); Uncompressed/large PNG; Duplicate of /products/road-rush/icon.png | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-011 | public/creative/projects/garib-pav-bhaji.png | See refs | src/components/home/WhereTechMeetsCreativity.tsx | /creative/projects/garib-pav-bhaji.png | 1672x941 | 2424 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-012 | public/images/image3.png | See refs | Dynamic/DB | /images/image3.png | 1672x941 | 2405 KB | Oversized (>1.5 MB); Uncompressed/large PNG; Possibly unreferenced in src/prisma | P0 | Migrate to ImageKit preset (background) | Yes (ImageKit) | Planned (dry-run) |
| IMG-013 | public/creative/projects/scary-kaala-tantra-radio.png | See refs | prisma/seed.ts | /creative/projects/scary-kaala-tantra-radio.png | 1672x941 | 2394 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-014 | public/products/road-rush/screenshot-3.png | See refs | prisma/seed.ts | /products/road-rush/screenshot-3.png | 941x1672 | 2394 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-015 | public/creative/projects/terrace-bg.png | See refs | prisma/seed.ts | /creative/projects/terrace-bg.png | 1672x941 | 2382 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-016 | public/products/road-rush/screenshot-5.png | See refs | prisma/seed.ts | /products/road-rush/screenshot-5.png | 941x1672 | 2370 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-017 | public/creative/projects/scary-kaala-chakra.png | See refs | src/modules/creative/creative-branded-channels.data.ts | /creative/projects/scary-kaala-chakra.png | 1672x941 | 2302 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-018 | public/images/image1.png | See refs | Dynamic/DB | /images/image1.png | 1672x941 | 2296 KB | Oversized (>1.5 MB); Uncompressed/large PNG; Possibly unreferenced in src/prisma | P0 | Migrate to ImageKit preset (background) | Yes (ImageKit) | Planned (dry-run) |
| IMG-019 | public/creative/projects/raja-ka-bhram.png | See refs | prisma/seed.ts | /creative/projects/raja-ka-bhram.png | 1672x941 | 2169 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-020 | public/images/image2.png | See refs | Dynamic/DB | /images/image2.png | 1672x941 | 2081 KB | Oversized (>1.5 MB); Uncompressed/large PNG; Possibly unreferenced in src/prisma | P0 | Migrate to ImageKit preset (background) | Yes (ImageKit) | Planned (dry-run) |
| IMG-021 | public/products/block-puzzle/icon.png | See refs | prisma/seed.ts | /products/block-puzzle/icon.png | 1254x1254 | 2018 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-022 | public/creative/projects/tilasmi-mayna.png | See refs | prisma/seed.ts | /creative/projects/tilasmi-mayna.png | 1280x720 | 2008 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-023 | public/products/block-puzzle/screenshot-1.png | See refs | prisma/seed.ts | /products/block-puzzle/screenshot-1.png | 1794x876 | 1994 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-024 | public/products/block-puzzle/screenshot-4.png | See refs | prisma/seed.ts | /products/block-puzzle/screenshot-4.png | 941x1672 | 1873 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-025 | public/products/block-puzzle/screenshot-3.png | See refs | prisma/seed.ts | /products/block-puzzle/screenshot-3.png | 941x1672 | 1865 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-026 | public/products/block-puzzle/screenshot-2.png | See refs | prisma/seed.ts | /products/block-puzzle/screenshot-2.png | 941x1672 | 1820 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-027 | public/creative/projects/garib-ki-barish.png | See refs | prisma/seed.ts | /creative/projects/garib-ki-barish.png | 1920x1080 | 1812 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-028 | public/images/profile.png | See refs | src/components/admin/cms-schemas.ts | /images/profile.png | 1254x1254 | 1788 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (background) | Yes (ImageKit) | Planned (dry-run) |
| IMG-029 | public/banner.png | See refs | src/components/admin/cms-schemas.ts | /banner.png | 1672x941 | 1758 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P3 | Keep local | No (Keep Local) | Planned (dry-run) |
| IMG-030 | public/og-image.png | See refs | src/app/layout.tsx | /og-image.png | 1672x941 | 1758 KB | Oversized (>1.5 MB); Uncompressed/large PNG; Duplicate of /banner.png | P2 | Keep local | No (Keep Local) | Planned (dry-run) |
| IMG-031 | public/creative/projects/premanand-scene.jpg | See refs | prisma/seed.ts | /creative/projects/premanand-scene.jpg | 7680x4320 | 1710 KB | Oversized (>1.5 MB); High resolution source (7680x4320) | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-032 | public/creative/projects/jadui-beej.jpg | See refs | prisma/seed.ts | /creative/projects/jadui-beej.jpg | 7680x4320 | 1699 KB | Oversized (>1.5 MB); High resolution source (7680x4320) | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-033 | public/creative/projects/pond-ghost-scene.jpg | See refs | prisma/seed.ts | /creative/projects/pond-ghost-scene.jpg | 7680x4320 | 1641 KB | Oversized (>1.5 MB); High resolution source (7680x4320) | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-034 | public/creative/projects/raja-parrot-scene.jpg | See refs | prisma/seed.ts | /creative/projects/raja-parrot-scene.jpg | 7680x4320 | 1605 KB | Oversized (>1.5 MB); High resolution source (7680x4320) | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-035 | public/creative/characters/char-mukhiya.png | See refs | prisma/seed.ts | /creative/characters/char-mukhiya.png | 1024x1536 | 1592 KB | Oversized (>1.5 MB); Uncompressed/large PNG | P0 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-036 | public/creative/toon-acharya-hero.jpg | See refs | src/components/home/WhereTechMeetsCreativity.tsx | /creative/toon-acharya-hero.jpg | 7680x4320 | 1524 KB | Oversized (>1.5 MB); High resolution source (7680x4320) | P0 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-037 | public/creative/projects/scary-kaala-saaya.png | See refs | prisma/seed.ts | /creative/projects/scary-kaala-saaya.png | 1365x768 | 1436 KB | Large (>500 KB); Uncompressed/large PNG | P1 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-038 | public/creative/characters/char-sadhu-4pose.png | See refs | prisma/seed.ts | /creative/characters/char-sadhu-4pose.png | 1774x887 | 1411 KB | Large (>500 KB); Uncompressed/large PNG | P1 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
| IMG-039 | public/creative/projects/scary-trapped-voices.png | See refs | prisma/seed.ts | /creative/projects/scary-trapped-voices.png | 1365x768 | 1394 KB | Large (>500 KB); Uncompressed/large PNG | P1 | Migrate to ImageKit preset (portfolio) | Yes (ImageKit) | Planned (dry-run) |
| IMG-040 | public/creative/characters/char-inspector.png | See refs | prisma/seed.ts | /creative/characters/char-inspector.png | 1024x1536 | 1374 KB | Large (>500 KB); Uncompressed/large PNG | P1 | Migrate to ImageKit preset (product-thumbnail) | Yes (ImageKit) | Planned (dry-run) |
