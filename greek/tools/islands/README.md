# The islands and the map: where the data come from

Made once, on 2026-12-27. The app reads only the finished files: `app/src/ui/ship/portraits.json`, `skylines.json`, `objects.json`, and `app/src/ui/map/greece.json`, `coins.json`. Names, words, facts and the order of the islands are in `content/islands.yaml`; edit them there.

## Run again, no download needed
| Change | Command (in this folder) |
|---|---|
| A drawing in `drawings/` | `node objects.mjs` |
| A coin in `coins/` | `node coins/build.mjs` |
| The map or a portrait in `data/` | `node app.mjs` |

With another folder as argument they write there instead, to compare. On 2026-12-27 all five files came out with the same content as those in the app.

**A new order of the islands** needs new ways and distances: `from-satellite/legs/`, run 1 to 5, then `data/legs.json`, `node app.mjs`, and `nm:` in `islands.yaml`. Steps 2 and 3 are corrections by hand for the present route. An island keeps its id, so nobody loses progress.

## from-satellite/
The scripts as they were run, kept to show how it was done. They need the downloads below (not in the repo), and they have not been run since they were moved here, so expect to fix paths.

1. `wikidata.mjs`: every Greek island, position and area. `getdem.mjs`, `dem.mjs`, `wc.mjs`: heights and land cover.
2. `portraits/`: coast, heights and area of each island. `sky.mjs`: its skyline from the sea, heights drawn three times.
3. `ne.mjs`, `mapgrid.mjs`, `mapshape.mjs`: regions, neighbours, lakes, rivers, relief. `towns/`: towns and people. `legs/`: the ship's way over water. `far.mjs`: the coast beside Kastellorizo.

## Sources and what they ask for
| Data | Source | Terms |
|---|---|---|
| Heights and coasts | Copernicus DEM GLO-30 and GLO-90 | credit and no-liability line, word for word in the app |
| Coast of Spinalonga and Donousa | ESA WorldCover 2021 | CC BY 4.0, credit in the app |
| Heights of Donousa (missing in Copernicus) | NASA SRTM through Terrain Tiles | credit in the app |
| Regions, lakes, rivers | Natural Earth | public domain |
| Positions | Wikidata | CC0 |
| Towns, people, area of the regions | Wikipedia (2021 census; ELSTAT 2024) | facts only |
| Coins | Head, *Historia Numorum* (1911) | drawn for the app, see `coins/COINS.md` |

The credits are in the app under Inställningar, "Kartan och öarna".

## How exact it is
- Tops: compared with Wikipedia for about 90 islands. Nearly all are within 15 m; Limnos, Paros and Kalymnos differ by 25 to 85 m. Areas are 1 to 3 % below the official ones. So the app rounds and says "ca".
- Each fact was read on one page, named in `source:`, mostly Wikipedia. The object words were looked up in Greek Wiktionary and Wikipedia. No Greek speaker has read them.
