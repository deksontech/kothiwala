const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const downloads = 'C:\\Users\\VIshal Gupta\\Downloads';
const imageDir = path.join(root, 'public', 'images');
const propertiesPath = path.join(root, 'data', 'properties.json');
const buildersPath = path.join(root, 'data', 'builders.json');

const assets = [
  ['Paras-Ekam-Homes-Sohna.jpg', 'paras-ekam-homes-sohna.jpg'],
  ['Paras-Ekam-Homes-Location-Map.png', 'paras-ekam-homes-location-map.png'],
  ['Paras-Ekam-Homes-Site-Plan.png', 'paras-ekam-homes-site-plan.png'],
  ['Rambha-Corona-Greens.jpg', 'rambha-corona-greens.jpg'],
  ['Rambha-Corona-Greens-Site-Plan.jpg', 'rambha-corona-greens-site-plan.jpg'],
  ['Rambha-Corona-Greens-Location-Map.jpg', 'rambha-corona-greens-location-map.jpg'],
  ['Pyramid-Green-Valley.jpg', 'pyramid-green-valley.jpg'],
  ['Pyramid-Green-Valley-Site-Plan.jpg', 'pyramid-green-valley-site-plan.jpg'],
  ['Pyramid-Green-Valley-Location-Map.jpg', 'pyramid-green-valley-location-map.jpg'],
  ['Supertech-Hill-Estate-Sohna.jpg', 'supertech-hill-estate-sohna.jpg'],
  ['Supertech-Hill-Estate-Location-Map-1536x932-1.jpg', 'supertech-hill-estate-location-map.jpg'],
  ['Supertech-Hill-Estate-Site-Plan-1536x1086-1.jpg', 'supertech-hill-estate-site-plan.jpg'],
  ['Supertech-Montana-View-Residences-Sohna.jpg', 'supertech-montana-view-residences-sohna.jpg'],
  ['Supertech-Montana-View-Residences-Price-List.jpg', 'supertech-montana-view-residences-price-list.jpg'],
  ['Supertech-Montana-View-Residences-Payment-Plan.jpg', 'supertech-montana-view-residences-payment-plan.jpg'],
  ['Supertech-Montana-View-Residences-2BHK-1200Sqft-Floor-Plan-1024x768.jpg', 'supertech-montana-2bhk-1200-floor-plan.jpg'],
  ['Supertech-Montana-View-Residences-2BHK-1275Sqft-Floor-Plan-1024x768.jpg', 'supertech-montana-2bhk-1275-floor-plan.jpg'],
  ['Supertech-Montana-View-Residences-2BHK-1440Sqft-Floor-Plan-1024x768.jpg', 'supertech-montana-2bhk-1440-floor-plan.jpg'],
  ['Supertech-Montana-View-Residences-3BHK-2225Sqft-Floor-Plan-1024x768.jpg', 'supertech-montana-3bhk-2225-floor-plan.jpg'],
  ['Supertech-Montana-View-Residences-3BHK-1685Sqft-Floor-Plan-1024x768.jpg', 'supertech-montana-3bhk-1685-floor-plan.jpg'],
  ['Supertech-Montana-View-Residences-4BHK-2695Sqft-Floor-Plan-1024x768.jpg', 'supertech-montana-4bhk-2695-floor-plan.jpg'],
  ['Supertech-Montana-View-Residences-Location-Map.jpg', 'supertech-montana-location-map.jpg'],
  ['Supertech-Montana-View-Residences-Site-Plan-1.jpg', 'supertech-montana-site-plan.jpg']
];

assets.forEach(([source, target]) => {
  const sourcePath = path.join(downloads, source);
  if (!fs.existsSync(sourcePath)) throw new Error(`Missing asset: ${sourcePath}`);
  fs.copyFileSync(sourcePath, path.join(imageDir, target));
});

const properties = JSON.parse(fs.readFileSync(propertiesPath, 'utf8'));
const builders = JSON.parse(fs.readFileSync(buildersPath, 'utf8'));

function nextId(items) {
  return Math.max(0, ...items.map(item => item.id || 0)) + 1;
}

function upsertBuilder(builder) {
  const index = builders.findIndex(item => item.slug === builder.slug);
  if (index === -1) builders.push({ id: nextId(builders), ...builder });
  else builders[index] = { ...builders[index], ...builder, id: builders[index].id };
}

function upsertProperty(property) {
  const index = properties.findIndex(item => item.slug === property.slug);
  if (index === -1) properties.push({ id: nextId(properties), ...property });
  else properties[index] = { ...properties[index], ...property, id: properties[index].id };
}

