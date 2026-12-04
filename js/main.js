// Chasing Cold: NC ski resorts and winter temperature anomalies
// GHY 4812 Web Mapping final project

// ---------------------------------------------------------------
// 1. Map object and basemap
// ---------------------------------------------------------------
var ncBounds = [[33.75, -84.4], [36.65, -75.4]];
var map = L.map('map', { minZoom: 5, maxZoom: 13, zoomSnap: 0.25 }).fitBounds(ncBounds);

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 13,
  attribution: 'Basemap &copy; Esri'
}).addTo(map);

// Panes so the ski areas always draw above the counties
map.createPane('resortPane');
map.getPane('resortPane').style.zIndex = 650;

// ---------------------------------------------------------------
// 2. Winters available (key = year the winter ends, e.g. 2023 = Dec 2022 to Feb 2023)
// ---------------------------------------------------------------
var FIRST = 2015, LAST = 2026, ARTICLE_WINTER = 2023;
var currentWinter = ARTICLE_WINTER;

function winterLabel(y) {
  return (y - 1) + '–' + String(y).slice(2);
}

// ---------------------------------------------------------------
// 3. Diverging color scheme (ColorBrewer RdBu, 9 classes) centered on 0 = normal
// ---------------------------------------------------------------
var breaks = [-4, -3, -2, -1, 1, 2, 3, 4];
var colors = ['#2166ac', '#4393c3', '#92c5de', '#d1e5f0', '#f7f7f7', '#fddbc7', '#f4a582', '#d6604d', '#b2182b'];
var classLabels = ['Below −4°F', '−4 to −3°F', '−3 to −2°F', '−2 to −1°F', 'Near normal (±1°F)',
                   '+1 to +2°F', '+2 to +3°F', '+3 to +4°F', 'Above +4°F'];

function getColor(d) {
  if (d === null || d === undefined) return '#cccccc';
  for (var i = 0; i < breaks.length; i++) {
    if (d < breaks[i]) return colors[i];
  }
  return colors[colors.length - 1];
}

function fmt(d) {
  if (d === null || d === undefined) return 'n/a';
  return (d > 0 ? '+' : '') + d.toFixed(1) + '°F';
}

function describe(d) {
  if (d >= 1) return 'warmer than normal';
  if (d <= -1) return 'colder than normal';
  return 'near normal';
}

// ---------------------------------------------------------------
// 4. County choropleth with hover interaction
// ---------------------------------------------------------------
var counties = null;
var countyByName = {};

function countyStyle(feature) {
  return {
    weight: 0.8,
    color: '#5b6b7b',
    opacity: 1,
    fillOpacity: 0.72,
    fillColor: getColor(feature.properties['a' + currentWinter])
  };
}

// info box (top right), same idea as the course template
var info = L.control({ position: 'topleft' });
info.onAdd = function () {
  this._div = L.DomUtil.create('div', 'info');
  this.update();
  return this._div;
};
info.update = function (p) {
  if (!p) {
    this._div.innerHTML = '<h4>Winter ' + winterLabel(currentWinter) + '</h4>Hover over a county';
    return;
  }
  var a = p['a' + currentWinter];
  this._div.innerHTML = '<h4>Winter ' + winterLabel(currentWinter) + '</h4>' +
    '<b>' + p.name + '</b><br>' +
    'Anomaly: <b>' + fmt(a) + '</b> (' + describe(a) + ')<br>' +
    'Avg Dec–Feb temp: ' + p['t' + currentWinter] + '°F<br>' +
    '1991–2020 normal: ' + p.normal + '°F';
};
info.addTo(map);

function highlightFeature(e) {
  var layer = e.target;
  layer.setStyle({ weight: 3, color: '#0e1f33', fillOpacity: 0.85 });
  layer.bringToFront();
  info.update(layer.feature.properties);
}

function resetHighlight(e) {
  counties.resetStyle(e.target);
  info.update();
}

function onEachCounty(feature, layer) {
  countyByName[feature.properties.name.replace(' County', '')] = feature.properties;
  layer.on({ mouseover: highlightFeature, mouseout: resetHighlight });
}

