# Swarajya 3D

A bilingual, static field atlas of fifteen forts in Maharashtra associated with Chhatrapati Shivaji Maharaj and Swarajya. The map opens on real, true-colour satellite imagery draped over 3D Sahyadri terrain, with live village and road labels. One click away is a hand-tuned illustrated relief atlas. Select any fort to explore its **real 3D layout** built from live elevation tiles, satellite imagery, and surveyed OpenStreetMap fort footprints, follow the historical chronicle, or collect stamps in a personal fort passport.

On the first visit, a short opening sequence called "Jagar Swarajyacha" plays. A WebGL Bhagwa flag unfurls inside the Rajmudra seal while night turns to dawn over the Sahyadri. The forts light up like beacons, in the order of their history. Press any key or Skip to pass it, and use "Replay the awakening" to watch it again. It is skipped when reduced motion is preferred. The interface uses a royal Maratha palette of basalt, brass, saffron and ivory.

## Run

Use Node.js 22.13+ and npm.

```sh
npm ci
npm run dev
```

Open **http://localhost:3000**. For release:

```sh
npm run lint
npm run typecheck
npm run build
```

Deploy the generated `out` directory to a static web host with directory-index support. Fort URLs such as `/fort/raigad/` have their own generated HTML. No database, accounts, analytics, runtime AI, or paid map services. Every map service used is free and needs no key.

To preview that exact production output locally, run `npm start` after building.

## Cartography and content

- **Satellite mode** (default): [Sentinel-2 cloudless 2016 by EOX](https://s2maps.eu) (CC BY 4.0, attribution shown on the map), draped on live AWS Terrarium elevation up to z12 with hillshade. Roads and village names come from [OpenStreetMap](https://www.openstreetmap.org/copyright) vector tiles served by [OpenFreeMap](https://openfreemap.org). If these remote sources fail, the map falls back to the bundled DEM and illustrated plate. If WebGL is unavailable, it falls back to a 2D atlas.
- **Atlas mode**: MapLibre renders the bundled Terrarium DEM with 1.5× relief over the local shaded-relief plate. It needs no third-party map requests. The choice is remembered per device.
- **Google Maps**: each fort's _Visit & Map_ tab links to Google Maps, satellite view, Street View, directions, and Google Earth 3D through Google's official keyless [Maps URLs](https://developers.google.com/maps/documentation/urls/get-started). Google's terms do not allow its map tiles inside a third-party map engine, so the 3D atlas uses the open imagery above.
- **Optional live Google embed**: the [Maps Embed API](https://developers.google.com/maps/documentation/embed/get-started) is free with unlimited usage but requires a key. Create one in Google Cloud and enable _Maps Embed API_. Restrict the key to your site's HTTP referrers, then build with `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY=your_key npm run build`. You can also put the variable in `.env.local`, which is git-ignored. The dossier then shows an interactive Google satellite map. Never commit the key.
- Terrain: [AWS Open Data Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), including SRTM and ETOPO1 in this region. Use `python scripts/render-relief.py` (Pillow, NumPy, SciPy) to regenerate the cartographic assets. The checked-in assets are sufficient for normal builds.
- Bilingual gazetteer: `src/data/forts.ts`. Each entry carries references; representative site coordinates are not survey points. The chronicle shows selected milestones, not continuous ownership or changing political boundaries. Regional connections are schematic, not navigation or trekking directions.
- Real 3D fort layouts: all fifteen forts load surveyed footprints (`public/layouts/<slug>.json`, generated via `node scripts/fetch-layouts.mjs`) from [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL), draped on live [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) with [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) and a toggleable contour-shaded relief model. Landmark engravings are original interpretive illustrations. Fonts are self-hosted. Gallery credits and licenses accompany the images.
- Passport stamps and language preference stay in local storage. Export creates a 1080 × 1920 PNG on the device. Shared fort links do not include the visitor's passport.