const common = {
  city: 'Gurgaon',
  citySlug: 'gurgaon',
  verified: true,
  verificationStatus: 'Verified by Kothiwala',
  verifiedBy: 'Kothiwala advisory team',
  authorisedChannelPartner: true,
  published: true,
  featured: true,
  luxury: false,
  newLaunch: false,
  readyToMove: false,
  priceUpdatedAt: 'Available through Kothiwala',
  availabilityUpdatedAt: 'Inventory check available through Kothiwala',
  reraCheckedAt: 'Available on request',
  brochureUrl: '#',
  builderContact: '+91 99996 24567'
};

[
  {
    slug: 'paras-buildtech',
    name: 'Paras Buildtech',
    logoMark: 'PB',
    profile: 'Paras Buildtech project inventory on Kothiwala.com is handled with Kothiwala as an authorised channel partner for buyer enquiries, plots and floors guidance, and site visit coordination.',
    yearsInMarket: 0,
    projectCount: 2,
    activeCities: ['Gurgaon'],
    speciality: 'Plots and independent floors',
    metaTitle: 'Paras Buildtech | Kothiwala.com',
    metaDescription: 'View Paras Buildtech project information and Kothiwala authorised inventory in South Gurgaon.'
  },
  {
    slug: 'rambha-constructions',
    name: 'Rambha Constructions',
    logoMark: 'RC',
    profile: 'Rambha Constructions inventory on Kothiwala.com is presented for authorised plotted-development enquiries, site visits, and documentation guidance through Kothiwala.',
    yearsInMarket: 0,
    projectCount: 1,
    activeCities: ['Gurgaon'],
    speciality: 'DDJAY plotted development',
    metaTitle: 'Rambha Constructions | Kothiwala.com',
    metaDescription: 'View Rambha Constructions plotted-development information and Kothiwala authorised inventory in Sohna.'
  },
  {
    slug: 'pyramid-infratech',
    name: 'Pyramid Infratech',
    logoMark: 'PY',
    profile: 'Pyramid Infratech inventory on Kothiwala.com is handled for authorised buyer enquiries, plotted-development guidance, price checks, and site visit coordination.',
    yearsInMarket: 0,
    projectCount: 1,
    activeCities: ['Gurgaon'],
    speciality: 'Residential plotted communities',
    metaTitle: 'Pyramid Infratech | Kothiwala.com',
    metaDescription: 'View Pyramid Green Valley and authorised Kothiwala inventory in South Gurgaon.'
  },
  {
    slug: 'supertech-group',
    name: 'Supertech Group',
    logoMark: 'ST',
    profile: 'Supertech Group inventory on Kothiwala.com is listed for authorised buyer enquiries, floor-plan guidance, price checks, and site visit coordination.',
    yearsInMarket: 0,
    projectCount: 2,
    activeCities: ['Gurgaon'],
    speciality: 'Apartments and plotted communities',
    metaTitle: 'Supertech Group | Kothiwala.com',
    metaDescription: 'View Supertech project information and authorised Kothiwala inventory in Sohna.'
  }
].forEach(upsertBuilder);

