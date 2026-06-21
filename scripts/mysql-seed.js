const fs = require('fs');
const path = require('path');

require('../lib/load-env')();
const storage = require('../lib/storage');

const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'data');

function readJson(fileName) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, fileName), 'utf8'));
}

async function main() {
  if (!process.env.DATABASE_URL && !process.env.DB_HOST) {
    throw new Error('Set DATABASE_URL or DB_HOST/DB_USER/DB_PASSWORD/DB_NAME before running mysql:seed.');
  }

  await storage.initialize({
    properties: readJson('properties.json'),
    builders: readJson('builders.json'),
    enquiries: readJson('enquiries.json'),
    partnerSubmissions: readJson('partner-submissions.json'),
    settings: readJson('settings.json')
  });

  await storage.saveCollection('properties', readJson('properties.json'), { skipJsonBackup: true });
  await storage.saveCollection('builders', readJson('builders.json'), { skipJsonBackup: true });
  await storage.saveCollection('enquiries', readJson('enquiries.json'), { skipJsonBackup: true });
  await storage.saveCollection('partnerSubmissions', readJson('partner-submissions.json'), { skipJsonBackup: true });
  await storage.saveCollection('settings', readJson('settings.json'), { skipJsonBackup: true });

  console.log('MySQL seed complete.');
  console.log(`Properties: ${readJson('properties.json').length}`);
  console.log(`Builders: ${readJson('builders.json').length}`);
  console.log(`Enquiries: ${readJson('enquiries.json').length}`);

  await storage.close();
}

main().catch(async error => {
  console.error(error.message);
  await storage.close();
  process.exit(1);
});
