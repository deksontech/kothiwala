const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'data');

const collectionFiles = {
  properties: 'properties.json',
  builders: 'builders.json',
  enquiries: 'enquiries.json',
  partnerSubmissions: 'partner-submissions.json',
  settings: 'settings.json'
};

const tableNames = {
  properties: 'kw_properties',
  builders: 'kw_builders',
  enquiries: 'kw_enquiries',
  partnerSubmissions: 'kw_partner_submissions',
  settings: 'kw_settings'
};

const cache = {};
let pool = null;
let mysqlEnabled = false;

function hasMysqlConfig() {
  return Boolean(process.env.DATABASE_URL || process.env.DB_HOST);
}

function readJsonFile(fileName, fallback) {
  const filePath = path.join(dataDir, fileName);
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonFile(fileName, data) {
  fs.writeFileSync(path.join(dataDir, fileName), JSON.stringify(data, null, 2));
}

function createPool() {
  if (process.env.DATABASE_URL) {
    return mysql.createPool(process.env.DATABASE_URL);
  }

  return mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    charset: 'utf8mb4'
  });
}

async function ensureTables() {
  const itemTableSql = table => `
    CREATE TABLE IF NOT EXISTS ${table} (
      id BIGINT NOT NULL,
      slug VARCHAR(255) NULL,
      title VARCHAR(255) NULL,
      doc LONGTEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_slug (slug)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `;

  await pool.query(itemTableSql(tableNames.properties));
  await pool.query(itemTableSql(tableNames.builders));
  await pool.query(itemTableSql(tableNames.enquiries));
  await pool.query(itemTableSql(tableNames.partnerSubmissions));
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${tableNames.settings} (
      id TINYINT NOT NULL,
      doc LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

function normalizeCollectionName(nameOrFile) {
  if (collectionFiles[nameOrFile]) return nameOrFile;
  const entry = Object.entries(collectionFiles).find(([, fileName]) => fileName === nameOrFile);
  return entry ? entry[0] : null;
}

async function loadItems(collection, fallback = []) {
  const table = tableNames[collection];
  const [rows] = await pool.query(`SELECT doc FROM ${table} ORDER BY id ASC`);
  if (!rows.length && Array.isArray(fallback) && fallback.length) {
    await saveCollection(collection, fallback, { skipJsonBackup: true });
    return fallback;
  }
  return rows.map(row => JSON.parse(row.doc));
}

async function loadSettings(fallback = {}) {
  const [rows] = await pool.query(`SELECT doc FROM ${tableNames.settings} WHERE id = 1 LIMIT 1`);
  if (!rows.length) {
    await saveCollection('settings', fallback, { skipJsonBackup: true });
    return fallback;
  }
  return JSON.parse(rows[0].doc);
}

async function initialize(seed = {}) {
  Object.entries(collectionFiles).forEach(([collection, fileName]) => {
    const fallback = collection === 'settings' ? {} : [];
    cache[collection] = seed[collection] !== undefined ? seed[collection] : readJsonFile(fileName, fallback);
  });

  if (!hasMysqlConfig()) return { mode: 'json' };

  pool = createPool();
  await ensureTables();
  mysqlEnabled = true;

  cache.properties = await loadItems('properties', cache.properties);
  cache.builders = await loadItems('builders', cache.builders);
  cache.enquiries = await loadItems('enquiries', cache.enquiries);
  cache.partnerSubmissions = await loadItems('partnerSubmissions', cache.partnerSubmissions);
  cache.settings = await loadSettings(cache.settings);

  return { mode: 'mysql' };
}

function getCollection(nameOrFile) {
  const collection = normalizeCollectionName(nameOrFile);
  if (!collection) return undefined;
  return cache[collection];
}

async function saveCollection(nameOrFile, value, options = {}) {
  const collection = normalizeCollectionName(nameOrFile);
  if (!collection) throw new Error(`Unknown storage collection: ${nameOrFile}`);

  cache[collection] = value;
  if (!options.skipJsonBackup) writeJsonFile(collectionFiles[collection], value);

  if (!mysqlEnabled) return;

  if (collection === 'settings') {
    await pool.query(
      `REPLACE INTO ${tableNames.settings} (id, doc) VALUES (1, ?)`,
      [JSON.stringify(value)]
    );
    return;
  }

  const table = tableNames[collection];
  const items = Array.isArray(value) ? value : [];
  await pool.query(`DELETE FROM ${table}`);
  if (!items.length) return;

  const rows = items.map((item, index) => [
    Number(item.id || Date.now() + index),
    item.slug || '',
    item.title || item.name || item.projectName || '',
    JSON.stringify(item)
  ]);

  await pool.query(
    `INSERT INTO ${table} (id, slug, title, doc) VALUES ?`,
    [rows]
  );
}

async function close() {
  if (pool) await pool.end();
}

module.exports = {
  collectionFiles,
  initialize,
  getCollection,
  saveCollection,
  close,
  isMysqlEnabled: () => mysqlEnabled
};