upsertProperty({
  ...common,
  slug: 'paras-ekam-homes-roseview-sector-5-sohna',
  title: 'Paras Ekam Homes',
  builder: 'Paras Buildtech',
  builderSlug: 'paras-buildtech',
  locality: 'Sector 5 Sohna',
  address: 'Sector 5 Sohna, Gurugram, Haryana 122102',
  propertyType: 'Plot',
  listingCategory: 'Ready to Move',
  status: 'Ready to Move',
  priceMin: 42500,
  priceMax: 42500,
  priceLabel: 'Rs. 42,500 Per Sq.Yards',
  configurations: ['Residential Plot'],
  areaRange: '100 - 179 sq. yards',
  carpetAreaRange: 'Plot area',
  superAreaRange: '900 sq.ft. reference',
  towerCount: '288 plots as supplied',
  floorRange: 'Plot development',
  possessionDate: 'Ready to Move',
  reraNumber: 'HARERA 38 of 2019',
  overview: 'Paras Ekam Homes Roseview is a verified Kothiwala authorised ready-to-move plotted community in Sector 5 Sohna, planned across landscaped greens, internal roads, controlled access, and DDJAY-style residential plotting.',
  projectSummary: 'The project is positioned for buyers who want an independent plot in South Gurgaon with plotted-development flexibility, green streetscapes, and quick access to NH-248A, KMP Expressway, Golf Course Road, and the wider Sohna corridor.',
  projectPhases: ['15-acre project area as supplied', '288 plots as supplied', 'Plot sizes from 100 to 179 sq. yards as supplied', 'License LC 3712 as supplied', 'PMAY subsidy reference as supplied'],
  highlights: ['Ready-to-move plotted community', 'Gated community', 'Controlled entry and exit', 'Three-tier security', 'Wide internal roads', 'Pedestrian walkways', 'Underground electricity', 'Streetscaping and lighting', 'Themed gardens and open landscapes'],
  amenities: ['Gated Community', 'Controlled Entry and Exit', 'CCTV at Entry and Exit', 'Three Tier Security', 'Wide Internal Roads', 'Pedestrian Walkways', 'Traffic Management', 'Underground Electricity', 'Sewage Lines', 'Street Lighting', 'Amphitheatre', 'Water Body', 'Outdoor Benches', 'Kids Play Area', 'Yoga and Meditation Area', 'Jogging Track'],
  floorPlans: ['Residential plots - 100 to 179 sq. yards'],
  floorPlanImages: [],
  gallery: ['/images/paras-ekam-homes-sohna.jpg', '/images/paras-ekam-homes-location-map.png', '/images/paras-ekam-homes-site-plan.png'],
  locationAdvantages: ['Approx. 2 minutes from NH-248A as supplied', 'Approx. 15 minutes from KMP Expressway as supplied', 'Approx. 20 minutes from Golf Course Road as supplied', 'Approx. 45 minutes from IGI Airport as supplied', 'Healthcare, education, hotels and resorts in the broader Sohna region'],
  nearbyLandmarks: ['NH-248A', 'KMP Expressway', 'Golf Course Road', 'Damdama Lake', 'GD Goenka World School', 'KR Mangalam University'],
  heroImage: '/images/paras-ekam-homes-sohna.jpg',
  readyToMove: true,
  descriptionShort: 'Verified ready-to-move plotted community in Sector 5 Sohna with Kothiwala as authorised channel partner.',
  verificationNotes: 'Kothiwala.com is the authorised channel partner for Paras Ekam Homes. Current plot inventory, price, payment terms, EDC/IDC, possession charges, and booking documentation can be confirmed through Kothiwala.',
  extraCharges: ['EDC/IDC charges as supplied', 'GST and possession charges as applicable', 'Registration, stamp duty and applicable taxes extra', 'PLC park-facing and corner charges as supplied'],
  paymentPlans: [
    { name: 'Time Linked Payment Plan', rows: [['On booking', '10% of total cost'], ['Within 30 days', '40% of total cost'], ['On or before 31 Dec 2021', '50% of total cost plus possession charge']] },
    { name: 'Down Payment Plan', rows: [['On booking', '10% of total cost'], ['Within 45 days', '85% of total cost'], ['On possession offer', '5% of total cost plus possession charge']] }
  ],
  priceList: [{ tower: 'Paras Ekam Homes', type: 'BSP', unitSuperArea: '100 - 179 sq. yards', reraCarpetArea: 'Plot area', balconyArea: 'Not applicable', parkFacingPrice: 'Rs. 42,500 per sq. yard', aravaliFacingPrice: 'PLC as applicable', accommodation: 'Residential plots' }],
  mapAssets: {
    locationMap: { title: 'Location Map', image: '/images/paras-ekam-homes-location-map.png' },
    sitePlan: { title: 'Site Plan', image: '/images/paras-ekam-homes-site-plan.png' }
  },
  notes: ['Prices and plot inventory are subject to confirmation.', 'Kothiwala is the authorised channel partner for this listing.'],
  metaTitle: 'Paras Ekam Homes Roseview in Sector 5 Sohna | Kothiwala.com',
  metaDescription: 'Explore Paras Ekam Homes Roseview ready-to-move plots in Sector 5 Sohna with price guidance, site plan, location map, and Kothiwala authorised support.'
});

