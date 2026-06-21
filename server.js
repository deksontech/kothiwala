const express = require('express');
const path = require('path');
const fs = require('fs');
require('./lib/load-env')();
const storage = require('./lib/storage');

const app = express();
const PORT = process.env.PORT || 3001;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const rawProperties = require('./data/properties.json');
const builders = require('./data/builders.json');
const inventorySchema = require('./data/inventory-schema.json');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Ollie@5517';
const ADMIN_COOKIE = 'kothiwala_admin';
const DEFAULT_MAINTENANCE_MODE = ['1', 'true', 'yes', 'on'].includes(String(process.env.MAINTENANCE_MODE || '').toLowerCase());
const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID || '';
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');

if (process.env.NODE_ENV === 'production' && ADMIN_PASSWORD === 'admin123') {
  throw new Error('Set ADMIN_PASSWORD before starting Kothiwala.com in production.');
}

if (process.env.NODE_ENV === 'production' && BASE_URL.includes('localhost')) {
  throw new Error('Set BASE_URL to the live domain before starting Kothiwala.com in production.');
}

const cityInfo = {
  gurgaon: {
    name: 'Gurgaon',
    intro: 'Gurgaon blends corporate districts, luxury corridors, expressway growth, and mature family neighbourhoods.',
    image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80',
    localities: ['Sector 67', 'Sector 83', 'Sohna Road', 'Sector 109', 'Sector 59', 'Sector 92'],
    reasons: ['Strong business ecosystem', 'Premium housing depth', 'Expressway-led growth', 'Wide rental demand']
  },
  noida: {
    name: 'Noida',
    intro: 'Noida offers metro-led mobility, expressway addresses, business hubs, and planned residential sectors.',
    image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1000&q=80',
    localities: ['Sector 150', 'Sector 76', 'Sector 44', 'Sector 132', 'Sector 107'],
    reasons: ['Expressway connectivity', 'Metro access', 'Growing office base', 'Balanced budgets']
  },
  delhi: {
    name: 'Delhi',
    intro: 'Delhi remains attractive for buyers who value established infrastructure, civic depth, and central connectivity.',
    image: 'https://images.unsplash.com/photo-1600566752229-250ed79470b1?auto=format&fit=crop&w=1000&q=80',
    localities: ['Dwarka', 'South Delhi', 'Rohini', 'West Delhi'],
    reasons: ['Established addresses', 'Metro coverage', 'Strong civic services', 'Limited premium supply']
  },
  'greater-noida': {
    name: 'Greater Noida',
    intro: 'Greater Noida is known for planned sectors, wider roads, education hubs, and long-term infrastructure growth.',
    image: 'https://images.unsplash.com/photo-1600585153490-76fb20a32601?auto=format&fit=crop&w=1000&q=80',
    localities: ['Sector Alpha II', 'Knowledge Park', 'Yamuna Expressway', 'Sector 16B'],
    reasons: ['Planned city layout', 'Value entry points', 'Yamuna Expressway growth', 'Institutional catchments']
  },
  faridabad: {
    name: 'Faridabad',
    intro: 'Faridabad brings value-led housing, improving infrastructure, and end-use friendly communities.',
    image: 'https://images.unsplash.com/photo-1600573472556-e636c2acda48?auto=format&fit=crop&w=1000&q=80',
    localities: ['Sector 88', 'NIT Faridabad', 'Sector 79'],
    reasons: ['Value budgets', 'Metro reach', 'Emerging sectors', 'Family-sized homes']
  },
  ghaziabad: {
    name: 'Ghaziabad',
    intro: 'Ghaziabad is a practical NCR market for affordable homes, East Delhi access, and established residential pockets.',
    image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80',
    localities: ['Raj Nagar Extension', 'Indirapuram'],
    reasons: ['Affordable inventory', 'Delhi-Noida links', 'Mature social infrastructure', 'Ready-home supply']
  }
};

const budgets = {
  'under-80l': [0, 8000000],
  '80l-1-5cr': [8000000, 15000000],
  '1-5cr-3cr': [15000000, 30000000],
  '3cr-plus': [30000000, Number.MAX_SAFE_INTEGER]
};

const FAQS = {
  property: [
    {
      question: 'How do I confirm current availability?',
      answer: 'Share your preferred configuration through the enquiry form or WhatsApp. The Kothiwala.com® team will confirm current availability and next steps.'
    },
    {
      question: 'Can I schedule a site visit?',
      answer: 'Yes. Use the enquiry form to request a site visit and the team will coordinate a suitable slot.'
    }
  ]
};

const localityPages = {
  '/properties/gurgaon/sohna-road': { title: 'Sohna Road Gurgaon Properties', q: 'Sohna', intro: 'Curated Sohna Road and South Gurgaon projects with advisory around connectivity, possession, and township living.' },
  '/properties/gurgaon/golf-course-extension-road': { title: 'Golf Course Extension Road Properties', q: 'Golf Course', intro: 'Premium Gurgaon corridor projects for buyers comparing luxury residences, commute, and long-term address value.' },
  '/properties/gurgaon/dwarka-expressway': { title: 'Dwarka Expressway Gurgaon Properties', q: 'Dwarka Expressway', intro: 'Projects around Dwarka Expressway for buyers evaluating airport access, Delhi connectivity, and future infrastructure.' },
  '/properties/noida/sector-150': { title: 'Noida Sector 150 Properties', q: 'Sector 150', intro: 'Green-forward Noida Sector 150 options with expressway connectivity and sports-led community planning.' },
  '/properties/greater-noida-west': { title: 'Greater Noida West Properties', q: 'Greater Noida West', intro: 'Value-led Greater Noida West projects for families comparing budget, readiness, and daily convenience.' },
  '/properties/delhi/dwarka': { title: 'Dwarka Delhi Properties', q: 'Dwarka', intro: 'Delhi Dwarka property options for buyers who value metro access, mature infrastructure, and established neighbourhoods.' }
};

const advisoryPosts = [
  { slug: 'best-areas-to-buy-in-gurgaon', title: 'Best Areas To Buy In Gurgaon', intro: 'A corridor-led guide for buyers comparing Golf Course Extension Road, Dwarka Expressway, Sohna Road, and New Gurgaon.', category: 'Gurgaon Advisory' },
  { slug: 'rera-checklist-for-buyers', title: 'RERA Checklist For Buyers', intro: 'A practical checklist for reviewing registration, approvals, carpet area, payment terms, and documentation before shortlisting.', category: 'Buyer Guide' },
  { slug: 'new-launch-vs-ready-to-move', title: 'New Launch vs Ready-To-Move', intro: 'How to compare risk, payment schedule, rental timeline, possession, and pricing before choosing a property format.', category: 'Decision Guide' },
  { slug: 'sohna-road-investment-guide', title: 'Sohna Road Investment Guide', intro: 'What buyers should evaluate around connectivity, Aravalli-side living, township formats, and long-term growth.', category: 'Corridor Guide' },
  { slug: 'dwarka-expressway-property-guide', title: 'Dwarka Expressway Property Guide', intro: 'A buyer-focused look at airport access, Delhi connectivity, new sectors, and possession timelines.', category: 'Corridor Guide' }
];

