# Swarajya 3D — Complete Build Prompt (for GPT-6 Astra)

> **How to use this file:** Paste everything below the divider into GPT-6 Astra (e.g., Codex / `gpt-6.3-astra`) inside your project workspace. It is designed to produce a clean, fast, mobile-first, historically credible, viral-ready 3D interactive web atlas—without bloated GIS menus or slow AI runtime dependencies.

---

## 1. Role & Goal

You are a senior creative frontend engineer, 3D graphics developer, and product designer.
Build **Swarajya 3D (स्वराज्य 3D)** — a breathtaking, fast, clean, mobile-friendly **interactive 3D web atlas of the forts of Chhatrapati Shivaji Maharaj**.

The experience should feel like **opening a cinematic interactive globe/atlas in your browser**—not a cluttered dashboard, not a wall-of-text encyclopedia, and not a generic AI demo.

### Core Product Rule
- **Zero runtime AI API required.** All fort data, stories, coordinates, routes, and translations live in clean, typed local files (static JSON/TypeScript). The live site must cost $0 per visitor, load instantly, and never hallucinate dates or facts.

---

## 2. The Hook (First 5–10 Seconds)

When a visitor opens the app (especially from a WhatsApp / Instagram link on a phone):
1. Land directly on a **dramatic, sunlit 3D relief map of Maharashtra & the Konkan coast** (clean golden-hour lighting, subtle valley haze, uncluttered terrain—no wall of popups, no login gate).
2. Show one minimal welcome overlay (dismissible with one tap or automatically on interaction):
   - Title: **Swarajya 3D** / **स्वराज्य 3D**
   - One-line subtitle: *"Explore the forts, strategy, and stories of Chhatrapati Shivaji Maharaj."*
   - Two clean actions: **`Play 1630 → 1680 Story`** (primary) and **`Explore Forts`** (secondary).
3. **Second viral hook (identity & sharing):** Visitors can tap **`Mark Visited`** on any fort to build a personal **Fort Passport** (`X / 15 Iconic Forts` — saved in `localStorage`) and export a gorgeous, mobile-ratio PNG share card for WhatsApp/Instagram Stories.

---

## 3. Strict Anti-Clutter Rules (DO NOT Build These in v1)

To keep the app clean, fast, and effortless to use, **do NOT build**:
- All 360+ forts on Day 1 (start with **15 deeply crafted iconic forts**, built on an extensible schema designed to scale to 350+).
- Separate hand-modeled CAD replicas for every single fort (use real DEM terrain + **2 procedural hero 3D dioramas** for flagship forts).
- Complex GIS controls, line-of-sight calculators, elevation profilers, or 6 graphics/weather slider panels.
- Login walls, databases, backend APIs, or paid runtime map/AI keys required just to boot the app.
- Unattributed scraped images or unlabelled AI-generated "historical photos."
- Loud auto-playing audio.

---

## 4. Clean UX Layout (Maximum 3 Persistent Surfaces)

Keep the interface calm, editorial, and intuitive on both desktop and mid-range Android phones:

1. **Top Bar (minimal floating glass pill):**
   - App title (`Swarajya 3D`)
   - Clean Search input (matches English & Marathi names + districts)
   - Filter chips: `All` · `Hill` (`गिरिदुर्ग`) · `Sea` (`जलदुर्ग`) · `Land` (`भुईकोट`) · `Visited`
   - Language toggle: **`EN | मराठी`** (optional third **`हिंदी`** if cleanly translated—keep layout clean)
   - Subtle Passport counter pill (`0/15`) that opens the Passport share-card modal

2. **Bottom Center Bar (compact floating pill):**
   - **`1630 — 1680`** interactive timeline scrubber showing which forts were built, captured, lost, or recaptured by year
   - **`Play`** button (runs a smooth 60–90s auto-guided camera tour across the key turning points)
   - **`Reset View`** button (so no user ever gets lost in 3D space)

