var aoi = ee.FeatureCollection('users/mainakdhanantari1234/coimbatore');

Map.centerObject(aoi, 10);
Map.addLayer(aoi, { color: 'red' }, 'Coimbatore Boundary');
function calculateLST(image) {
  var lst = image.select('ST_B10')
    .multiply(0.00341802)
    .add(149.0)
    .subtract(273.15);
  return lst.clip(aoi);
}


// =====================================
// 3. LOOP THROUGH YEARS (2013–2025)
//    EXCLUDING 2019
// =====================================
var startYear = 2013;
var endYear = 2025;

for (var year = startYear; year <= endYear; year++) {

  // Skip 2019 (already exported)
  if (year === 2019) {
    continue;
  }

  // Choose Landsat collection
  var collection;
  if (year <= 2021) {
    collection = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2');
  } else {
    collection = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2');
  }

  // Filter data
  var yearlyCollection = collection
    .filterBounds(aoi)
    .filterDate(year + '-01-01', year + '-12-31');

  // Create annual LST composite
  var lstYear = yearlyCollection
    .map(calculateLST)
    .median();

  // Export to Google Drive
  Export.image.toDrive({
    image: lstYear,
    description: 'LST_Coimbatore_' + year,
    folder: 'GEE_LST',
    fileNamePrefix: 'LST_' + year,
    region: aoi.geometry(),
    scale: 30,
    crs: 'EPSG:4326',
    maxPixels: 1e13
  });
}