upsertProperty({
  ...common,
  slug: 'rambha-corona-greens-sector-5-sohna',
  title: 'Rambha Corona Greens',
  builder: 'Rambha Constructions',
  builderSlug: 'rambha-constructions',
  locality: 'Sector 5 Sohna',
  address: 'Sohna, Haryana',
  propertyType: 'Plot',
  listingCategory: 'Under Construction',
  status: 'Under Construction',
  priceMin: 31000,
  priceMax: 31000,
  priceLabel: 'Rs. 31,000 Per sq. Yards',
  configurations: ['Residential Plot'],
  areaRange: '87 - 179 sq. yards',
  carpetAreaRange: 'Plot area',
  superAreaRange: '785 - 1,572 sq.ft.',
  towerCount: '113 plots as supplied',
  floorRange: 'Plot development',
  possessionDate: 'Under Construction',
  reraNumber: 'HARERA 01 of 2020',
  overview: 'Rambha Corona Greens is a verified Kothiwala authorised plotted township in Sector 5 Sohna, planned across 12.11 acres with Aravalli views, landscaped greens, DDJAY-style plotting, and a clean residential environment.',
  projectSummary: 'The development is suited for buyers seeking affordable residential plots in Sohna with green open areas, basic community amenities, and connectivity toward KMP Expressway, Golf Course Road and the DMIC corridor.',
  projectPhases: ['12.11-acre land parcel as supplied', '113 plots as supplied', 'Plot sizes from 87 to 179 sq. yards as supplied', 'License 101 of 2019 as supplied', 'DDJAY framework references as supplied'],
  highlights: ['Affordable plotted township', 'Haryana Government approval reference as supplied', 'RERA registered as supplied', 'Aravalli-view setting', 'DDJAY plotted-development format', 'Gated community', '24x7 security with CCTV surveillance'],
  amenities: ['Play Area', 'Lush Green Parks', 'Yoga and Meditation Zone', 'Jogging Tracks', 'Party and Event Lawn', 'Oxirich Gardens', 'Badminton Court', 'Volleyball Court', 'Multipurpose Room', 'Gated Community', '24x7 Security', 'Power Backup'],
  floorPlans: ['Residential plots - 87 to 179 sq. yards'],
  floorPlanImages: [],
  gallery: ['/images/rambha-corona-greens.jpg', '/images/rambha-corona-greens-location-map.jpg', '/images/rambha-corona-greens-site-plan.jpg'],
  locationAdvantages: ['Close to DMIC corridor as supplied', 'Approx. 15 minutes to KMP Expressway as supplied', 'Approx. 10-15 minutes from Golf Course Road as supplied', 'Close to IMT Sohna and Sports City as supplied', 'Schools, universities, hotels and resorts nearby in the broader corridor'],
  nearbyLandmarks: ['KMP Expressway', 'Golf Course Road', 'IMT Sohna', 'GD Goenka World School', 'KR Mangalam University', 'DPS', 'Ryan International School'],
  heroImage: '/images/rambha-corona-greens.jpg',
  descriptionShort: 'Verified under-construction DDJAY plotted township in Sector 5 Sohna with Kothiwala authorised support.',
  verificationNotes: 'Kothiwala.com is the authorised channel partner for Rambha Corona Greens. Current inventory, price sheet, EDC/IDC, IFMS, connection charges, RERA documents and booking steps can be confirmed through Kothiwala.',
  extraCharges: ['EDC/IDC at supplied rates', 'IFMS at supplied rates', 'Electrical and water connection charges as supplied', 'PLC and statutory charges as applicable'],
  paymentPlans: [
    { name: 'Down Payment Plan', rows: [['Booking amount', '10% of BSP'], ['Within 30 days', '80% of BSP plus 100% EDC and IDC'], ['On possession offer', '10% of BSP plus IFMS and possession charges']] },
    { name: 'Development Linked Installment Plan', rows: [['Booking amount', '10% of BSP'], ['Leveling work', '15% of BSP'], ['Sewage line work', '15% of BSP'], ['Storm water line work', '10% of BSP plus 50% EDC and IDC'], ['Water line work', '10% of BSP plus 50% EDC and IDC'], ['Internal roads', '15% of BSP'], ['Street pole work', '15% of BSP'], ['Possession offer', '10% of BSP plus IFMS and possession charges']] }
  ],
  priceList: [{ tower: 'Rambha Corona Greens', type: 'BSP', unitSuperArea: '87 - 179 sq. yards', reraCarpetArea: 'Plot area', balconyArea: 'Not applicable', parkFacingPrice: 'Rs. 31,000 per sq. yard', aravaliFacingPrice: 'PLC as applicable', accommodation: 'Residential plots' }],
  mapAssets: {
    locationMap: { title: 'Location Map', image: '/images/rambha-corona-greens-location-map.jpg' },
    sitePlan: { title: 'Site Plan', image: '/images/rambha-corona-greens-site-plan.jpg' }
  },
  notes: ['Prices and inventory are subject to confirmation.', 'Kothiwala is the authorised channel partner for this listing.'],
  metaTitle: 'Rambha Corona Greens in Sector 5 Sohna | Kothiwala.com',
  metaDescription: 'Explore Rambha Corona Greens plotted township in Sohna with price guidance, location map, site plan, amenities, and Kothiwala authorised support.'
});

