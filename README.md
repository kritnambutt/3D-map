# 3D Map

A 3D map of real places in Thailand that runs in the browser. Pick a place, walk around inside it, or fly through it with a drone.

v0.7 covers two areas. The app opens on a map: choose an area from the list first, then the building or spot you want to enter. The app's interface is in Thai, so this README gives the Thai button names in brackets where they help.

## Rajamangala National Stadium and surroundings (Hua Mak, Bangkok)

1. **Rajamangala National Stadium**: walkable up to the third tier of the stands
2. **Indoor Stadium Huamark**: pleated canopy, mesh petals, and two tiers of seating inside
3. **SAT Swimming Pool** (Sports Authority of Thailand): arched truss roof, 50 m pool, diving platforms, and the training pool on the west side

Buildings with a medium level of detail: the athletes' dormitory, velodrome, indoor training hall, boxing association, the plaza in front of the Indoor Stadium, and the beach soccer pitch.

## IMPACT Muang Thong Thani

1. **Arena**: 4 floors, backstage, and seating by zone (59 zones in the booking file). Switch between the 11,695-seat concert, the 12,112-seat concert, and badminton
2. **Challenger 1-3**: the halls, Jupiter, Royal Jubilee, and the parking under the halls. Layouts for Motor Expo, Motor Show, and THAIFEX
3. **Halls 5-12**: the Phoenix, Venus, and Amber rooms. Layouts for the Baan Lae Suan Fair and THAIFEX
4. **Forum (Hall 4)**: banquet halls, Grand Diamond Ballroom, P2 parking building, and the Novotel (exterior only). THAIFEX layout
5. **The Portal**: 4 floors
6. **Cosmo Bazaar**: 2 floors of shops and 5 floors of parking
7. **Outlet Square and Cosmo Walk**
8. **P3 parking building and P5 parking lot**

**Floor plans** (แปลน): every place in both areas has a plan for each floor, showing rooms, toilets, fire stairs, escalators, and entrances. Tap a room to go and stand there. Dashed outlines mark estimates. Halls that host events have buttons to switch the event layout.

**Walking into an event**: tap an event name, such as Motor Expo 2026 or บ้านและสวนแฟร์ (Baan Lae Suan Fair), to go straight into the hall. What is inside changes with the event. If you are already standing in the hall, you stay where you are and only the event changes.

**Cars you can open up** (Motor Expo 2026 and Motor Show 2026): 202 car models and 6 motorcycle shapes. Each car is built from the inside out: frame, suspension, engine or motors, battery, axles, and cabin first, then a body skin that can be swapped. Tap a car to open its doors, lift the skin off the skeleton, test the suspension, change the colour, or fit the skin of another model on the same platform. There are no people in the halls.

**Movement**: the camera sways with each step while you walk (it stays still if your device asks for reduced motion). Flags, banners, and leaves move in the wind.

**Minimap**: while you walk or fly the drone, a small map stays in the top right corner. The red arrow shows where you are and which way you face, and the text below it names the zone or room. Tap the map, or press M, to open the full-screen plan, then tap a booth to go and stand there. Outdoors it shows the streets, and tapping it zooms in or out.

## Running it

The code on GitHub does not include `dist/`, so build it once first. You need Node.js 20 or later:

```
npm install
npm run build
```

Then double-click `dist/index.html`. It works on phones and computers and needs no server. Click a pin to choose a place.

Files that are not on GitHub:
- `dist/` and `export/**/*.glb` can be rebuilt with `npm run build`, `node tools/export.mjs`, and `node tools/assets.mjs`
- `refs/` contains images from Google, so it is kept on the local machine only

### Controls

| | On screen (finger or mouse) | Keyboard |
|---|---|---|
| Move forward, back, left, right | Left joystick | W S A D or arrow keys |
| Drone up / down | Hold ขึ้น (up) / ลง (down) | E / Q |
| Look around | Drag on the view | Drag with the mouse |
| Speed | เร็ว (drone speed) or วิ่ง (run) | Shift, mouse wheel (drone) |
| Open or close the full-screen plan | Tap the minimap | M |
| Open or close a car (in the motor shows) | Tap the car | F (the car at the centre of the screen), then 1-4 for the card's buttons |

The drone always moves forward horizontally. Its height changes only with the up and down buttons, and it can fly through the models.

## Files

`<slug>` is the name of a place, such as `impact-arena`. `<area>` is `hua-mak` or `muang-thong`.

