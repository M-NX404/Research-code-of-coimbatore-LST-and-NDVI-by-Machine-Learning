// =====================================
// 1. AREA OF INTEREST (AOI)
// =====================================
var aoi = ee.FeatureCollection('users/mainakdhanantari1234/coimbatore');

Map.centerObject(aoi, 10);
Map.addLayer(aoi, { color: 'red' }, 'Coimbatore City');


// =====================================
// 2. LST FUNCTION (LANDSAT L2, °C)
// =====================================
function calculateLST(image) {
  var lst = image.select('ST_B10')
    .multiply(0.00341802)
    .add(149.0)
    .subtract(273.15);

  return lst.clip(aoi)
    .copyProperties(image, ['system:time_start']);
}


// =====================================
// 3. VISUALIZATION PARAMETERS
// =====================================
var lstVis = {
  min: 25,
  max: 42,
  palette: [
    '040274',  // very cool
    '2c7bb6',
    'abd9e9',
    'ffffbf',
    'fdae61',
    'd7191c'   // very hot
  ]
};


// =====================================
// 4. YEAR LIST (2013–2025)
// =====================================
var years = ee.List.sequence(2013, 2025);


// =====================================
// 5. BUILD ANNUAL LST IMAGE COLLECTION
// =====================================
var annualLST = ee.ImageCollection(
  years.map(function (year) {
    year = ee.Number(year);

    var collection = ee.ImageCollection(
      ee.Algorithms.If(
        year.lte(2021),
        ee.ImageCollection('LANDSAT/LC08/C02/T1_L2'),
        ee.ImageCollection('LANDSAT/LC09/C02/T1_L2')
      )
    )
      .filterBounds(aoi)
      .filterDate(
        ee.Date.fromYMD(year, 1, 1),
        ee.Date.fromYMD(year, 12, 31)
      )
      .map(calculateLST);

    var annualImage = collection.median()
      .set('year', year)
      .set('system:time_start', ee.Date.fromYMD(year, 6, 1).millis());

    return annualImage;
  })
);


// =====================================
// 6. DISPLAY ONE SAMPLE YEAR (2019)
// =====================================
var lst2019 = annualLST.filter(ee.Filter.eq('year', 2019)).first();
Map.addLayer(lst2019, lstVis, 'LST 2019 (°C)');


// =====================================
// 7. MEAN LST (2013–2025)
// =====================================
var meanLST = annualLST.mean().clip(aoi);
Map.addLayer(meanLST, lstVis, 'Mean LST (2013–2025)');


// =====================================
// 8. EXPORT MEAN LST
// =====================================
Export.image.toDrive({
  image: meanLST,
  description: 'Mean_LST_2013_2025_Coimbatore',
  folder: 'GEE_LST',
  fileNamePrefix: 'Mean_LST_2013_2025',
  region: aoi.geometry(),
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e13
});


// =====================================
// 9. EXPORT EACH YEAR SEPARATELY
// =====================================
years.evaluate(function (yearList) {
  yearList.forEach(function (year) {
    var img = annualLST.filter(ee.Filter.eq('year', year)).first();

    Export.image.toDrive({
      image: img,
      description: 'LST_Coimbatore_' + year,
      folder: 'GEE_LST',
      fileNamePrefix: 'LST_' + year,
      region: aoi.geometry(),
      scale: 30,
      crs: 'EPSG:4326',
      maxPixels: 1e13
    });
  });
});