// ---------------------------------------------------------------
// 5. Ski areas as proportional symbols sized by summit elevation
// ---------------------------------------------------------------
var resorts = null;
var resortLayers = {};

// Symbols are scaled from a 3,000 ft baseline so differences between
// 3,400 ft and 5,500 ft summits are visible (see legend).
function getRadius(summit) {
  return 6 + (summit - 3000) / 2500 * 16;
}

function resortStyle(feature) {
  return {
    pane: 'resortPane',
    radius: getRadius(feature.properties.summit),
    fillColor: '#ffffff',
    fillOpacity: 0.9,
    color: '#0e1f33',
    weight: 2.5
  };
}

function showResort(p, layer) {
  $('.resort-btn').removeClass('active');
  $('.resort-btn[data-name="' + p.name + '"]').addClass('active');

  var c = countyByName[p.county];
  var a = c ? c['a' + currentWinter] : null;

  var html =
    '<h2>' + p.name + '</h2>' +
    '<p class="small mb-1">' + p.county + ' County</p>' +
    '<div class="stat-grid">' +
      '<div class="stat"><span class="v">' + p.summit.toLocaleString() + ' ft</span><span class="l">Summit elevation</span></div>' +
      '<div class="stat"><span class="v">' + p.vertical.toLocaleString() + ' ft</span><span class="l">Vertical drop</span></div>' +
      '<div class="stat"><span class="v">' + p.trails + '</span><span class="l">Trails</span></div>' +
      '<div class="stat"><span class="v">' + fmt(a) + '</span><span class="l">' + p.county + ' Co. anomaly, ' + winterLabel(currentWinter) + '</span></div>' +
    '</div>' +
    '<p>' + p.note + '</p>' +
    '<p class="small">In winter ' + winterLabel(currentWinter) + ', ' + p.county + ' County was <span class="anom-badge" style="background:' +
      getColor(a) + ';color:' + (Math.abs(a) > 3 ? '#fff' : '#1b2a3a') + '">' + fmt(a) + '</span> ' + describe(a) + '.</p>' +
    '<a class="btn btn-light btn-sm" href="' + p.website + '" target="_blank" rel="noopener">Resort website &rarr;</a>' +
    '<button id="back-btn" class="btn btn-outline-light btn-sm ms-2">Back to all resorts</button>';

  $('#resort-panel').html(html);
  $('#back-btn').on('click', function () {
    resetPanel();
    map.flyToBounds(ncBounds, { duration: 1 });
  });

  // highlight the selected resort symbol
  resorts.setStyle(function (f) { return { fillColor: '#ffffff', weight: 2.5 }; });
  layer.setStyle({ fillColor: '#ffd84d', weight: 3.5 });

  map.flyTo(layer.getLatLng(), 10, { duration: 1.2 });
  selectedResort = p;
}

var selectedResort = null;
var panelStart = null;

function resetPanel() {
  selectedResort = null;
  resorts.setStyle({ fillColor: '#ffffff', weight: 2.5 });
  $('#resort-panel').html(panelStart);
  bindResortButtons();
}

function bindResortButtons() {
  $('.resort-btn').on('click', function () {
    var name = $(this).data('name');
    var layer = resortLayers[name];
    showResort(layer.feature.properties, layer);
  });
}

function onEachResort(feature, layer) {
  var p = feature.properties;
  resortLayers[p.name] = layer;
  layer.bindTooltip('<b>' + p.name + '</b><br>Summit ' + p.summit.toLocaleString() + ' ft', { direction: 'top', offset: [0, -8] });
  layer.on('click', function () { showResort(p, layer); });
}

// ---------------------------------------------------------------
// 6. Legend (colors + symbol sizes)
// ---------------------------------------------------------------
var legend = L.control({ position: 'bottomright' });
legend.onAdd = function () {
  this._div = L.DomUtil.create('div', 'legend');
  this.update();
  return this._div;
};
legend.update = function () {
  var html = '<h4>Winter temp vs. normal</h4>';
  for (var i = colors.length - 1; i >= 0; i--) {
    html += '<i style="background:' + colors[i] + '"></i> ' + classLabels[i] + '<br>';
  }
  html += '<h4 style="margin-top:8px">Ski area summit</h4><div class="sym-row">';
  [3500, 4500, 5500].forEach(function (s) {
    var d = getRadius(s) * 2;
    html += '<div class="sym"><span class="c" style="width:' + d + 'px;height:' + d + 'px"></span>' + s.toLocaleString() + ' ft</div>';
  });
  html += '</div>';
  this._div.innerHTML = html;
};
legend.addTo(map);

