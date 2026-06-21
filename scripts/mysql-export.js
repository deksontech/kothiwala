require('../lib/load-env')();
const storage = require('../lib/storage');

async function main() {
  if (!process.env.DATABASE_URL && !process.env.DB_HOST) {
    throw new Error('Set DATABASE_URL or DB_HOST/DB_USER/DB_PASSWORD/DB_NAME before running mysql:export.');
  }

  await storage.initialize();
  await storage.saveCollection('properties', storage.getCollection('properties'));
  await storage.saveCollection('builders', storage.getCollection('builders'));
  await storage.saveCollection('enquiries', storage.getCollection('enquiries'));
  await storage.saveCollection('partnerSubmissions', storage.getCollection('partnerSubmissions'));
  await storage.saveCollection('settings', storage.getCollection('settings'));

  console.log('MySQL export complete. JSON backups refreshed in /data.');
  await storage.close();
}

main().catch(async error => {
  console.error(error.message);
  await storage.close();
  process.exit(1);
});