3. **Fort Dossier Drawer (opens ONLY after clicking a fort):**
   - Desktop: smooth right slide-over panel.
   - Mobile: draggable/scrollable bottom sheet that keeps the 3D terrain visible above.
   - **Header:** High-res hero image (with attribution badge), Fort Name (EN + Marathi), Type badge, District, Elevation (`m` / `ft`), exact GPS coordinates (with copy/Open in Maps button).
   - **Quick-Glance Facts Strip:** `Built / Origin` · `Key Year` · `Key Figure` · `Trek Difficulty`
   - **4 Clean Tabs:**
     1. **`Story` (When / How / What):** Short scannable sections (15-second read first, expandable *"Read deeper"* blocks) covering why the fort mattered, how it was captured/built, key battles, and timeline milestones. Includes clear **`Historical Record`** vs. **`Disputed Date`** vs. **`Popular Tradition`** badges where applicable.
     2. **`Architecture`:** Key engineering features (*Mahadarwaja*, *Buruj* bastions, *Taki* water cisterns, granaries, *Chor Darwaza* escape routes, temples/palaces, marine defense walls for sea forts). Clicking a feature highlights it on the map/diorama when coordinates exist.
     3. **`Gallery`:** Real, curated, properly attributed photography (Wikimedia Commons / open-license URLs with clean local SVG/gradient fallback cards if offline or blocked). Optional **"Open 3D Diorama"** button on flagship forts (Raigad & Sindhudurg).
     4. **`Visit / Trek`:** Base village, approximate climb time, difficulty, best season, nearby forts to combine, and responsible heritage-preservation reminder.
   - **Action Footer:** **`Mark Visited`** · **`Watch Story Route`** (on battle forts) · **`Share Fort`** (deep link `/fort/[slug]`)

---

## 5. Visual Design & 3D Architecture

### Aesthetic Direction
- **Theme:** Warm sunlit Sahyadri editorial atlas — rich parchment-cream/warm-charcoal UI glass, muted saffron (`#D96B1F`) accents, deep basalt slate (`#1C1B19`), sunlit bronze highlights, Arabian Sea deep teal.
- **Typography:** Clean geometric sans for English (`Plus Jakarta Sans` or `Inter`) + crisp Devanagari font (`Noto Sans Devanagari`) + refined serif display font for hero fort titles (`Cormorant Garamond` or `Fraunces`).
- Avoid cluttered neon dashboards, heavy purple gradients, or unreadable tiny text over satellite tiles.

### 3D Terrain & Map Engine
- **Primary Engine:** **MapLibre GL JS** with real 3D elevation terrain (`raster-dem` using free public AWS Terrarium tiles `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png` with `encoding: 'terrarium'`, paired with crisp open satellite/topo imagery or clean styled terrain hillshade—no API key required to run locally).
- **Important:** Include a **graceful offline/tile-error fallback** (clean stylized relief/basemap) so the app never renders a blank screen.
- **Camera Choreography:**
  - Smooth `flyTo` transitions (`pitch`, `bearing`, `zoom`) tailored per fort so steep ridges (Raigad, Sinhagad, Torna) and islands (Sindhudurg, Vijaydurg) are framed from their most dramatic angle.
  - Subtle atmospheric sky/horizon gradient and restrained terrain exaggeration (`1.3x–1.6x`) so the Sahyadris look genuinely monumental without distortion.
  - **Auto-reduced quality mode** on mobile / low-power GPUs / `prefers-reduced-motion`.

### Flagship Interactive 3D Dioramas (React Three Fiber / Three.js)
Build **2 modular, lazy-loaded procedural 3D cutaway dioramas** accessible via an **`Explore 3D Diorama`** button inside the fort drawer (designed with a clean `.glb` slot so real drone/photogrammetry scans can be plugged in later):
1. **Raigad (Hill Fort / *Giridurg*):** Elevated plateau cliff geometry, stepped *Mahadarwaja* entrance, *Nagarkhana* / *Raj Sadar* royal court block, twin bastion towers (*buruj*), subtle saffron cloth flag animated by wind vertex shader, golden-hour directional sunlight + soft drifting ridge mist. Clickable 3D hotspot pins linking directly to architecture explanations.
2. **Sindhudurg (Sea Fort / *Jaldurg*):** Low-profile island fortress silhouette with curved interlocking coastal bastions, animated **Arabian Sea GLSL wave shader** with shoreline foam rings, gentle sunlight specular reflection, lighthouse/flag focal point, and clickable hotspot pins explaining marine engineering & concealed entrance.

*(Include subtle, opt-in Web Audio ambient wind/ocean sound inside the diorama view—muted by default, single mute/unmute button.)*

### Animated Battle & Route Stories
On select forts, tapping **`Watch Story`** plays a clean animated path on the 3D terrain with short timed caption cards:
1. **Pratapgad (1659):** Key approach corridor & fort terrain overview.
2. **Panhala → Vishalgad / Pavan Khind (1660):** Animated night-escape terrain route showing elevation and distance.
3. **Sinhagad (1670):** Ridge context & cliff-ascent story markers (clearly tagged where exact climb path is debated by historians).
4. **Empire Expansion Replay (`1630 → 1680`):** Guided auto-tour jumping smoothly across key milestones (`Shivneri → Torna → Rajgad → Purandar → Pratapgad → Panhala/Vishalgad → Sindhudurg → Sinhagad → Raigad`).

---