| Path | What it is |
|---|---|
| `dist/index.html` + `dist/map/` | The finished web page. Keep the two together (`map/` holds the images for the opening map) |
| `dist/assets.html` | The asset library page: view parts and cars one at a time, toggle their layers, and save as GLB |
| `export/assets/` | Individual assets as GLB, with an `index.json` |
| `export/*.glb` | A model of each place for Blender or a game engine (seats use the EXT_mesh_gpu_instancing extension) |
| `export/vehicles/<model>.glb` | A car as a tree of parts (wheels, knuckles, dampers, doors, engine, skin) with pivots in the right place, named materials, physics values, and 4 animations: OpenDoors, Steer, Suspension, Drive. Rebuild with `node tools/export-cars.mjs [model ...\|all]` |
| `export/vehicles/vehicles.json` | Dimensions and physics values of all 202 cars |
| `export/seats.json` | Rajamangala seating: 51,437 seats with zone, row, number, and coordinates |
| `export/arena-seats.json` | The two IMPACT Arena seating layouts: zones, counts, rows, entrances, and coordinates for every seat, ready for a future booking system. Rebuild with `node tools/arena-seats.mjs` |
| `src/places.js` | The list of places on the map. Add new places here |
| `src/areas.js` | The list of areas. Add new areas here |
| `src/area.js` | Assembles a whole area, for both the web page and the light bake |
| `src/places/<slug>/spec.js` | Each building's dimensions and where they come from (`SOURCES`) |
| `src/places/<slug>/model.js` | Builds the model (`build`), the floors and walls for walking (`solids`), and the viewpoints (`SPOTS`) |
| `src/spec.js`, `src/bowl.js`, `src/stadium.js` | Rajamangala National Stadium |
| `src/places/hua-mak-rooms.js` | Rooms and floor plans of the three Hua Mak places |
| `src/places/hua-mak-around.js`, `src/context.js` | Surrounding buildings, plazas, roads, and trees |
| `src/places/impact-mats.js`, `src/places/impact-parts.js` | Materials and parts shared by the IMPACT buildings |
| `src/places/impact-arena/seating.js` | Arena zone names, rows, and seat positions (does not depend on Three.js) |
| `src/places/impact-motorexpo.js` | Motor Expo 2026 booth layout |
| `src/places/impact-brands.js` | Booth style and car list of each brand at both motor shows |
| `src/vehicles/` | The vehicle system: `models.js` (dimensions), `chassis.js` (skeleton), `shape.js` and `skin.js` (body), `rig.js` (moving parts and driving physics), `glb.js` (export), `bikes.js` (motorcycles). See `docs/vehicles.md`, in Thai |
| `src/struct.js`, `src/plan.js` | Helpers for multi-floor buildings, and the floor plan screen |
| `src/minimap.js` | The minimap for walking and flying. `whereIn` tells which floor, room, and zone you are in |
| `src/landing.js`, `data/map/` | The opening map, where a place must be chosen from the list first. Rebuild the area images with `node tools/landing.cjs` |
| `src/pad.js` | On-screen joystick and buttons |
| `src/assets/` | Asset library: trees, buildings, street props, interior props, and surface materials (see `docs/assets.md`, in Thai) |
| `src/look/` | Light, shadow, sky, surface mapping, show lighting (`fair.js`), and floor reflections (`mirror.js`) |
| `data/skins/` | Downsized surface textures from Meshy |
| `data/<area>.light.bin` | Precomputed sky light and bounce light |
| `data/<area>.osm.json` | Building and road outlines from OpenStreetMap |
| `data/hua-mak.extra.json` | Extra outlines measured from aerial images |
| `plans/` | Survey notes and dimensions of each place |
| `refs/` | Boards comparing real photos with the models (local only) |

### Tests

| Script | What it checks |
|---|---|
| `tools/ui.cjs` | Buttons and viewpoints |
| `tools/touch.cjs` | Finger controls on a phone |
| `tools/list.cjs` | The lists of areas and buildings, floor plans, and event layouts |
| `tools/check-plan.mjs` | Every spot on the floor plans can be stood on |
| `tools/walkplace.mjs` | Which parts can be reached on foot |
| `tools/view.cjs` | Takes pictures of the model |
| `tools/stand.cjs` | Puts the camera at the same coordinates as a Street View shot |
| `tools/compare-board.py` | Makes a board comparing the real place with the model |

## Editing and rebuilding

Run `npm install`, then `npm run build`. For the GLB files, run `node tools/export.mjs [slug ...]`, `node tools/assets.mjs`, and `node tools/export-cars.mjs`, which need Playwright.

After moving or adding a building, recompute the light before building: `node tools/bake.mjs <area> <python>`. Python needs `embreex` and `numpy`, and it takes about 4 minutes. Otherwise the soft shadows and bounce light stay in the old positions.

## Accuracy

### IMPACT Muang Thong Thani

