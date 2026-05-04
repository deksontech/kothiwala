const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const requiredJson = [
  'properties.json',
  'builders.json',
  'enquiries.json',
  'partner-submissions.json',
  'settings.json'
];

function readJson(fileName) {
  return JSON.parse(fs.readFileSync(path.join(root, 'data', fileName), 'utf8'));
}

function isLocalAsset(value) {
  return typeof value === 'string' && value.startsWith('/');
}

function localAssetExists(value) {
  return fs.existsSync(path.join(root, 'public', value.replace(/^\//, '')));
}

function collectPropertyAssets(property) {
  const assets = [];
  if (property.heroImage) assets.push([`${property.slug}.heroImage`, property.heroImage]);
  (property.gallery || []).forEach((image, index) => assets.push([`${property.slug}.gallery[${index}]`, image]));
  (property.floorPlanImages || []).forEach((item, index) => assets.push([`${property.slug}.floorPlanImages[${index}]`, item.image]));
  if (property.mapAssets) {
    Object.entries(property.mapAssets).forEach(([key, item]) => assets.push([`${property.slug}.mapAssets.${key}`, item && item.image]));
  }
  return assets;
}

const issues = [];

for (const fileName of requiredJson) {
  try {
    readJson(fileName);
  } catch (error) {
    issues.push(`${fileName} is not valid JSON: ${error.message}`);
  }
}

const properties = readJson('properties.json');
const builders = readJson('builders.json');
const settings = readJson('settings.json');
const slugs = new Set();
const requiredPropertyFields = ['slug', 'title', 'builder', 'city', 'locality', 'propertyType', 'status', 'heroImage', 'metaTitle', 'metaDescription'];

properties.forEach(property => {
  requiredPropertyFields.forEach(field => {
    if (!property[field]) issues.push(`${property.slug || property.id}: missing ${field}`);
  });
  if (slugs.has(property.slug)) issues.push(`${property.slug}: duplicate property slug`);
  slugs.add(property.slug);
  if (!property.reraNumber) issues.push(`${property.slug}: missing RERA field`);
  if (!property.priceLabel && !property.priceMin) issues.push(`${property.slug}: missing price field`);
  if (!Array.isArray(property.configurations) || !property.configurations.length) issues.push(`${property.slug}: missing configurations`);
  collectPropertyAssets(property).forEach(([label, asset]) => {
    if (isLocalAsset(asset) && !localAssetExists(asset)) issues.push(`${label}: missing local asset ${asset}`);
  });
});

builders.forEach(builder => {
  if (!builder.slug || !builder.name) issues.push(`builder ${builder.id || '(unknown)'}: missing slug or name`);
  if (isLocalAsset(builder.logo) && !localAssetExists(builder.logo)) issues.push(`${builder.slug}: missing logo ${builder.logo}`);
});

['public/css/styles.min.css', 'public/js/main.min.js'].forEach(fileName => {
  if (!fs.existsSync(path.join(root, fileName))) issues.push(`${fileName} missing. Run npm run build.`);
});

console.log(`Properties: ${properties.length}`);
console.log(`Builders: ${builders.length}`);
console.log(`Maintenance mode saved: ${settings.maintenanceMode === true ? 'on' : 'off'}`);

if (issues.length) {
  console.error(`\nPrelaunch check failed with ${issues.length} issue(s):`);
  issues.forEach(issue => console.error(`- ${issue}`));
  process.exit(1);
}

console.log('\nPrelaunch check passed.');