upsertProperty({
  ...common,
  slug: 'pyramid-green-valley-sector-35-sohna',
  title: 'Pyramid Green Valley',
  builder: 'Pyramid Infratech',
  builderSlug: 'pyramid-infratech',
  locality: 'Sector 35 Sohna',
  address: 'Dhunela, South of Gurugram, Sohna Road, Sector 35, Gurugram, Haryana 122018',
  propertyType: 'Plot',
  listingCategory: 'Under Construction',
  status: 'Under Construction',
  priceMin: 50000,
  priceMax: 53000,
  priceLabel: 'Rs. 50,000 Per sq. Yards',
  configurations: ['Residential Plot'],
  areaRange: '145 - 169 sq. yards',
  carpetAreaRange: 'Plot area',
  superAreaRange: '1,305 sq.ft. reference',
  towerCount: '225 plots and 10 blocks as supplied',
  floorRange: 'Plot development',
  possessionDate: 'Under Construction',
  reraNumber: 'HARERA 45 of 2019',
  overview: 'Pyramid Green Valley is a verified Kothiwala authorised plotted township in Sector 35 Sohna, planned across 12.41875 acres with residential plots, green landscaping, internal roads and DDJAY-aligned community planning.',
  projectSummary: 'The project is positioned for plot buyers looking at the Sohna Road growth corridor with planned recreation, security, green walkways and access toward key Gurgaon locations.',
  projectPhases: ['12.41875-acre project area as supplied', '225 plots as supplied', '10 blocks as supplied', 'Plot sizes from 145 to 169 sq. yards as supplied', 'License 23 of 2019 as supplied'],
  highlights: ['DDJAY residential layout references', 'Recreation activities in a large land parcel', 'Meticulously planned layout zoning', 'Evergreen trees along walkways', 'Rainwater harvesting through recharge pits', 'Well-looped road network', '24x7 security system'],
  amenities: ['Ridge Seating OAT', 'O2 Park', 'Jogging Track', 'Cricket Net', 'Futsal Yard', 'Badminton Court', 'Kids Play Area', 'JNJ Slides', 'The Rivulet', 'Yoga and Meditation Block', '24x7 Security', 'Open Amphitheatre'],
  floorPlans: ['Residential plots - 145 to 169 sq. yards'],
  floorPlanImages: [],
  gallery: ['/images/pyramid-green-valley.jpg', '/images/pyramid-green-valley-location-map.jpg', '/images/pyramid-green-valley-site-plan.jpg'],
  locationAdvantages: ['Approx. 45 minutes from airport as supplied', 'Approx. 40 minutes from railway station as supplied', 'Approx. 15 minutes from Rajiv Chowk as supplied', 'Nearest metro references include Huda City Centre and Sikandarpur as supplied', 'Schools, hospitals, shopping and banks in the broader region'],
  nearbyLandmarks: ['Rajiv Chowk', 'Huda City Centre', 'Sikandarpur', 'Ryan International School', 'KR Mangalam University', 'GD Goenka World School', 'DPS Maruti Kunj', 'KIIT College of Engineering'],
  heroImage: '/images/pyramid-green-valley.jpg',
  descriptionShort: 'Verified plotted community in Sector 35 Sohna with Kothiwala as authorised channel partner.',
  verificationNotes: 'Kothiwala.com is the authorised channel partner for Pyramid Green Valley. Current plot inventory, price, payment terms, EDC/IDC, IFMS, club charges and booking documentation can be confirmed through Kothiwala.',
  extraCharges: ['EDC/IDC at supplied rates', 'IFMS at supplied rates', 'Club membership as supplied', 'Power backup and statutory charges as applicable'],
  paymentPlans: [
    { name: 'Development Linked Payment Plan', rows: [['Booking', '10% of sale price'], ['Within 45 days', '15% of sale price'], ['Leveling and land surveying', '15% of sale price'], ['Sewerage work', '15% of sale price'], ['Water work', '15% of sale price'], ['Electrification work', '15% of sale price'], ['Internal roads and landscaping', '10% of sale price'], ['Possession offer', '5% of sale price']] },
    { name: 'Down Payment Plan', rows: [['Booking', '10% of sale price'], ['Within 45 days / agreement', '80% of sale price'], ['Possession offer', '10% of sale price']] }
  ],
  priceList: [
    { tower: 'Pyramid Green Valley', type: 'West / South Facing', unitSuperArea: '145 - 169 sq. yards', reraCarpetArea: 'Plot area', balconyArea: 'Not applicable', parkFacingPrice: 'Rs. 50,000 per sq. yard', aravaliFacingPrice: 'Available on request', accommodation: 'Residential plots' },
    { tower: 'Pyramid Green Valley', type: 'East / North Facing', unitSuperArea: '145 - 169 sq. yards', reraCarpetArea: 'Plot area', balconyArea: 'Not applicable', parkFacingPrice: 'Rs. 52,000 per sq. yard', aravaliFacingPrice: 'Available on request', accommodation: 'Residential plots' },
    { tower: 'Pyramid Green Valley', type: 'Corner', unitSuperArea: '145 - 169 sq. yards', reraCarpetArea: 'Plot area', balconyArea: 'Not applicable', parkFacingPrice: 'Rs. 53,000 per sq. yard', aravaliFacingPrice: 'Available on request', accommodation: 'Residential plots' }
  ],
  mapAssets: {
    locationMap: { title: 'Location Map', image: '/images/pyramid-green-valley-location-map.jpg' },
    sitePlan: { title: 'Site Plan', image: '/images/pyramid-green-valley-site-plan.jpg' }
  },
  notes: ['Prices and inventory are subject to confirmation.', 'Kothiwala is the authorised channel partner for this listing.'],
  metaTitle: 'Pyramid Green Valley in Sector 35 Sohna | Kothiwala.com',
  metaDescription: 'Explore Pyramid Green Valley plots in Sector 35 Sohna with price guidance, payment plans, site plan, location map, and authorised Kothiwala support.'
});

