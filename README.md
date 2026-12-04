# Chasing Cold: The Future of Skiing in North Carolina

**GHY 4812 Web Mapping: Final Project. Joshua Turner, Fall 2026**

An interactive web map that goes with Josh Sullivan's WUNC News story,
["The future of ski in NC: Resorts battle warmer temperatures as industry adjusts to new reality"](https://www.wunc.org/sports/2023-01-24/future-ski-nc-resorts-warmer-temperatures-industry-reality) (January 24, 2023).

The article explains that North Carolina's ski areas survive on short windows of cold weather and expensive snowmaking, but it never shows *where* winters are warming. This map does. It shades every North Carolina county by its winter temperature anomaly (how much warmer or colder than normal it was) and places the state's six ski areas on top as proportional symbols sized by summit elevation.

## Features
- **Choropleth:** all 100 NC counties shaded by their December–February temperature anomaly compared with the 1991–2020 normal, using a 9-class diverging blue-to-red (ColorBrewer RdBu) scheme centered on "normal."
- **Winter selector:** a dropdown and slider switch between 12 winters (2014–15 to 2025–26). The default is 2022–23, the season covered in the article.
- **Hover:** shows a county's name, anomaly, average winter temperature, and normal.
- **Ski areas:** Beech Mountain, Sugar Mountain, Cataloochee, Hatley Pointe (formerly Wolf Ridge), Appalachian Ski Mountain, and Sapphire Valley, sized by summit elevation. Click one, or pick it from the side panel, to zoom in and see its elevation, vertical drop, trail count, website, and its county's anomaly for the selected winter.
- **Layer control, legend, intro panel, and footer** with data sources.

## Data sources
| Data | Source |
|---|---|
| County winter temperatures and anomalies (Dec–Feb, 1991–2020 base period) | [NOAA NCEI Climate at a Glance](https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/county/time-series) |
| NC county boundaries (generalized cartographic boundaries, 1:500k) | [U.S. Census Bureau](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html) via TIGERweb |
| Ski area locations | [OpenStreetMap](https://www.openstreetmap.org) / [OpenSkiMap](https://openskimap.org) (`landuse=winter_sports`) |
| Elevation, vertical drop, trails | Resort websites and [OnTheSnow](https://www.onthesnow.com) |
| Basemap | Esri World Shaded Relief |

## Libraries
[Leaflet 1.9](https://leafletjs.com), [Bootstrap 5](https://getbootstrap.com), [jQuery](https://jquery.com), and [Google Fonts](https://fonts.google.com) (Oswald and Source Sans 3).

## Files
```
index.html                      page layout (Bootstrap)
css/style.css                   winter color theme and map styling
js/main.js                      map, choropleth, symbols, interactions
data/nc_counties_winter.geojson counties joined with NOAA anomalies (a2015–a2026 = anomaly, t2015–t2026 = avg temp)
data/ski_areas.geojson          six ski areas with attributes
```

## Notes
- "Winter" means meteorological winter (December–February), which is how NOAA reports it. It closely matches the late-November to early-March ski season.
- County averages can't capture conditions at a single summit, so a 5,500 ft peak and the valley below it share one value.
