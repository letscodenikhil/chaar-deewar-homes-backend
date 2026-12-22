import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Property, buildSlug } from './models/Property.js';
import { Inquiry } from './models/Inquiry.js';
import { User } from './models/User.js';

const SAMPLE_PROPERTIES = [
  {
    title: 'The Sandstone Courtyard Villa',
    purpose: 'sale',
    type: 'villa',
    status: 'available',
    price: 68500000,
    areaSqFt: 4850,
    bedrooms: 5,
    bathrooms: 6,
    parking: 3,
    city: 'Gurugram',
    locality: 'DLF Phase 1',
    address: 'Block E, Near Arjun Marg, DLF Phase 1, Gurugram',
    description:
      'A serene architectural villa crafted in natural Dholpur sandstone and Burma teak. Designed around a double-height courtyard and reflection pool, the residence offers private guest quarters, a landscaped terrace lounge, Italian marble flooring, and full home automation.',
    features: [
      'Private Courtyard Pool',
      'Home Automation',
      'Italian Marble',
      'Servant Quarters',
      'Solar Backup',
      'EV Charging Bay',
      '24×7 Security',
    ],
    images: ['/images/hero-villa.jpg', '/images/prop-penthouse.jpg'],
    featured: true,
    reraId: 'RC/REP/HARERA/GGM/2024/418',
    facing: 'North-East',
    possession: 'Ready to Move',
    views: 342,
  },
  {
    title: 'Skyline Travertine Penthouse',
    purpose: 'sale',
    type: 'penthouse',
    status: 'available',
    price: 49500000,
    areaSqFt: 3620,
    bedrooms: 4,
    bathrooms: 5,
    parking: 3,
    city: 'Gurugram',
    locality: 'Golf Course Road',
    address: 'Sector 42, Golf Course Road, Gurugram',
    description:
      'Sun-drenched corner penthouse with wraparound floor-to-ceiling glazing framing Aravalli greens and city lights. Finished with honed travertine stone, a bespoke Poggenpohl kitchen, private lift lobby, and a 700 sq. ft. sky deck tailored for evening entertaining.',
    features: [
      'Private Lift Lobby',
      'Wraparound Terrace',
      'Concierge Desk',
      'Modular Kitchen',
      'Clubhouse & Spa',
      'VRV Air Conditioning',
    ],
    images: ['/images/prop-penthouse.jpg', '/images/hero-villa.jpg'],
    featured: true,
    reraId: 'RC/REP/HARERA/GGM/2023/809',
    facing: 'East',
    possession: 'Ready to Move',
    views: 289,
  },
  {
    title: 'Aravalli Crest 3BHK Residence',
    purpose: 'sale',
    type: 'apartment',
    status: 'available',
    price: 23500000,
    areaSqFt: 2240,
    bedrooms: 3,
    bathrooms: 4,
    parking: 2,
    city: 'Noida',
    locality: 'Sector 44',
    address: 'Tower B, Crest Residences, Sector 44, Noida',
    description:
      'Boutique low-density apartment featuring deep timber-louvered balconies, cross-ventilated bedrooms, and a spacious family lounge. Located minutes from the expressway with top international schools and wellness clubs nearby.',
    features: [
      'Low-Density Tower',
      'Deep Balcony Planters',
      'Olympic Lap Pool',
      'Basement Parking',
      'Kids Play Court',
      'Power Backup',
    ],
    images: ['/images/prop-apartment.jpg', '/images/prop-penthouse.jpg'],
    featured: true,
    reraId: 'UPRERAPRJ492018',
    facing: 'North',
    possession: 'Ready to Move',
    views: 215,
  },
  {
    title: 'Meridian Glass Office & Retail Suite',
    purpose: 'rent',
    type: 'commercial',
    status: 'available',
    price: 275000,
    areaSqFt: 3100,
    bedrooms: 0,
    bathrooms: 3,
    parking: 4,
    city: 'Gurugram',
    locality: 'Cyberhub Corridor',
    address: 'Level 3, Meridian Plaza, DLF Phase 2, Gurugram',
    description:
      'Grade-A boutique commercial floor plate with dramatic double-height lobby access, vertical concrete sunshades, and unobstructed column-free interiors. Ideal for design studios, wealth advisory practices, or flagship showrooms.',
    features: [
      'Grade-A Glass Facade',
      'High-Speed Elevators',
      '100% Power Backup',
      'Visitor Plaza Parking',
      'Metro Connectivity',
      'Fire & Life Safety Certified',
    ],
    images: ['/images/prop-commercial.jpg'],
    featured: true,
    reraId: 'RC/REP/HARERA/GGM/2022/115',
    facing: 'West',
    possession: 'Immediate Lease',
    views: 178,
  },
  {
    title: 'Oakwood Gated Residential Plot',
    purpose: 'sale',
    type: 'plot',
    status: 'available',
    price: 18500000,
    areaSqFt: 2700,
    bedrooms: 0,
    bathrooms: 0,
    parking: 0,
    city: 'Jaipur',
    locality: 'Vaishali Nagar West',
    address: 'Plot 24, Avenue Greens, Vaishali Nagar West, Jaipur',
    description:
      'Clear-title, east-facing freehold plot (300 sq. yds.) nestled along a quiet 60-ft tree-lined avenue inside a gated township. Underground utilities, boundary walls, rainwater harvesting, and park-facing frontage are already complete.',
    features: [
      'Freehold Clear Title',
      'Park-Facing Corner',
      '60-ft Avenue Road',
      'Underground Utilities',
      'Gated Perimeter',
      'Loan Approved',
    ],
    images: ['/images/prop-plot.jpg'],
    featured: true,
    reraId: 'RAJ/P/2024/2891',
    facing: 'East',
    possession: 'Immediate Registry',
    views: 164,
  },
  {
    title: 'Banyan Grove Weekend Farmhouse',
    purpose: 'sale',
    type: 'farmhouse',
    status: 'available',
    price: 82000000,
    areaSqFt: 10890,
    bedrooms: 4,
    bathrooms: 5,
    parking: 6,
    city: 'New Delhi',
    locality: 'Chhatarpur Farms',
    address: 'Green Lane, Chhatarpur Enclave, South Delhi',
    description:
      'A tranquil retreat on a lush quarter-acre parcel framed by mature palms and manicured lawns. Features a temperature-controlled infinity pool, shaded teakwood pergola deck, outdoor bar pavilion, and a light-filled single-level residence.',
    features: [
      'Infinity Swimming Pool',
      'Timber Pergola Deck',
      'Landscaped Lawn',
      'Staff Cottages',
      'Organic Kitchen Garden',
      'Private Driveway',
    ],
    images: ['/images/prop-farmhouse.jpg', '/images/hero-villa.jpg'],
    featured: true,
    reraId: 'DL/EST/2024/092',
    facing: 'North-East',
    possession: 'Ready to Move',
    views: 412,
  },
  {
    title: 'South Park Furnished 3BHK Flat',
    purpose: 'rent',
    type: 'apartment',
    status: 'available',
    price: 95000,
    areaSqFt: 1980,
    bedrooms: 3,
    bathrooms: 3,
    parking: 2,
    city: 'New Delhi',
    locality: 'Panchsheel Park',
    address: 'Second Floor, South Block, Panchsheel Park, New Delhi',
    description:
      'Freshly renovated builder floor with private lift access, warm hardwood finishes, sunlit living-dining room, and dedicated study nook. Ideal for diplomats, corporate executives, and growing families seeking a peaceful tree-lined street.',
    features: [
      'Fully Furnished',
      'Dedicated Lift',
      'Split ACs Installed',
      'Modular Kitchen',
      'Gated Lane Security',
      'Pet Friendly',
    ],
    images: ['/images/prop-apartment.jpg'],
    featured: false,
    reraId: 'DL/RNT/2025/214',
    facing: 'South-East',
    possession: 'Available Immediately',
    views: 129,
  },
  {
    title: 'Heritage Boulevard Showroom Space',
    purpose: 'sale',
    type: 'commercial',
    status: 'under_offer',
    price: 39000000,
    areaSqFt: 2450,
    bedrooms: 0,
    bathrooms: 2,
    parking: 3,
    city: 'Jaipur',
    locality: 'C-Scheme',
    address: 'Ground Floor, Bhagwan Das Road, C-Scheme, Jaipur',
    description:
      'High-visibility corner retail showroom with wide stone frontage and generous ceiling height in Jaipur’s premier commercial address. Strong rental yield history with blue-chip tenant demand.',
    features: [
      'Main Road Frontage',
      'Double-Height Glass',
      'High Rental Yield',
      'Dedicated Washrooms',
      'Power Backup',
    ],
    images: ['/images/prop-commercial.jpg'],
    featured: false,
    reraId: 'RAJ/C/2023/1744',
    facing: 'North',
    possession: 'Ready to Move',
    views: 97,
  },
  {
    title: 'Saffron Meadow Villa Plot',
    purpose: 'sale',
    type: 'plot',
    status: 'available',
    price: 12800000,
    areaSqFt: 1800,
    bedrooms: 0,
    bathrooms: 0,
    parking: 0,
    city: 'Noida',
    locality: 'Sector 150',
    address: 'Pocket C, Sports City Greens, Sector 150, Noida',
    description:
      'Well-proportioned 200 sq. yd. plot located inside Noida’s greenest residential sector. Surrounded by jogging trails, golf greens, and upcoming airport expressway connectivity for strong capital appreciation.',
    features: [
      'Green Belt Vicinity',
      'Expressway Access',
      'Bank Loan Ready',
      'Wide Internal Roads',
      'Stormwater Drainage',
    ],
    images: ['/images/prop-plot.jpg'],
    featured: false,
    reraId: 'UPRERAPRJ774122',
    facing: 'North-West',
    possession: 'Immediate Registry',
    views: 118,
  },
];