const corridorPages = {
  'golf-course-extension-road': { title: 'Golf Course Extension Road', city: 'Gurgaon', q: 'Golf Course', intro: 'Premium Gurgaon corridor for buyers comparing luxury towers, branded residences, and strong social infrastructure.' },
  'dwarka-expressway': { title: 'Dwarka Expressway', city: 'Gurgaon', q: 'Dwarka Expressway', intro: 'Airport-linked growth corridor with new launches, high-rise communities, and Delhi connectivity.' },
  'sohna-road': { title: 'Sohna Road', city: 'Gurgaon', q: 'Sohna', intro: 'South Gurgaon corridor with township living, Aravalli-side addresses, and improving expressway access.' },
  'noida-expressway': { title: 'Noida Expressway', city: 'Noida', q: 'Expressway', intro: 'A planned mobility corridor for Noida buyers comparing office access, sports sectors, and green residential pockets.' },
  'sector-150-noida': { title: 'Sector 150 Noida', city: 'Noida', q: 'Sector 150', intro: 'A green-forward Noida micro-market known for sports-led communities and expressway connectivity.' },
  'new-gurgaon': { title: 'New Gurgaon', city: 'Gurgaon', q: 'Sector 92', intro: 'Family-led Gurgaon growth belt with practical ticket sizes, sector roads, and access toward NH-48 and Dwarka Expressway.' }
};

const properties = rawProperties.map(enrichProperty);
const publicProperties = () => properties.filter(property => property.published !== false);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '7d',
  etag: true,
  setHeaders: (res, filePath) => {
    if (/\.(webp|jpg|jpeg|png|svg|css|js|pdf)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=604800');
    }
  }
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use((req, res, next) => {
  res.locals.cities = Object.entries(cityInfo).map(([slug, city]) => ({ slug, ...city }));
  res.locals.builders = builders;
  res.locals.baseUrl = BASE_URL;
  res.locals.searchSuggestions = [
    ...Object.entries(cityInfo).map(([slug, city]) => ({ label: city.name, type: 'City', href: `/properties/${slug}` })),
    ...Object.values(cityInfo).flatMap(city => city.localities.map(locality => ({ label: locality, type: 'Locality', href: `/properties?q=${encodeURIComponent(locality)}` }))),
    ...publicProperties().slice(0, 40).map(property => ({ label: property.title, type: 'Project', href: `/property/${property.slug}` })),
    ...builders.map(builder => ({ label: builder.name, type: 'Builder', href: `/builder/${builder.slug}` }))
  ];
  res.locals.currentPath = req.path;
  res.locals.formatPrice = formatPrice;
  res.locals.toSlug = toSlug;
  next();
});

function normalizeBrandHtml(html) {
  return String(html || '')
    .replace(/Kothiwala\.com&reg;/g, 'Kothiwala.com®')
    .replace(/Kothiwala\.com(?!®)/g, 'Kothiwala.com®')
    .replace(/Kothiwala(?!\.com|®)/g, 'Kothiwala.com®')
    .replace(/Â·/g, '·');
}

app.use((req, res, next) => {
  const originalRender = res.render.bind(res);
  res.render = (view, options = {}, callback) => {
    if (typeof options === 'function') {
      callback = options;
      options = {};
    }

    return originalRender(view, options, (error, html) => {
      if (error) {
        if (callback) return callback(error);
        return next(error);
      }

      const normalizedHtml = normalizeBrandHtml(html);
      if (callback) return callback(null, normalizedHtml);
      return res.send(normalizedHtml);
    });
  };

  next();
});

app.use((req, res, next) => {
  if (!isMaintenanceMode() || isMaintenanceBypass(req)) return next();

  res.status(503);
  res.setHeader('Retry-After', '3600');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  return renderPage(res, 'maintenance', {
    meta: {
      title: 'Kothiwala.com® Is Under Maintenance',
      description: 'Kothiwala.com® is currently being prepared for launch. Admin users can sign in to preview the website.',
      image: `${BASE_URL}/images/kothiwala-logo.jpg`,
      noIndex: true
    },
    attemptedPath: req.originalUrl
  });
});

function toSlug(value) {
  return String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function readJson(fileName) {
  const stored = storage.getCollection(fileName);
  if (stored !== undefined) return stored;
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'data', fileName), 'utf8'));
}

function writeJson(fileName, data) {
  storage.saveCollection(fileName, data).catch(error => {
    console.error(`Failed to persist ${fileName}:`, error);
  });
}

function readSettings() {
  return {
    maintenanceMode: DEFAULT_MAINTENANCE_MODE,
    ...readJson('settings.json')
  };
}

function writeSettings(settings) {
  writeJson('settings.json', {
    ...readSettings(),
    ...settings,
    updatedAt: new Date().toISOString()
  });
}

function isMaintenanceMode() {
  return readSettings().maintenanceMode === true;
}

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function sanitizeFileName(value) {
  const ext = path.extname(value || '').toLowerCase();
  const base = path.basename(value || 'asset', ext).replace(/[^a-z0-9]+/gi, '-').replace(/(^-|-$)/g, '').toLowerCase() || 'asset';
  return `${Date.now()}-${base}${ext}`;
}