upsertProperty({
  ...common,
  slug: 'supertech-hill-estate-sector-2-sohna',
  title: 'Supertech Hill Estate',
  builder: 'Supertech Group',
  builderSlug: 'supertech-group',
  locality: 'Sector 2 Sohna',
  address: 'Sohna - Gurgaon Road, Sohna Rural, Haryana 122103',
  propertyType: 'Plot',
  listingCategory: 'Under Construction',
  status: 'Under Construction',
  priceMin: 47500,
  priceMax: 47500,
  priceLabel: 'Rs. 47,500 Per sq. Yards',
  configurations: ['Residential Plot'],
  areaRange: '105 sq. yards',
  carpetAreaRange: 'Plot area',
  superAreaRange: '945 sq.ft. reference',
  towerCount: '184 plots as supplied',
  floorRange: 'Plot development',
  possessionDate: 'Under Construction',
  reraNumber: 'HARERA 01 of 2021',
  overview: 'Supertech Hill Estate is a verified Kothiwala authorised DDJAY plotted development in Sector 2 Sohna, planned around Aravalli views, green spaces, community facilities and a nature-led residential setting.',
  projectSummary: 'The project is suited for buyers seeking affordable plots in Sohna with gated planning, security, green parks, water supply, and access to education, healthcare and retail in the surrounding Gurgaon-Sohna corridor.',
  projectPhases: ['8.5916-acre project area as supplied', '184 plots as supplied', '30% green area reference as supplied', '105 sq. yard plot size reference as supplied', 'License 39 of 2020 as supplied'],
  highlights: ['Aravalli range views', 'Gated society', 'Parks and children play area', 'Jogging and cycling tracks', 'Cricket avenues', 'Golf putting greens', 'CCTV surveillance', 'Yoga and meditation pavilions', 'Part of 140-acre development as supplied'],
  amenities: ['Gated Community', '24x7 Water Supply', '24x7 Security', 'Manicured Green Parks', 'Controlled Entry and Exit', 'Underground Electricity', 'Kids Play Area', 'Yoga Space', 'Running Track', 'Community Space', 'Power Backup'],
  floorPlans: ['Residential plots - 105 sq. yards'],
  floorPlanImages: [],
  gallery: ['/images/supertech-hill-estate-sohna.jpg', '/images/supertech-hill-estate-location-map.jpg', '/images/supertech-hill-estate-site-plan.jpg'],
  locationAdvantages: ['Located on rapidly developing Sohna Road', 'Close to GD Goenka University and KR Mangalam University', 'Schools, hospitals, commercial complexes and residential communities nearby', 'Nearby educational references include Ryan International and IBS Gurgaon', 'Healthcare references include Fortis and Medanta in the broader region'],
  nearbyLandmarks: ['GD Goenka University', 'KR Mangalam University', 'Ryan International School', 'IBS Gurgaon', 'Fortis Hospital', 'Medanta Hospital', 'MGF Mall', 'Ambience Mall'],
  heroImage: '/images/supertech-hill-estate-sohna.jpg',
  descriptionShort: 'Verified DDJAY plotted development in Sector 2 Sohna with Kothiwala as authorised channel partner.',
  verificationNotes: 'Kothiwala.com is the authorised channel partner for Supertech Hill Estate. Current plot availability, price list, EDC/IDC, IFMS, PLC and booking documentation can be confirmed through Kothiwala.',
  extraCharges: ['IFMS as supplied', 'Electrical and water charges as applicable', 'EDC/IDC extra as supplied', 'Government levies extra as applicable', 'PLC charges as supplied'],
  paymentPlans: [
    { name: 'Development Linked Payment Plan', rows: [['On booking', '10% of total price'], ['On allotment / within 30 days', '10% of total price'], ['Within 60 days', '10% of total price'], ['Sewage / drainage work', '20% of total price'], ['Internal roads', '20% of total price'], ['Electric street poles', '20% of total price'], ['Possession offer', '10% of total price']] }
  ],
  priceList: [{ tower: 'Supertech Hill Estate', type: 'Effective Price', unitSuperArea: '105 sq. yards', reraCarpetArea: 'Plot area', balconyArea: 'Not applicable', parkFacingPrice: 'Rs. 47,500 per sq. yard', aravaliFacingPrice: 'PLC as applicable', accommodation: 'Residential plots' }],
  mapAssets: {
    locationMap: { title: 'Location Map', image: '/images/supertech-hill-estate-location-map.jpg' },
    sitePlan: { title: 'Site Plan', image: '/images/supertech-hill-estate-site-plan.jpg' }
  },
  notes: ['Prices and inventory are subject to confirmation.', 'Kothiwala is the authorised channel partner for this listing.'],
  metaTitle: 'Supertech Hill Estate in Sector 2 Sohna | Kothiwala.com',
  metaDescription: 'Explore Supertech Hill Estate plots in Sector 2 Sohna with price guidance, payment plan, location map, site plan, and Kothiwala authorised support.'
});