// ---------------------------------------------------------------
// 7. Winter selector (dropdown + slider kept in sync)
// ---------------------------------------------------------------
var statewideAvg = {};

function setWinter(y) {
  currentWinter = +y;
  $('#winter-select').val(currentWinter);
  $('#winter-slider').val(currentWinter);
  if (counties) counties.setStyle(countyStyle);
  info.update();

  var avg = statewideAvg[currentWinter];
  var txt = 'Statewide, the average county was <b>' + fmt(avg) + '</b> ' + describe(avg) + ' in winter ' + winterLabel(currentWinter) + '.';
  if (currentWinter === ARTICLE_WINTER) txt += ' <em>This is the winter the WUNC article was written in.</em>';
  $('#winter-summary').html(txt);

  if (selectedResort) showResortStatsOnly();
}

// refresh the side panel numbers without moving the map
function showResortStatsOnly() {
  var layer = resortLayers[selectedResort.name];
  var center = map.getCenter(), zoom = map.getZoom();
  showResort(selectedResort, layer);
  map.stop();
  map.setView(center, zoom, { animate: false });
}

for (var y = LAST; y >= FIRST; y--) {
  $('#winter-select').append('<option value="' + y + '">Winter ' + winterLabel(y) +
    (y === ARTICLE_WINTER ? ' (article)' : '') + '</option>');
}
$('#winter-select').on('change', function () { setWinter(this.value); });
$('#winter-slider').on('input', function () { setWinter(this.value); });

// ---------------------------------------------------------------
// 8. Load the data, then add layers and the layer control
// ---------------------------------------------------------------
$.when(
  $.getJSON('data/nc_counties_winter.geojson'),
  $.getJSON('data/ski_areas.geojson')
).done(function (countyRes, resortRes) {
  var countyData = countyRes[0];
  var resortData = resortRes[0];

  // statewide average anomaly for each winter
  for (var y = FIRST; y <= LAST; y++) {
    var sum = 0, n = 0;
    countyData.features.forEach(function (f) {
      var v = f.properties['a' + y];
      if (v !== null && v !== undefined) { sum += v; n++; }
    });
    statewideAvg[y] = sum / n;
  }

  counties = L.geoJSON(countyData, { style: countyStyle, onEachFeature: onEachCounty }).addTo(map);

  // draw the biggest symbols first so small ones stay clickable on top
  resortData.features.sort(function (a, b) { return b.properties.summit - a.properties.summit; });
  resorts = L.geoJSON(resortData, {
    pointToLayer: function (feature, latlng) { return L.circleMarker(latlng, resortStyle(feature)); },
    onEachFeature: onEachResort
  }).addTo(map);

  // resort buttons in the side panel (sorted by elevation)
  resortData.features.forEach(function (f) {
    var p = f.properties;
    $('#resort-list').append('<button class="btn btn-sm resort-btn" data-name="' + p.name + '">' +
      p.name + ' <span class="float-end">' + p.summit.toLocaleString() + ' ft</span></button>');
  });
  panelStart = $('#resort-panel').html();
  bindResortButtons();

  L.control.layers(null, {
    'Winter temperature anomaly': counties,
    'Ski areas': resorts
  }, { collapsed: false, position: 'topright' }).addTo(map);

  setWinter(ARTICLE_WINTER);
}).fail(function () {
  $('#map').html('<p style="padding:1rem;color:#000">Could not load the map data. If you opened this file directly, run it from a web server or GitHub Pages.</p>');
});

// Attribution for data
map.attributionControl.addAttribution('Climate data: NOAA NCEI | Boundaries: U.S. Census | Ski areas: &copy; OpenStreetMap contributors');