## 6. Historical Data Architecture & v1 Fort Roster

### Extensible Schema (`/src/data/types.ts`)
Design clean TypeScript interfaces that effortlessly scale from 15 forts to 350+:
```ts
type FortType = 'hill' | 'sea' | 'land' | 'forest';
type ConfidenceLevel = 'verified' | 'disputed' | 'tradition';

interface LocalizedText {
  en: string;
  mr: string; // Marathi (Devanagari)
}

interface TimelineEvent {
  year: number;
  displayDate?: string;
  status: 'origin' | 'captured' | 'built' | 'capital' | 'lost' | 'recaptured' | 'battle' | 'milestone';
  title: LocalizedText;
  summary: LocalizedText;
  confidence: ConfidenceLevel;
  sourceNote?: string;
}

interface ArchitecturePoint {
  id: string;
  name: LocalizedText;
  category: 'gate' | 'bastion' | 'water' | 'palace' | 'temple' | 'defense' | 'escape' | 'storage';
  description: LocalizedText;
  coordinates?: [number, number]; // optional [lng, lat] for map pin
  dioramaPosition?: [number, number, number]; // optional [x, y, z] for hero 3D diorama
}

interface FortMedia {
  url: string;
  caption: LocalizedText;
  credit: string;
  license: string;
  isReconstruction?: boolean;
}

interface StoryRoute {
  id: string;
  title: LocalizedText;
  year: number;
  coordinates: [number, number][]; // GeoJSON LineString order [lng, lat]
  beats: {
    progress: number; // 0..1 along route
    title: LocalizedText;
    description: LocalizedText;
    confidence: ConfidenceLevel;
  }[];
}

interface Fort {
  id: string;
  slug: string;
  name: LocalizedText;
  alternateNames?: string[];
  type: FortType;
  region: string;
  district: LocalizedText;
  coordinates: [number, number]; // [lng, lat]
  camera: { pitch: number; bearing: number; zoom: number };
  elevationMeters: number;
  featured: boolean;
  hasDiorama?: boolean;
  timeline: TimelineEvent[];
  activeYearRange: { acquired: number; keyYear: number };
  quickFacts: {
    origin: LocalizedText;
    significance: LocalizedText;
    keyFigures: string[];
  };
  story: {
    shortSummary: LocalizedText;
    when: LocalizedText;
    how: LocalizedText;
    what: LocalizedText;
    deeperReading?: LocalizedText;
  };
  architecture: ArchitecturePoint[];
  trek: {
    baseVillage: LocalizedText;
    difficulty: 'easy' | 'moderate' | 'challenging';
    climbDuration: LocalizedText;
    bestSeason: LocalizedText;
    nearbySlugs: string[];
  };
  media: FortMedia[];
  storyRoute?: StoryRoute;
  sources: { label: string; url?: string; note?: string }[];
}
```