upsertProperty({
  ...common,
  slug: 'supertech-montana-view-residences-sohna',
  title: 'Supertech Montana View Residences',
  builder: 'Supertech Group',
  builderSlug: 'supertech-group',
  locality: 'Sohna Rural',
  address: 'Sohna - Gurgaon Road, Sohna Rural, Haryana 122103',
  propertyType: 'Apartment',
  listingCategory: 'Under Construction',
  status: 'Under Construction',
  priceMin: 4740000,
  priceMax: 0,
  priceLabel: 'Rs. 47.40 Lakh Onwards',
  configurations: ['2 BHK', '3 BHK', '4 BHK'],
  areaRange: '1,200 - 2,695 sq.ft.',
  carpetAreaRange: 'Configuration-wise details available on request',
  superAreaRange: '1,200 - 2,695 sq.ft.',
  towerCount: 'Part of 140-acre development as supplied',
  floorRange: 'Floor-wise details available on request',
  possessionDate: 'Under Construction',
  reraNumber: 'RERA details available on request',
  overview: 'Supertech Montana View Residences is a verified Kothiwala authorised apartment listing on Sohna-Gurgaon Road, positioned within a large nature-led development with Aravalli views, spacious rooms and lifestyle amenities.',
  projectSummary: 'The project is designed for buyers seeking apartment living near the Aravalli side of Sohna with access to green surroundings, club-style amenities, floor-plan options and Gurgaon corridor connectivity.',
  projectPhases: ['Part of lush 140-acre development as supplied', '2, 3 and 4 BHK residence options', 'Floor plans from 1,200 to 2,695 sq.ft. supplied', 'Price list and payment plan images available in gallery'],
  highlights: ['Aravalli range views', 'Super-sized rooms with well-appointed windows', 'Automatic boom barriers and CCTV', 'Laminated wooden flooring in master bedroom', 'Mini theatre', 'Multi-purpose party avenue', 'Golf putting greens', 'Jogging and cycling tracks', 'Indoor games area'],
  amenities: ['Banquet Hall', 'Yoga Room', 'Cycling Track', 'Fully Loaded Gymnasium', 'Cricket Net', 'Games Room', 'Spa', 'Kids Play Zone', 'Tennis Court', 'Badminton Court', 'Library', 'Guest Suites', 'Mini Theatre', 'Golf Putting Greens', 'Indoor Games'],
  floorPlans: ['2 BHK - 1,200 sq.ft.', '2 BHK - 1,275 sq.ft.', '2 BHK - 1,440 sq.ft.', '3 BHK - 1,685 sq.ft.', '3 BHK - 2,225 sq.ft.', '4 BHK - 2,695 sq.ft.'],
  floorPlanImages: [
    { title: '2 BHK - 1,200 sq.ft.', image: '/images/supertech-montana-2bhk-1200-floor-plan.jpg' },
    { title: '2 BHK - 1,275 sq.ft.', image: '/images/supertech-montana-2bhk-1275-floor-plan.jpg' },
    { title: '2 BHK - 1,440 sq.ft.', image: '/images/supertech-montana-2bhk-1440-floor-plan.jpg' },
    { title: '3 BHK - 1,685 sq.ft.', image: '/images/supertech-montana-3bhk-1685-floor-plan.jpg' },
    { title: '3 BHK - 2,225 sq.ft.', image: '/images/supertech-montana-3bhk-2225-floor-plan.jpg' },
    { title: '4 BHK - 2,695 sq.ft.', image: '/images/supertech-montana-4bhk-2695-floor-plan.jpg' }
  ],
  gallery: ['/images/supertech-montana-view-residences-sohna.jpg', '/images/supertech-montana-view-residences-price-list.jpg', '/images/supertech-montana-view-residences-payment-plan.jpg', '/images/supertech-montana-site-plan.jpg'],
  locationAdvantages: ['Approx. 10 km from Golf Course Extension Road and 14 km from Rajiv Chowk as supplied', 'Proposed flyovers at Subhash Chowk and Badshahpur referenced in supplied notes', 'IMT Sohna with operational companies nearby as supplied', 'Approx. 4 km from Ascendas IT/ITES SEZ as supplied', 'Approx. 30 minutes from IGI Airport as supplied'],
  nearbyLandmarks: ['Golf Course Extension Road', 'Rajiv Chowk', 'IMT Sohna', 'Ascendas IT/ITES SEZ', 'IGI Airport', 'Max Hospital', 'Fortis Hospital', 'GD Goenka World School', 'KR Mangalam University'],
  heroImage: '/images/supertech-montana-view-residences-sohna.jpg',
  descriptionShort: 'Verified apartments on Sohna-Gurgaon Road with Aravalli views and Kothiwala authorised support.',
  verificationNotes: 'Kothiwala.com is the authorised channel partner for Supertech Montana View Residences. Current availability, price list, payment plan, floor choices, RERA details and booking documentation can be confirmed through Kothiwala.',
  extraCharges: ['Covered parking, electricity installation, power backup, club membership, IFMS and EDC/IDC as supplied in price list image', 'Statutory charges as applicable'],
  paymentPlans: [
    { name: 'Payment Plans', rows: [['Subvention Plan', 'As per supplied payment plan image'], ['Possession Link Plan', 'As per supplied payment plan image'], ['Assured Return Plan', 'As per supplied payment plan image'], ['Construction Link Plan', 'As per supplied payment plan image'], ['Down Payment Plan', 'As per supplied payment plan image']] }
  ],
  priceList: [{ tower: 'Montana View', type: 'Apartments', unitSuperArea: '1,200 - 2,695 sq.ft.', reraCarpetArea: 'Available on request', balconyArea: 'Available on request', parkFacingPrice: 'Rs. 47.40 Lakh onwards', aravaliFacingPrice: 'Available on request', accommodation: '2, 3 and 4 BHK residences' }],
  mapAssets: {
    priceList: { title: 'Price List', image: '/images/supertech-montana-view-residences-price-list.jpg' },
    paymentPlan: { title: 'Payment Plan', image: '/images/supertech-montana-view-residences-payment-plan.jpg' },
    locationMap: { title: 'Location Map', image: '/images/supertech-montana-location-map.jpg' },
    sitePlan: { title: 'Site Plan', image: '/images/supertech-montana-site-plan.jpg' }
  },
  notes: ['Prices and availability are subject to confirmation.', 'Kothiwala is the authorised channel partner for this listing.'],
  metaTitle: 'Supertech Montana View Residences in Sohna | Kothiwala.com',
  metaDescription: 'Explore Supertech Montana View Residences with floor plans, price guidance, payment plan, location map, site plan, and Kothiwala authorised support.'
});

fs.writeFileSync(propertiesPath, `${JSON.stringify(properties, null, 2)}\n`);
fs.writeFileSync(buildersPath, `${JSON.stringify(builders, null, 2)}\n`);

console.log('Added/updated April 20 property batch');