function parseMultipartForm(req) {
  return new Promise((resolve, reject) => {
    const contentType = req.headers['content-type'] || '';
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!boundaryMatch) return resolve({ fields: {}, files: {} });
    const boundary = `--${boundaryMatch[1] || boundaryMatch[2]}`;
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      try {
        ensureUploadDir();
        const buffer = Buffer.concat(chunks);
        const parts = buffer.toString('binary').split(boundary).slice(1, -1);
        const fields = {};
        const files = {};
        parts.forEach(part => {
          const trimmed = part.replace(/^\r\n/, '').replace(/\r\n$/, '');
          const [rawHeaders, ...bodyParts] = trimmed.split('\r\n\r\n');
          if (!rawHeaders || !bodyParts.length) return;
          const disposition = rawHeaders.match(/name="([^"]+)"(?:;\s*filename="([^"]*)")?/i);
          if (!disposition) return;
          const name = disposition[1];
          const filename = disposition[2];
          const rawBody = bodyParts.join('\r\n\r\n').replace(/\r\n$/, '');
          if (filename) {
            if (!rawBody.length) return;
            const safeName = sanitizeFileName(filename);
            const target = path.join(UPLOAD_DIR, safeName);
            fs.writeFileSync(target, Buffer.from(rawBody, 'binary'));
            const publicPath = `/uploads/${safeName}`;
            if (files[name]) files[name] = Array.isArray(files[name]) ? [...files[name], publicPath] : [files[name], publicPath];
            else files[name] = publicPath;
          } else {
            fields[name] = Buffer.from(rawBody, 'binary').toString('utf8');
          }
        });
        resolve({ fields, files });
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

async function collectFormBody(req) {
  if ((req.headers['content-type'] || '').startsWith('multipart/form-data')) {
    const { fields, files } = await parseMultipartForm(req);
    if (files.heroImageFile) fields.heroImage = files.heroImageFile;
    if (files.brochureFile) fields.brochureUrl = files.brochureFile;
    if (files.priceSheetFile) fields.priceSheetUrl = files.priceSheetFile;
    const galleryUploads = Array.isArray(files.galleryFiles) ? files.galleryFiles : (files.galleryFiles ? [files.galleryFiles] : []);
    const floorPlanUploads = Array.isArray(files.floorPlanFiles) ? files.floorPlanFiles : (files.floorPlanFiles ? [files.floorPlanFiles] : []);
    if (galleryUploads.length) fields.gallery = [fields.gallery, ...galleryUploads].filter(Boolean).join('\n');
    if (floorPlanUploads.length) {
      const imageRows = floorPlanUploads.map((file, index) => `Uploaded Floor Plan ${index + 1}|${file}`);
      fields.floorPlanImagesText = [fields.floorPlanImagesText, ...imageRows].filter(Boolean).join('\n');
    }
    if (files.locationMapFile) fields.locationMapImage = files.locationMapFile;
    if (files.sitePlanFile) fields.sitePlanImage = files.sitePlanFile;
    return fields;
  }
  return req.body;
}

function syncProperties(nextProperties) {
  properties.splice(0, properties.length, ...nextProperties.map(enrichProperty));
  writeJson('properties.json', nextProperties);
}

function syncBuilders(nextBuilders) {
  builders.splice(0, builders.length, ...nextBuilders);
  writeJson('builders.json', nextBuilders);
}

function parseList(value, separator = '\n') {
  return String(value || '')
    .split(separator)
    .map(item => item.trim())
    .filter(Boolean);
}

function parseFloorPlanImages(value, existing = []) {
  const rows = parseList(value);
  if (!rows.length) return existing;
  return rows.map((row, index) => {
    const [title, image] = row.split('|').map(part => part.trim());
    return { title: image ? title : `Floor Plan ${index + 1}`, image: image || title };
  });
}

function isAdmin(req) {
  return String(req.headers.cookie || '').split(';').some(cookie => cookie.trim() === `${ADMIN_COOKIE}=true`);
}

function requireAdmin(req, res, next) {
  if (isAdmin(req)) return next();
  res.redirect('/admin/login');
}

function isMaintenanceBypass(req) {
  const bypassPaths = [
    '/admin',
    '/admin/login',
    '/admin/logout',
    '/css/',
    '/js/',
    '/images/',
    '/uploads/',
    '/favicon',
    '/robots.txt'
  ];

  return isAdmin(req) || bypassPaths.some(pathPrefix => req.path === pathPrefix || req.path.startsWith(pathPrefix));
}

function safeNextUrl(value, fallback = '/admin') {
  if (typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//')) return fallback;
  return value;
}

function buildPropertyFromBody(body, existing = {}) {
  const title = body.title || existing.title || 'Untitled Property';
  const status = body.status || existing.status || 'New Launch';
  const builder = body.builder || existing.builder || 'Independent Owner';
  const city = body.city || existing.city || 'Delhi NCR';
  return {
    ...existing,
    id: existing.id || Number(body.id),
    slug: body.slug || existing.slug || toSlug(title),
    title,
    builder,
    builderSlug: body.builderSlug || existing.builderSlug || toSlug(builder),
    city,
    citySlug: body.citySlug || existing.citySlug || toSlug(city),
    locality: body.locality || existing.locality || '',
    address: body.address || existing.address || '',
    propertyType: body.propertyType || existing.propertyType || 'Apartment',
    listingCategory: body.listingCategory || existing.listingCategory || 'Properties',
    status,
    priceMin: Number(body.priceMin || existing.priceMin || 0),
    priceMax: Number(body.priceMax || existing.priceMax || body.priceMin || 0),
    priceLabel: body.priceLabel !== undefined ? String(body.priceLabel || '').trim() : (existing.priceLabel || ''),
    priceUpdatedAt: body.priceUpdatedAt || existing.priceUpdatedAt || '',
    availabilityUpdatedAt: body.availabilityUpdatedAt || existing.availabilityUpdatedAt || '',
    reraCheckedAt: body.reraCheckedAt || existing.reraCheckedAt || '',
    verifiedBy: body.verifiedBy || existing.verifiedBy || '',
    brochureUrl: body.brochureUrl || existing.brochureUrl || '',
    priceSheetUrl: body.priceSheetUrl || existing.priceSheetUrl || '',
    configurations: body.configurations ? parseList(body.configurations, ',') : (existing.configurations || []),
    areaRange: body.areaRange || existing.areaRange || '',
    possessionDate: body.possessionDate || existing.possessionDate || '',
    reraNumber: body.reraNumber || existing.reraNumber || '',
    overview: body.overview || existing.overview || '',
    highlights: body.highlights ? parseList(body.highlights) : (existing.highlights || []),
    amenities: body.amenities ? parseList(body.amenities, ',') : (existing.amenities || []),
    floorPlans: body.floorPlans ? parseList(body.floorPlans) : (existing.floorPlans || []),
    floorPlanImages: body.floorPlanImagesText ? parseFloorPlanImages(body.floorPlanImagesText, existing.floorPlanImages || []) : (existing.floorPlanImages || []),
    gallery: body.gallery ? parseList(body.gallery) : (existing.gallery || []),
    locationAdvantages: body.locationAdvantages ? parseList(body.locationAdvantages) : (existing.locationAdvantages || []),
    nearbyLandmarks: body.nearbyLandmarks ? parseList(body.nearbyLandmarks) : (existing.nearbyLandmarks || []),
    heroImage: body.heroImage || existing.heroImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
    mapAssets: {
      ...(existing.mapAssets || {}),
      ...(body.locationMapImage ? { locationMap: { title: 'Location Map', image: body.locationMapImage } } : {}),
      ...(body.sitePlanImage ? { sitePlan: { title: 'Site Plan', image: body.sitePlanImage } } : {})
    },
    featured: body.featured === 'on',
    luxury: body.luxury === 'on',
    newLaunch: body.newLaunch === 'on' || toSlug(status) === 'new-launch',
    readyToMove: body.readyToMove === 'on' || toSlug(status) === 'ready-to-move',
    verified: body.verified === 'on',
    authorisedChannelPartner: body.authorisedChannelPartner === 'on',
    published: body.published === 'on',
    descriptionShort: body.descriptionShort || existing.descriptionShort || '',
    metaTitle: body.metaTitle || existing.metaTitle || `${title} | Kothiwala.com`,
    metaDescription: body.metaDescription || existing.metaDescription || `Explore ${title} on Kothiwala.com.`
  };
}

function buildBuilderFromBody(body, existing = {}) {
  const name = body.name || existing.name || 'Untitled Builder';
  return {
    ...existing,
    id: existing.id || Number(body.id),
    slug: body.slug || existing.slug || toSlug(name),
    name,
    logoMark: body.logoMark || existing.logoMark || name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase(),
    profile: body.profile || existing.profile || '',
    yearsInMarket: Number(body.yearsInMarket || existing.yearsInMarket || 0),
    projectCount: Number(body.projectCount || existing.projectCount || 0),
    activeCities: body.activeCities ? parseList(body.activeCities, ',') : (existing.activeCities || []),
    speciality: body.speciality || existing.speciality || '',
    metaTitle: body.metaTitle || existing.metaTitle || `${name} | Kothiwala.com`,
    metaDescription: body.metaDescription || existing.metaDescription || `Explore projects by ${name} on Kothiwala.com.`
  };
}

function formatPrice(value) {
  if (value >= 10000000) return `Rs ${(value / 10000000).toFixed(value % 10000000 ? 2 : 0)} Cr`;
  return `Rs ${(value / 100000).toFixed(value % 100000 ? 1 : 0)} L`;
}

function priceRange(property) {
  if (property.priceLabel) return property.priceLabel;
  return `${formatPrice(property.priceMin)} - ${formatPrice(property.priceMax)}`;
}

function parsePriceInput(value) {
  const cleaned = String(value || '').replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : null;
}

function extractPossessionYear(value) {
  const match = String(value || '').match(/(20\d{2})/);
  return match ? Number(match[1]) : null;
}

function getAssetVersion(assetPath) {
  try {
    const absolutePath = path.join(__dirname, 'public', assetPath.replace(/^\//, ''));
    return fs.statSync(absolutePath).mtimeMs.toString(36).split('.')[0];
  } catch (error) {
    return '1';
  }
}

function withAssetVersion(assetPath) {
  const separator = assetPath.includes('?') ? '&' : '?';
  return `${assetPath}${separator}v=${getAssetVersion(assetPath)}`;
}

function enrichProperty(property) {
  const seed = property.id || 1;
  const isVerified = property.verified === true || property.verificationStatus === 'Verified property';
  const isPartner = property.authorisedChannelPartner === true;
  const hasReraReference = !!property.reraNumber && !/placeholder|pending|request/i.test(String(property.reraNumber));
  const defaultVerificationStatus = isVerified
    ? 'Verified by Kothiwala.com®'
    : isPartner
      ? 'Authorised channel partner inventory'
      : hasReraReference
        ? 'RERA reference shared'
        : 'Verification available on request';
  const defaultVerificationNotes = isVerified
    ? 'Core project information has been reviewed against the documents currently available with the Kothiwala.com® desk.'
    : isPartner
      ? 'This listing is being handled through Kothiwala.com® as an authorised channel partner. Fresh pricing, inventory, and documentation can be shared on request.'
      : 'Share your requirement with Kothiwala.com® to confirm current pricing, inventory, and supporting project documents before a site visit.';
  return {
    verificationStatus: property.verificationStatus || defaultVerificationStatus,
    brochureUrl: property.brochureUrl || '',
    paymentPlan: property.paymentPlan || ['10% booking amount', '40% linked to construction progress', '50% on possession'],
    towerCount: property.towerCount || `${(seed % 5) + 2} towers`,
    floorRange: property.floorRange || `G + ${18 + (seed % 18)} floors`,
    carpetAreaRange: property.carpetAreaRange || property.areaRange,
    superAreaRange: property.superAreaRange || property.areaRange,
    pricePerSqft: property.pricePerSqft || 'Available on request',
    priceUpdatedAt: property.priceUpdatedAt || (isVerified || isPartner ? 'Current desk update available' : 'Updated on request'),
    availabilityUpdatedAt: property.availabilityUpdatedAt || (isPartner ? 'Live partner inventory check available' : 'Inventory check available'),
    reraCheckedAt: property.reraCheckedAt || (hasReraReference ? 'Shared on project page' : 'Available on request'),
    verifiedBy: property.verifiedBy || (isVerified ? 'Kothiwala.com® verification desk' : 'Kothiwala.com® advisory team'),
    builderContact: property.builderContact || '+91 99996 24567',
    coordinates: property.coordinates || { lat: 28.4595 + (seed / 1000), lng: 77.0266 + (seed / 1000) },
    verificationNotes: property.verificationNotes || defaultVerificationNotes,
    verified: isVerified,
    authorisedChannelPartner: isPartner,
    published: property.published !== false,
    ...property
  };
}

function filterProperties(query = {}, base = publicProperties()) {
  let results = [...base];
  if (query.city) results = results.filter(p => p.citySlug === query.city);
  if (query.locality) results = results.filter(p => toSlug(p.locality) === toSlug(query.locality));
  if (query.type) results = results.filter(p => toSlug(p.propertyType) === query.type);
  if (query.status) results = results.filter(p => toSlug(p.status) === query.status);
  if (query.builder) results = results.filter(p => p.builderSlug === query.builder);
  if (query.bhk) results = results.filter(p => p.configurations.some(c => toSlug(c).includes(query.bhk)));
  if (query.tag === 'featured') results = results.filter(p => p.featured);
  if (query.tag === 'luxury') results = results.filter(p => p.luxury);
  if (query.tag === 'new-launch') results = results.filter(p => p.newLaunch);
  if (query.tag === 'ready-to-move') results = results.filter(p => p.readyToMove);
  if (query.verified === 'on') results = results.filter(p => p.verified);
  if (query.partner === 'on') results = results.filter(p => p.authorisedChannelPartner);
  if (query.budget && budgets[query.budget]) {
    const [min, max] = budgets[query.budget];
    results = results.filter(p => p.priceMax >= min && p.priceMin <= max);
  }
  const minBudget = parsePriceInput(query.minBudget);
  const maxBudget = parsePriceInput(query.maxBudget);
  if (minBudget !== null) results = results.filter(p => p.priceMax >= minBudget);
  if (maxBudget !== null) results = results.filter(p => p.priceMin <= maxBudget);
  if (query.possessionYear) {
    const possessionYear = Number(query.possessionYear);
    if (Number.isFinite(possessionYear)) {
      results = results.filter(p => extractPossessionYear(p.possessionDate) === possessionYear);
    }
  }
  if (query.q) {
    const needle = query.q.toLowerCase();
    results = results.filter(p => [p.title, p.city, p.locality, p.builder, p.propertyType].join(' ').toLowerCase().includes(needle));
  }
  switch (query.sort) {
    case 'price-low': results.sort((a, b) => a.priceMin - b.priceMin); break;
    case 'price-high': results.sort((a, b) => b.priceMax - a.priceMax); break;
    case 'newest': results.sort((a, b) => b.id - a.id); break;
    case 'luxury': results.sort((a, b) => Number(b.luxury) - Number(a.luxury) || b.priceMax - a.priceMax); break;
    default: results.sort((a, b) => Number(b.featured) - Number(a.featured) || a.priceMin - b.priceMin);
  }
  return results;
}

function isLandOpportunity(property) {
  return ['Plot', 'Residential Plot', 'Land Parcel'].includes(property.propertyType)
    || /plot|land/i.test(String(property.listingCategory || ''));
}

function renderPage(res, view, data) {
  res.render(view, {
    meta: {
      title: 'Kothiwala.com | Delhi NCR Properties',
      description: 'Explore verified Delhi NCR properties across Gurgaon, Noida, Delhi, Greater Noida, Faridabad, and Ghaziabad.',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      ...data.meta
    },
    cssFile: withAssetVersion(process.env.NODE_ENV === 'production' ? '/css/styles.min.css' : '/css/styles.css'),
    jsFile: withAssetVersion(process.env.NODE_ENV === 'production' ? '/js/main.min.js' : '/js/main.js'),
    gaMeasurementId: GA_MEASUREMENT_ID,
    priceRange,
    breadcrumbs: data.breadcrumbs || [],
    ...data
  });
}

app.get('/', (req, res) => {
  const visibleProperties = publicProperties();
  const spotlightProject = visibleProperties.find(p => p.spotlight) || visibleProperties.find(p => p.featured);
  const gurgaonProperties = visibleProperties.filter(p => p.citySlug === 'gurgaon');
  const commercialProperties = visibleProperties.filter(p => ['Commercial Office', 'Retail Shop'].includes(p.propertyType));
  renderPage(res, 'home', {
    properties: visibleProperties,
    spotlightProject,
    featured: visibleProperties.filter(p => p.featured).slice(0, 6),
    heroSlides: [
      { title: 'Downtown 66', location: 'Sector 66, Golf Course Extension Road, Gurgaon', price: 'Rs 6.5 Cr onwards', image: '/images/downtown-66.webp', slug: 'downtown-66-gurgaon' },
      { title: 'Elie Saab Residences', location: 'Sector 111, Dwarka Expressway, Gurgaon', price: 'Rs 14.60 Cr onwards', image: '/images/elie-saab-residences.webp', slug: 'elie-saab-residences-gurgaon' },
      { title: 'Oberoi Three Sixty North', location: 'Sector 58, Golf Course Extension Road, Gurgaon', price: 'Rs 23 Cr onwards', image: '/images/oberoi-360-north.webp', slug: 'oberoi-three-sixty-north-gurgaon' }
    ],
    recommendedProjects: visibleProperties.filter(p => p.verified || p.authorisedChannelPartner || p.featured).slice(0, 4),
    partnerInventory: visibleProperties.filter(p => p.authorisedChannelPartner).slice(0, 3),
    trendingProjects: visibleProperties.filter(p => ['gurgaon', 'delhi', 'noida'].includes(p.citySlug)).slice(0, 4),
    gurgaonLaunches: visibleProperties.filter(p => p.citySlug === 'gurgaon' && (p.newLaunch || p.luxury || p.featured)).slice(0, 4),
    brandedResidences: visibleProperties.filter(p => p.luxury && ['Apartment', 'Penthouse'].includes(p.propertyType)).slice(0, 4),
    topLuxuryApartments: visibleProperties.filter(p => p.luxury || p.priceMin >= 30000000).slice(0, 4),
    budgetGurgaonProjects: gurgaonProperties.filter(p => p.priceMin <= 15000000).slice(0, 4),
    scoGurgaonProjects: [...commercialProperties.filter(p => p.citySlug === 'gurgaon'), ...commercialProperties.filter(p => p.citySlug !== 'gurgaon')].slice(0, 4),
    dreamCategories: [
      { label: 'Residential Projects', badge: 'Popular', href: '/properties?type=apartment', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80' },
      { label: 'Commercial Projects', badge: 'Hot', href: '/commercial-properties', image: 'https://images.unsplash.com/photo-1497366858526-0766cadbe8fa?auto=format&fit=crop&w=900&q=80' },
      { label: 'SCO & Retail', badge: 'New', href: '/commercial-properties?type=retail-shop', image: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80' },
      { label: 'Builder & Independent Floor', badge: 'Featured', href: '/properties?type=builder-floor', image: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=900&q=80' },
      { label: 'Land & Plotted Deals', badge: 'Best Value', href: '/land', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80' },
      { label: 'Luxury Villas', badge: 'Premium', href: '/luxury-homes?type=villa', image: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=900&q=80' },
      { label: 'Industrial Plots', badge: 'Investment', href: '/commercial-properties?q=industrial', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80' }
    ],
    newLaunches: visibleProperties.filter(p => p.newLaunch).slice(0, 3),
    readyHomes: visibleProperties.filter(p => p.readyToMove).slice(0, 3),
    luxuryHomes: visibleProperties.filter(p => p.luxury).slice(0, 3),
    proofStats: {
      verified: visibleProperties.filter(p => p.verified).length,
      partner: visibleProperties.filter(p => p.authorisedChannelPartner).length,
      cities: Object.keys(cityInfo).length,
      since: 2009
    },
    meta: { title: 'Kothiwala.com | Delhi NCR Properties' }
  });
});

app.get('/properties', (req, res) => {
  const filtered = filterProperties(req.query);
  renderPage(res, 'properties', {
    properties: filtered,
    allProperties: publicProperties(),
    query: req.query,
    pageTitle: 'All Delhi NCR Properties',
    intro: 'Explore curated Delhi NCR inventory with smart filters for budget, status, city, builder, and home type.',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Properties', url: '/properties' }
    ],
    meta: { title: 'All Properties in Delhi NCR | Kothiwala.com', description: 'Search Delhi NCR properties with filters for city, budget, type, status, builder, configuration, and trust signals.' }
  });
});

Object.keys(cityInfo).forEach(slug => {
  app.get(`/properties/${slug}`, (req, res) => {
    const city = cityInfo[slug];
    const cityProperties = filterProperties(req.query, publicProperties().filter(p => p.citySlug === slug));
    renderPage(res, 'city', {
      city: { slug, ...city },
      properties: cityProperties,
      query: req.query,
      breadcrumbs: [
        { name: 'Home', url: '/' },
        { name: 'Properties', url: '/properties' },
        { name: city.name, url: `/properties/${slug}` }
      ],
      meta: { title: `Properties in ${city.name} | Kothiwala.com`, description: `Explore curated properties in ${city.name} with Kothiwala.com®.` }
    });
  });
});

app.get('/new-launches', (req, res) => categoryPage(req, res, 'new-launch', 'New Launch Properties', 'Fresh residential and commercial launches across Delhi NCR.'));
app.get('/ready-to-move', (req, res) => categoryPage(req, res, 'ready-to-move', 'Ready to Move Properties', 'Completed and near-immediate possession homes across Delhi NCR.'));
app.get('/luxury-homes', (req, res) => categoryPage(req, res, 'luxury', 'Luxury Homes', 'Premium apartments, villas, penthouses, and low-density homes across Delhi NCR.'));
app.get('/commercial-properties', (req, res) => categoryPage(req, res, null, 'Commercial Properties', 'Office suites and retail shops for Delhi NCR investors.', p => ['Commercial Office', 'Retail Shop'].includes(p.propertyType)));
app.get('/land', (req, res) => {
  const landBase = publicProperties().filter(isLandOpportunity);
  const landProperties = filterProperties(req.query, landBase);
  renderPage(res, 'land', {
    properties: landProperties,
    allProperties: landBase,
    query: req.query,
    pageTitle: 'Land Opportunities',
    intro: 'Explore plotted communities, land parcels, and development-led opportunities across Gurgaon and Sohna with clearer land-use context, pricing guidance, and advisory support.',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Land', url: '/land' }
    ],
    meta: {
      title: 'Land Opportunities | Kothiwala.com',
      description: 'Explore plots, plotted communities, and land parcels across Gurgaon and Sohna with Kothiwala.com advisory support.'
    }
  });
});

Object.entries(localityPages).forEach(([route, page]) => {
  app.get(route, (req, res) => {
    const query = { ...req.query, q: req.query.q || page.q };
    renderPage(res, 'properties', {
      properties: filterProperties(query),
      allProperties: publicProperties(),
      query,
      pageTitle: page.title,
      intro: page.intro,
      meta: { title: `${page.title} | Kothiwala.com`, description: page.intro }
    });
  });
});

function categoryPage(req, res, tag, pageTitle, intro, customFilter) {
  const base = customFilter ? publicProperties().filter(customFilter) : filterProperties({ tag });
  renderPage(res, 'properties', {
    properties: filterProperties(req.query, base),
    allProperties: publicProperties(),
    query: req.query,
    pageTitle,
    intro,
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Properties', url: '/properties' },
      { name: pageTitle, url: req.path }
    ],
    meta: { title: `${pageTitle} | Kothiwala.com`, description: intro }
  });
}

app.get('/property/:slug', (req, res, next) => {
  const property = publicProperties().find(p => p.slug === req.params.slug);
  if (!property) return next();
  renderPage(res, 'property-detail', {
    property,
    similar: publicProperties().filter(p => p.slug !== property.slug && (p.citySlug === property.citySlug || p.propertyType === property.propertyType)).slice(0, 3),
    faqSchema: FAQS.property,
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Properties', url: '/properties' },
      { name: property.city, url: `/properties/${property.citySlug}` },
      { name: property.title, url: `/property/${property.slug}` }
    ],
    meta: { title: property.metaTitle, description: property.metaDescription, image: property.heroImage }
  });
});

app.get('/compare', (req, res) => {
  const slugs = String(req.query.properties || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 3);
  const selected = publicProperties().filter(property => slugs.includes(property.slug));
  renderPage(res, 'compare', {
    selected,
    suggested: publicProperties().filter(property => !slugs.includes(property.slug)).slice(0, 6),
    meta: { title: 'Compare Properties | Kothiwala.com', description: 'Compare Delhi NCR projects by price, area, builder, RERA, possession, payment plan, amenities, and location advantages.' }
  });
});

app.get('/builders', (req, res) => {
  renderPage(res, 'builders', {
    meta: { title: 'Builders in Delhi NCR | Kothiwala.com', description: 'Browse builder profiles and featured projects across Delhi NCR with Kothiwala.com®.' }
  });
});

app.get('/builder/:slug', (req, res, next) => {
  const builder = builders.find(b => b.slug === req.params.slug);
  if (!builder) return next();
  renderPage(res, 'builder-detail', {
    builder,
    projects: publicProperties().filter(p => p.builderSlug === builder.slug),
    meta: { title: builder.metaTitle, description: builder.metaDescription }
  });
});

app.get('/about', (req, res) => renderPage(res, 'about', {
  meta: { title: 'About Kothiwala.com | Delhi NCR Property Discovery', description: 'Learn about Kothiwala.com, an original premium Delhi NCR property discovery platform.' }
}));

app.get('/post-property', (req, res) => {
  renderPage(res, 'partner-submit', {
    query: req.query,
    meta: { title: 'Post Property for Review | Kothiwala.com', description: 'Submit verified property inventory for Kothiwala review and publishing approval.' }
  });
});

app.post('/partner-submissions', (req, res) => {
  const submission = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    status: 'pending-review',
    role: 'partner',
    name: req.body.name || '',
    phone: req.body.phone || '',
    email: req.body.email || '',
    company: req.body.company || '',
    projectName: req.body.projectName || '',
    city: req.body.city || '',
    locality: req.body.locality || '',
    priceLabel: req.body.priceLabel || '',
    reraNumber: req.body.reraNumber || '',
    message: req.body.message || ''
  };
  const existing = readJson('partner-submissions.json');
  existing.push(submission);
  writeJson('partner-submissions.json', existing);
  res.redirect('/post-property?submitted=1');
});

app.get('/admin/login', (req, res) => {
  renderPage(res, 'admin-login', {
    error: req.query.error,
    loginEyebrow: 'Secure Login',
    loginTitle: 'Sign in to manage Kothiwala.com',
    loginIntro: 'Use your authorised access to manage properties, builders, and enquiries.',
    loginAction: `/admin/login?next=${encodeURIComponent(safeNextUrl(req.query.next, '/admin'))}`,
    meta: { title: 'Secure Login | Kothiwala.com', description: 'Login to manage Kothiwala.com property inventory.' }
  });
});

app.post('/admin/login', (req, res) => {
  const nextUrl = safeNextUrl(req.query.next, '/admin');
  if (req.body.password !== ADMIN_PASSWORD) return res.redirect(`/admin/login?error=1&next=${encodeURIComponent(nextUrl)}`);
  const secureCookie = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${ADMIN_COOKIE}=true; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400${secureCookie}`);
  res.redirect(nextUrl);
});

app.post('/admin/logout', (req, res) => {
  const secureCookie = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${ADMIN_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${secureCookie}`);
  res.redirect('/admin/login');
});

app.get('/admin', requireAdmin, (req, res) => {
  renderPage(res, 'admin-dashboard', {
    properties,
    enquiries: readJson('enquiries.json'),
    submissions: readJson('partner-submissions.json'),
    settings: readSettings(),
    inventorySchema,
    query: req.query,
    meta: { title: 'Admin Inventory | Kothiwala.com', description: 'Admin-ready inventory upload and property management workspace for Kothiwala.com.' }
  });
});

app.get('/admin/settings', requireAdmin, (req, res) => {
  renderPage(res, 'admin-settings', {
    settings: readSettings(),
    query: req.query,
    meta: { title: 'Site Settings | Kothiwala.com', description: 'Control Kothiwala.com launch and maintenance settings.' }
  });
});

app.post('/admin/settings/maintenance', requireAdmin, (req, res) => {
  writeSettings({
    maintenanceMode: req.body.maintenanceMode === 'on'
  });
  res.redirect('/admin/settings?saved=maintenance');
});

app.get('/admin/submissions', requireAdmin, (req, res) => {
  renderPage(res, 'admin-submissions', {
    submissions: readJson('partner-submissions.json').slice().reverse(),
    meta: { title: 'Partner Submissions | Kothiwala.com', description: 'Review public partner property submissions before publishing.' }
  });
});

app.post('/admin/submissions/:id/approve', requireAdmin, (req, res) => {
  const submissions = readJson('partner-submissions.json');
  const index = submissions.findIndex(item => String(item.id) === req.params.id);
  if (index !== -1) {
    submissions[index].status = 'approved';
    const existing = readJson('properties.json');
    const nextId = existing.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
    existing.push(buildPropertyFromBody({
      id: nextId,
      title: submissions[index].projectName || 'Partner Submitted Property',
      builder: submissions[index].company || 'Partner Inventory',
      city: submissions[index].city,
      locality: submissions[index].locality,
      priceLabel: submissions[index].priceLabel,
      reraNumber: submissions[index].reraNumber,
      overview: submissions[index].message,
      published: 'on',
      verified: '',
      authorisedChannelPartner: '',
      status: 'Under Construction'
    }));
    writeJson('partner-submissions.json', submissions);
    syncProperties(existing);
  }
  res.redirect('/admin/submissions?saved=approved');
});

app.post('/admin/submissions/:id/archive', requireAdmin, (req, res) => {
  const submissions = readJson('partner-submissions.json');
  const index = submissions.findIndex(item => String(item.id) === req.params.id);
  if (index !== -1) {
    submissions[index].status = 'archived';
    writeJson('partner-submissions.json', submissions);
  }
  res.redirect('/admin/submissions?saved=archived');
});

app.get('/admin/properties', requireAdmin, (req, res) => {
  renderPage(res, 'admin-properties', {
    properties,
    meta: { title: 'Manage Properties | Kothiwala.com', description: 'Add, edit, and delete Kothiwala.com property records.' }
  });
});

app.get('/admin/properties/new', requireAdmin, (req, res) => {
  renderPage(res, 'admin-property-form', {
    property: null,
    action: '/admin/properties',
    formTitle: 'Add Property',
    meta: { title: 'Add Property | Kothiwala.com', description: 'Add a new property record.' }
  });
});

app.post('/admin/properties', requireAdmin, async (req, res) => {
  const body = await collectFormBody(req);
  const existing = readJson('properties.json');
  const nextId = existing.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
  existing.push(buildPropertyFromBody({ ...body, id: nextId }));
  syncProperties(existing);
  res.redirect('/admin?saved=property');
});

app.get('/admin/properties/:id/edit', requireAdmin, (req, res, next) => {
  const property = readJson('properties.json').find(item => String(item.id) === req.params.id);
  if (!property) return next();
  renderPage(res, 'admin-property-form', {
    property,
    action: `/admin/properties/${property.id}/edit`,
    formTitle: 'Edit Property',
    meta: { title: `Edit ${property.title} | Kothiwala.com`, description: 'Edit a property record.' }
  });
});

app.post('/admin/properties/:id/edit', requireAdmin, async (req, res, next) => {
  const body = await collectFormBody(req);
  const existing = readJson('properties.json');
  const index = existing.findIndex(item => String(item.id) === req.params.id);
  if (index === -1) return next();
  existing[index] = buildPropertyFromBody({ ...body, id: existing[index].id }, existing[index]);
  syncProperties(existing);
  res.redirect('/admin/properties?saved=property');
});

app.post('/admin/properties/:id/delete', requireAdmin, (req, res) => {
  syncProperties(readJson('properties.json').filter(item => String(item.id) !== req.params.id));
  res.redirect('/admin/properties?deleted=property');
});

app.post('/admin/import-json', requireAdmin, (req, res) => {
  const incoming = JSON.parse(req.body.inventoryJson || '[]');
  if (!Array.isArray(incoming)) throw new Error('Inventory JSON must be an array.');
  const existing = readJson('properties.json');
  const start = existing.reduce((max, item) => Math.max(max, item.id || 0), 0);
  const normalized = incoming.map((item, index) => ({
    id: item.id || start + index + 1,
    slug: item.slug || toSlug(item.title),
    ...item
  }));
  syncProperties([...existing, ...normalized]);
  res.redirect('/admin?saved=import');
});

app.get('/admin/builders', requireAdmin, (req, res) => {
  renderPage(res, 'admin-builders', {
    meta: { title: 'Manage Builders | Kothiwala.com', description: 'Add, edit, and delete Kothiwala.com builder records.' }
  });
});

app.get('/admin/builders/new', requireAdmin, (req, res) => {
  renderPage(res, 'admin-builder-form', {
    builder: null,
    action: '/admin/builders',
    formTitle: 'Add Builder',
    meta: { title: 'Add Builder | Kothiwala.com', description: 'Add a new builder record.' }
  });
});

app.post('/admin/builders', requireAdmin, (req, res) => {
  const existing = readJson('builders.json');
  const nextId = existing.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
  existing.push(buildBuilderFromBody({ ...req.body, id: nextId }));
  syncBuilders(existing);
  res.redirect('/admin/builders?saved=builder');
});

app.get('/admin/builders/:id/edit', requireAdmin, (req, res, next) => {
  const builder = readJson('builders.json').find(item => String(item.id) === req.params.id);
  if (!builder) return next();
  renderPage(res, 'admin-builder-form', {
    builder,
    action: `/admin/builders/${builder.id}/edit`,
    formTitle: 'Edit Builder',
    meta: { title: `Edit ${builder.name} | Kothiwala.com`, description: 'Edit a builder record.' }
  });
});

app.post('/admin/builders/:id/edit', requireAdmin, (req, res, next) => {
  const existing = readJson('builders.json');
  const index = existing.findIndex(item => String(item.id) === req.params.id);
  if (index === -1) return next();
  existing[index] = buildBuilderFromBody({ ...req.body, id: existing[index].id }, existing[index]);
  syncBuilders(existing);
  res.redirect('/admin/builders?saved=builder');
});

app.post('/admin/builders/:id/delete', requireAdmin, (req, res) => {
  syncBuilders(readJson('builders.json').filter(item => String(item.id) !== req.params.id));
  res.redirect('/admin/builders?deleted=builder');
});

app.get('/admin/enquiries', requireAdmin, (req, res) => {
  renderPage(res, 'admin-enquiries', {
    enquiries: readJson('enquiries.json').slice().reverse(),
    meta: { title: 'Enquiries | Kothiwala.com', description: 'View Kothiwala.com form enquiries.' }
  });
});

app.post('/admin/enquiries/:id/update', requireAdmin, (req, res) => {
  const enquiries = readJson('enquiries.json');
  const index = enquiries.findIndex(item => String(item.id) === req.params.id);
  if (index !== -1) {
    enquiries[index] = {
      ...enquiries[index],
      status: req.body.status || enquiries[index].status || 'new',
      assignedTo: req.body.assignedTo || '',
      followUpDate: req.body.followUpDate || '',
      notes: req.body.notes || ''
    };
    writeJson('enquiries.json', enquiries);
  }
  res.redirect('/admin/enquiries?saved=crm');
});

app.get('/advisory', (req, res) => {
  renderPage(res, 'advisory', {
    posts: advisoryPosts,
    meta: { title: 'Kothiwala.com Advisory | Delhi NCR Property Guides', description: 'Read practical Delhi NCR property advisory guides from Kothiwala.com.' }
  });
});

app.get('/advisory/:slug', (req, res, next) => {
  const post = advisoryPosts.find(item => item.slug === req.params.slug);
  if (!post) return next();
  renderPage(res, 'advisory-detail', {
    post,
    related: advisoryPosts.filter(item => item.slug !== post.slug).slice(0, 3),
    meta: { title: `${post.title} | Kothiwala.com Advisory`, description: post.intro }
  });
});

app.get('/corridors/:slug', (req, res, next) => {
  const corridor = corridorPages[req.params.slug];
  if (!corridor) return next();
  const query = { q: corridor.q };
  renderPage(res, 'corridor', {
    corridor: { slug: req.params.slug, ...corridor },
    properties: filterProperties(query),
    meta: { title: `${corridor.title} Properties | Kothiwala.com`, description: corridor.intro }
  });
});

app.get('/contact', (req, res) => renderPage(res, 'contact', {
  query: req.query,
  meta: { title: 'Contact Kothiwala.com | Property Enquiry', description: 'Contact Kothiwala.com for Delhi NCR property enquiries.' }
}));

const legalPages = {
  'privacy-policy': {
    title: 'Privacy Policy',
    intro: 'How Kothiwala.com collects, uses, stores, and protects enquiry and browsing information.',
    sections: [
      ['Information we collect', 'We collect information submitted through enquiry, brochure, site visit, callback, partner submission, and contact forms. This may include name, phone number, email, property interest, preferred date or time, message, and lead source.'],
      ['How we use information', 'We use enquiry information to respond to property requests, coordinate advisory calls, schedule site visits, share project information, maintain CRM records, and improve the website experience.'],
      ['Lead sharing', 'Where required to service a property enquiry, details may be shared with authorised Kothiwala.com advisors or approved project representatives. We do not sell personal data as a standalone product.'],
      ['Data storage', 'Production deployments can store enquiries and inventory in the configured MySQL database, with local JSON backups available for controlled recovery. Server access, backups, and admin access should remain restricted.'],
      ['Contact for privacy requests', 'For correction, removal, or access requests, contact Kothiwala.com at +91 99996 24567 or through the contact page.']
    ]
  },
  'terms-and-conditions': {
    title: 'Terms & Conditions',
    intro: 'The terms for using Kothiwala.com property discovery, enquiry, and advisory tools.',
    sections: [
      ['Use of website', 'Kothiwala.com is a property discovery and advisory platform. Users should independently verify all project, price, RERA, possession, payment, tax, and availability details before making a transaction decision.'],
      ['Property information', 'Property content may include builder-provided, owner-provided, channel partner, or admin-entered information. Kothiwala.com aims to keep information accurate, but live inventory and prices can change without notice.'],
      ['No financial or legal advice', 'Website content is not legal, tax, investment, or financial advice. Buyers should consult qualified professionals before booking, paying, signing, or registering any property transaction.'],
      ['User submissions', 'Users and partners must submit only lawful, accurate, authorised property information and must not upload copyrighted, misleading, or unauthorised material.'],
      ['Limitation', 'Kothiwala.com is not responsible for losses arising from unverified decisions, third-party changes, builder policy changes, government charges, or external service interruptions.']
    ]
  },
  disclaimer: {
    title: 'Disclaimer',
    intro: 'Important verification notes for property prices, inventory, RERA, media, and advisory content.',
    sections: [
      ['Verification required', 'Prices, availability, RERA references, payment plans, floor plans, possession timelines, and statutory charges must be verified with official documents before booking.'],
      ['Images and media', 'Images may include project visuals, supplied assets, representative imagery, or placeholders depending on listing status. Buyers should confirm actual specifications at the time of site visit and documentation review.'],
      ['Authorised partner labels', 'Where a listing states authorised channel partner status, it should be supported by internal business documentation. Public users may request confirmation before proceeding.'],
      ['No guaranteed returns', 'Any investment-oriented language is informational and does not guarantee returns, appreciation, rental income, resale demand, or future infrastructure completion.'],
      ['Buyer responsibility', 'Final decisions should be made after reviewing official documents, agreements, RERA records, payment schedules, and professional advice.']
    ]
  }
};

Object.entries(legalPages).forEach(([slug, page]) => {
  app.get(`/${slug}`, (req, res) => renderPage(res, 'legal', {
    page,
    meta: { title: `${page.title} | Kothiwala.com`, description: page.intro }
  }));
});

app.post('/enquire', (req, res) => {
  const returnTo = req.body.returnTo || req.headers.referer || '/contact';
  const downloadAfter = req.body.downloadAfter || '';
  const enquiry = {
    id: Date.now(),
    createdAt: new Date().toISOString(),
    name: req.body.name || '',
    phone: req.body.phone || '',
    email: req.body.email || '',
    interestedIn: req.body.interestedIn || '',
    configuration: req.body.configuration || '',
    preferredDate: req.body.preferredDate || '',
    preferredTime: req.body.preferredTime || '',
    pickupRequired: req.body.pickupRequired || '',
    leadIntent: req.body.leadIntent || '',
    status: 'new',
    assignedTo: '',
    followUpDate: '',
    notes: '',
    message: req.body.message || '',
    source: req.body.source || req.headers.referer || 'website'
  };
  const existing = readJson('enquiries.json');
  existing.push(enquiry);
  writeJson('enquiries.json', existing);
  console.log('New Kothiwala.com enquiry:', enquiry);
  if (req.body.source === 'brochure-download' && downloadAfter && downloadAfter !== '#') {
    return res.redirect(`${downloadAfter}${downloadAfter.includes('?') ? '&' : '?'}lead=brochure`);
  }
  res.redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}enquiry=sent`);
});

app.get('/robots.txt', (req, res) => {
  if (isMaintenanceMode() && !isAdmin(req)) {
    return res.type('text/plain').send('User-agent: *\nDisallow: /\n');
  }
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${BASE_URL}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const urls = ['/', '/properties', '/land', ...Object.keys(cityInfo).map(slug => `/properties/${slug}`), '/new-launches', '/ready-to-move', '/luxury-homes', '/commercial-properties', '/builders', '/about', '/contact', '/post-property', '/advisory', '/compare', '/privacy-policy', '/terms-and-conditions', '/disclaimer', ...Object.keys(localityPages), ...Object.keys(corridorPages).map(slug => `/corridors/${slug}`), ...advisoryPosts.map(post => `/advisory/${post.slug}`), ...publicProperties().map(p => `/property/${p.slug}`), ...builders.map(b => `/builder/${b.slug}`)];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${BASE_URL}${url}</loc><changefreq>weekly</changefreq></url>`).join('')}</urlset>`);
});

app.use((req, res) => {
  res.status(404);
  renderPage(res, '404', {
    meta: { title: 'Page Not Found | Kothiwala.com', description: 'The requested Kothiwala.com page could not be found.' }
  });
});

async function startServer() {
  const storageState = await storage.initialize({
    properties: rawProperties,
    builders,
    enquiries: readJson('enquiries.json'),
    partnerSubmissions: readJson('partner-submissions.json'),
    settings: readJson('settings.json')
  });

  properties.splice(0, properties.length, ...readJson('properties.json').map(enrichProperty));
  builders.splice(0, builders.length, ...readJson('builders.json'));

  app.listen(PORT, () => {
    console.log(`Kothiwala.com running at http://localhost:${PORT}`);
    console.log(`Storage mode: ${storageState.mode}`);
  });
}

startServer().catch(error => {
  console.error('Failed to start Kothiwala.com:', error);
  process.exit(1);
});