### v1 Fort Roster (15 Iconic Forts — Verify All Coordinates, Elevations & Dates)
1. **Shivneri** (Hill / *Giridurg* — Birthplace, Pune district)
2. **Torna / Prachandagad** (Hill — First major fort captured as a young leader)
3. **Rajgad** (Hill — First long-standing capital for over two decades)
4. **Raigad** (Hill — Coronation capital, **Hero 3D Diorama #1**)
5. **Pratapgad** (Hill — Strategic Javli ridge & 1659 battle, **Story Route**)
6. **Sinhagad / Kondhana** (Hill — 1670 battle, **Story Route**)
7. **Purandar** (Hill — Twin-fort defense & 1665 treaty history)
8. **Panhala** (Hill — Southern bastion & 1660 siege, linked to **Story Route**)
9. **Vishalgad** (Hill — Endpoint of the 1660 Pavan Khind breakout)
10. **Lohagad** (Hill — Treasury/trade-route guardian near Lonavala)
11. **Sindhudurg** (Sea / *Jaldurg* — Naval stronghold on Kurte island, **Hero 3D Diorama #2**)
12. **Vijaydurg** (Sea — Triple-walled naval fortress)
13. **Suvarnadurg** (Sea — Konkan island shipyard/naval fort)
14. **Kolaba** (Sea — Tidal fortress at Alibag)
15. **Chakan / Sangram Durg** (Land / *Bhuikot* — Classic land-fort siege defense)

> **Historical Accuracy Instruction:** Verify exact `[lng, lat]` coordinates (remember MapLibre uses `[longitude, latitude]`, NOT `[lat, lng]`), elevations, and timeline years. Where historians differ (e.g., exact original builders, certain dates like Torna/Sinhagad, or folklore details), **explicitly mark `confidence: "disputed"` or `"tradition"`** and write a respectful, concise `sourceNote`. Never fabricate historical quotes or fake citations.

---

## 7. Tech Stack & Recommended Folder Structure

- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion
- **3D Map:** `maplibre-gl` (real DEM elevation terrain, smooth camera transitions, custom markers, GeoJSON animated route lines)
- **Hero 3D Dioramas:** `three`, `@react-three/fiber`, `@react-three/drei` (dynamically imported with `ssr: false` so initial bundle stays tiny)
- **Icons:** `lucide-react`
- **Passport Card Export:** Pure HTML5 `<canvas>` generator producing a crisp `1080x1920` story card (`PNG`) + `Web Share API` fallback

Suggested structure:
```text
src/
  app/
    layout.tsx              # Fonts (Plus Jakarta Sans, Fraunces, Noto Sans Devanagari), SEO metadata
    page.tsx                # Main atlas entry
    fort/[slug]/page.tsx    # Deep-link route with dynamic Open Graph metadata
  components/
    MapCanvas.tsx           # MapLibre 3D DEM terrain + markers + route animation + Reset View
    TopBar.tsx              # Minimal search, filters, EN/MR toggle, passport counter
    TimelineBar.tsx         # 1630–1680 scrubber + Play tour + Reset View
    WelcomeOverlay.tsx      # 5-second cold-open hook
    FortDrawer.tsx          # Responsive side drawer (desktop) / bottom sheet (mobile)
    DioramaModal.tsx        # Lazy-loaded React Three Fiber viewer (Raigad & Sindhudurg)
    dioramas/
      RaigadDiorama.tsx     # Procedural hill-fort cutaway + animated flag + hotspot pins
      SindhudurgDiorama.tsx # Procedural sea-fort + animated GLSL ocean shader + hotspot pins
    PassportModal.tsx       # Visited forts progress + Canvas PNG share card generator
  data/
    types.ts
    forts.ts                # 15 deeply researched forts (EN + MR)
    tours.ts                # 1630–1680 guided story stops
  lib/
    storage.ts              # localStorage persistence for visited forts + language
    audio.ts                # Lightweight Web Audio ambient wind/ocean generator (opt-in)
    shareCard.ts            # 1080x1920 Passport PNG exporter
```

---

## 8. Performance, Accessibility & Mobile Requirements

- **First Load:** Keep initial JS fast—lazy-load Three.js/R3F dioramas and gallery images.
- **Touch Controls:** Effortless pinch-zoom, single-finger pan, two-finger tilt on mobile; clean bottom-sheet drag/scroll without conflicting with the map.
- **Shareability:** `/fort/[slug]` opens straight into that fort with dynamic `<title>`, description, and Open Graph preview tags so WhatsApp/X links look polished.
- **Keyboard & A11y:** Escape closes drawers/modals; focus states visible; high contrast (`>= 4.5:1`) on all UI text over glass panels.
- **Graceful Degradation:** If WebGL fails or tiles are unreachable, display a crisp fallback card grid/list so 100% of the historical info remains accessible.

---

## 9. Execution Plan & Verification Checklist

Build in clean, verified milestones:
1. Scaffold project dependencies (`maplibre-gl`, `three`, `@react-three/fiber`, `@react-three/drei`, `framer-motion`, `lucide-react`) and fonts.
2. Author the complete, verified **15-fort typed dataset (`EN` + `MR`)** with accurate `[lng, lat]`, elevations, timelines, architecture points, battle routes, trek info, and open-license image attributions/fallbacks.
3. Build the clean **3D MapLibre terrain**, minimal `TopBar`, `TimelineBar`, `WelcomeOverlay`, and `Reset View`.
4. Build the responsive **`FortDrawer`** with all 4 tabs, `confidence` badges, animated **`Watch Story`** route playback, and deep links (`/fort/[slug]`).
5. Build the 2 lazy-loaded procedural **3D Hero Dioramas** (`Raigad` & `Sindhudurg`) with clickable hotspot pins, wind/ocean shaders, and optional muted ambient audio.
6. Build **`PassportModal`** (`Mark Visited` + downloadable PNG share card).
7. Run **TypeScript check, lint, and production build** (`npm run build`), fix every error, and verify:
   - Map renders cleanly with 3D elevation & clickable markers
   - `1630–1680` scrubber and `Play` tour animate smoothly
   - `EN | मराठी` toggle translates all UI & fort content cleanly
   - Clicking `Raigad` and `Sindhudurg` opens interactive 3D dioramas with zero WebGL/console errors
   - Mobile viewport layout is uncluttered and touch-friendly
   - Deep links `/fort/raigad` load directly onto Raigad

Start by inspecting the workspace, scaffolding the project, and building Milestone 1.