async function seed() {
  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@nikhilestates.in').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@2026';
  const adminName = process.env.ADMIN_NAME || 'Nikhil Sharma';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      phone: '+91 98110 45210',
    });
    console.log(`[Seed] Created admin user: ${adminEmail}`);
  } else {
    console.log(`[Seed] Admin user already exists: ${adminEmail}`);
  }

  const existingCount = await Property.countDocuments();
  let createdProperties = [];

  if (existingCount === 0) {
    const docs = SAMPLE_PROPERTIES.map((prop) => ({
      ...prop,
      slug: buildSlug(prop.title),
    }));
    createdProperties = await Property.insertMany(docs);
    console.log(`[Seed] Inserted ${createdProperties.length} properties into MongoDB Atlas.`);
  } else {
    createdProperties = await Property.find().limit(2).lean();
    console.log(`[Seed] Skipped properties (${existingCount} already exist).`);
  }

  const inquiryCount = await Inquiry.countDocuments();
  if (inquiryCount === 0 && createdProperties.length > 0) {
    await Inquiry.insertMany([
      {
        name: 'Rohan Malhotra',
        email: 'rohan.malhotra@example.com',
        phone: '+91 98102 33412',
        intent: 'site_visit',
        property: createdProperties[0]._id,
        propertyTitle: createdProperties[0].title,
        preferredDate: '2026-12-27',
        budget: '₹6.5 Cr – ₹7.2 Cr',
        message: 'Would like to schedule a private family walkthrough of the courtyard villa this Saturday morning.',
        status: 'scheduled',
        notes: 'Confirmed for 11:00 AM with owner representative.',
      },
      {
        name: 'Ananya Verma',
        email: 'ananya.verma@example.com',
        phone: '+91 98711 50821',
        intent: 'buy',
        property: createdProperties[1]?._id || null,
        propertyTitle: createdProperties[1]?.title || '',
        preferredDate: '2026-12-29',
        budget: '₹4.5 Cr – ₹5.0 Cr',
        message: 'Looking for a ready-to-move 4BHK penthouse near Golf Course Road with home-loan pre-approval guidance.',
        status: 'new',
      },
      {
        name: 'Vikramaditya Singh',
        email: 'vikram.singh@example.com',
        phone: '+91 99280 71204',
        intent: 'sell',
        budget: '₹3.2 Cr expected',
        message: 'I own a 300 sq. yd. corner plot in Vaishali Nagar and would like Nikhil to evaluate and list it exclusively.',
        status: 'contacted',
        notes: 'Requested copy of registry and site photographs.',
      },
    ]);
    console.log('[Seed] Inserted 3 sample inquiries.');
  }

  console.log('\n[Seed Complete]');
  console.log(`Admin Login Email: ${adminEmail}`);
  console.log('Admin Login Password: (value of ADMIN_PASSWORD in server/.env)\n');
}

seed()
  .catch((err) => {
    console.error('[Seed Error]', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
