var aoi = ee.FeatureCollection('users/mainakdhanantari1234/coimbatore');

Map.centerObject(aoi, 10);
Map.addLayer(aoi, { color: 'red' }, 'Coimbatore Boundary');

function calculateNDVI(image) {
  var ndvi = image
    .normalizedDifference(['SR_B5', 'SR_B4'])
    .rename('NDVI');

  return ndvi.clip(aoi);
}

var landsat = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .filterBounds(aoi)
  .filterDate('2013-01-01', '2025-12-31')
  .filter(ee.Filter.lt('CLOUD_COVER', 20))
  .map(calculateNDVI);
var meanNDVI = landsat.mean().clip(aoi);
var ndviVis = {
  min: 0.20,
  max: 0.60,
  palette: [
    '#8c510a', // barren / built-up
    '#d8b365', // sparse vegetation
    '#f6e8c3', // moderate
    '#7fbf7b', // good vegetation
    '#1b7837'  // dense vegetation
  ]
};

Map.addLayer(meanNDVI, ndviVis, 'Mean NDVI (2013–2025)');

Map.addLayer(meanNDVI, ndviVis, 'Mean NDVI (2013–2025)');


Map.addLayer(meanNDVI, ndviVis, 'Mean NDVI (2013–2025)');
Export.image.toDrive({
  image: meanNDVI,
  description: 'Mean_NDVI_2013_2025_Coimbatore',
  folder: 'GEE_NDVI',
  fileNamePrefix: 'Mean_NDVI_2013_2025',
  region: aoi.geometry(),
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e13
});