- Building outlines come from OSM. Hall sizes, door counts, and room names come from the facility guides and plans on impact.co.th. Most heights are estimated from Street View, to about ±15%.
- The Forum and The Portal plans are published only as angled drawings, so the sizes of their smaller rooms are estimates.
- No plans are published for Cosmo Bazaar, Outlet Square, Cosmo Walk, P2, or P3. Their interiors are entirely estimated.
- The Motor Show and Baan Lae Suan layouts were read from published booth plans. For THAIFEX, only which hall holds which category is known, and the booth positions are our own arrangement. Brand names on booths are plain text, not logos.
- Motor Expo 2026 (Challenger 1-3) was read from the booth plan published on autolifethailand.tv and compared with a walkthrough video. Booths whose names could not be read use their booth codes. Floors, stages, screens, and light rigs follow the style seen in the video, but the details are our own.
- Cars: length, width, height, and wheelbase come from published figures for 177 models. For the other 25 they are estimates, and the car's card says so. Body shapes are modelled by hand to resemble each car and are not manufacturer CAD. Physics values are estimates by vehicle type.
- Which cars are on show: headline models come from news and video of each event. The rest are models sold in Thailand, added to fill the booths. Parking positions inside the booths are our own arrangement. Motorcycles are 6 generic shapes, not real models.
- Hall scale: the model's three halls are 459 m long, as in the IMPACT facility guide. The building outline in OpenStreetMap measures 460 m.
- Arena seating: zone names, seats per zone, row letters, aisles, and the floor seating layout come from page 6 of the Facility Guide (27 Aug 2025). Seats per row, seat numbers, and the block names F1-F8 are the model's own values. Check them against the real ticketing plan before using them for booking.
- Opening map image: Copernicus Sentinel-2, 1 Dec 2025. District label positions are approximate.
- The Arena's second-floor suites (A3-A8) are not modelled yet. The Novotel and the surrounding buildings cannot be entered.
- Section 2 of each `plans/<slug>.survey.md` (in Thai) lists the sides that have not been checked in Street View.

### Hua Mak

- The rooms in all three floor plans are estimated arrangements. No published plans were found.
- Outlines were measured from aerial images and OSM, to about ±3 m.
- All building heights are estimated from photos, to about ±15%. No real building plans are available yet.
- The number of Rajamangala seats is calculated from the size of the stands, not from a real seating plan. Sources give 49,722 to 51,522 seats. Zone codes are provisional.
- The concourses under the stands, internal stairs, pitch access, and the large south and west stairs were designed by us to make the stadium walkable. There are no reference images for them yet.
- Indoor Stadium: the exterior shape and ceiling were compared with photos, but the stand sizes, entrances, tunnels, and court direction are estimates. The model has 7,787 seats (sources give 6,000-8,000).
- Swimming pool: the 50 × 25 m, 10-lane competition pool comes from a plan in a 2023 news report. The pool position, number of seating rows (2,620 seats, while the news report says 3,000), and diving pool size are estimates.
- The wings of the athletes' dormitory are arranged approximately.

### Both areas

- Most surrounding building heights are estimated from the building type. Their appearance is chosen from the OSM type and does not copy each real facade.
- Trees, cars, lamp posts, signs, and food stalls are placed by rule, not at their real individual positions.
- Buildings beyond about 500 m are random boxes that fill the skyline, not real buildings.
- The sun is set to about 9:30 in the morning.
- Emblems on signs are simplified circles, not copies of the real ones.

## Credits

- **Opening map satellite image**: contains modified Copernicus Sentinel data 2025
- **Surface textures**: [Meshy free texture library](https://www.meshy.ai/textures), sourced from ambientCG and others, CC0 1.0
- **Building and road outlines**: © OpenStreetMap contributors (ODbL 1.0)
- **Reference photos**: Wikimedia Commons, credited in `refs/compare-board.jpg`, plus "Outside view of Hua Mak Indoor Stadium (2026)", "Indoor Stadium Huamark on July 2, 2023", and "Dormitory in Sports Authority of Thailand Complex Bangkok (2026)"
- **Facility guides, plans, and booth layouts**: impact.co.th, autolifethailand.tv, baanlaesuan.com, and thaifex-anuga.com, used only to read sizes and positions
- **Vehicle structure and field names**: based on [Vehicle Fundamentals](https://vehicle-fundamentals.prototypeeverything.com/) (code under MIT-0). All geometry here is our own
- **Car dimensions**: Wikipedia articles of each model
- **Motor show research**: motorexpo.co.th, autolifethailand.tv, autospinn.com, and thaidata.co.th, used only for reference
- **Google Maps**: used only for visual reference and measuring proportions. No Google images are in the models or the web page
