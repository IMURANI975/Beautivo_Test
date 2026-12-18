import { hashPassword } from '../src/services/passwordService.js';
import { getUserByEmail, createUser } from '../src/repositories/userRepository.js';
import { getWorkerProfileByUserId, createWorkerProfile } from '../src/repositories/workerRepository.js';
import { getPool, closePool } from '../src/config/database.js';

// Demo password shared by every seeded professional so the accounts can be
// used to exercise the worker flows during development.
const DEMO_PASSWORD = 'Beautivo123!';
const USD_TO_RWF = 1400;

const PROFESSIONALS = [
  {
    firstName: 'Amina',
    lastName: 'Diallo',
    email: 'amina.diallo@beautivo.local',
    photo: '/images/pros/amina-diallo.jpg',
    salonName: 'Amina Braid Bar',
    bio: 'Braiding specialist with 8 years of experience in box braids, cornrows, and protective styles. I work gently and always respect your edges.',
    phone: '+254700100001',
    locationAddress: '12 Moi Avenue',
    locationCity: 'Nairobi',
    locationState: 'Nairobi',
    locationZip: '00100',
    locationCountry: 'Kenya',
    latitude: -1.286389,
    longitude: 36.817223,
    allowsHomeService: true,
    homeServiceFee: 15,
    isVerified: true,
    services: [
      { name: 'Braiding', price: 85, durationMinutes: 180 },
      { name: 'Hair Treatment', price: 45, durationMinutes: 60 },
      { name: 'Haircut & Styling', price: 35, durationMinutes: 45 },
    ],
  },
  {
    firstName: 'Grace',
    lastName: 'Mwangi',
    email: 'grace.mwangi@beautivo.local',
    photo: '/images/pros/grace-mwangi.jpg',
    salonName: 'Rose & Glow Studio',
    bio: 'Natural hair coach and stylist. Silk presses, trims, and treatments that keep your hair thriving between appointments.',
    phone: '+254700100002',
    locationAddress: '48 Kenyatta Road',
    locationCity: 'Nairobi',
    locationState: 'Nairobi',
    locationZip: '00200',
    locationCountry: 'Kenya',
    latitude: -1.292066,
    longitude: 36.821945,
    allowsHomeService: true,
    homeServiceFee: 12,
    isVerified: true,
    services: [
      { name: 'Silk Press', price: 65, durationMinutes: 90 },
      { name: 'Hair Treatment', price: 50, durationMinutes: 60 },
      { name: 'Haircut & Styling', price: 40, durationMinutes: 45 },
    ],
  },
  {
    firstName: 'Daniel',
    lastName: 'Otieno',
    email: 'daniel.otieno@beautivo.local',
    photo: '/images/pros/daniel-otieno.jpg',
    salonName: 'The Gentleman Barber',
    bio: 'Precision cuts, fades, and beard sculpting in a relaxed studio. Walk-ins welcome, but booking guarantees your chair.',
    phone: '+254700100003',
    locationAddress: '7 Riverside Drive',
    locationCity: 'Nairobi',
    locationState: 'Nairobi',
    locationZip: '00100',
    locationCountry: 'Kenya',
    latitude: -1.276389,
    longitude: 36.803223,
    allowsHomeService: false,
    homeServiceFee: 0,
    isVerified: true,
    services: [
      { name: 'Haircut & Styling', price: 25, durationMinutes: 45 },
      { name: 'Hair Coloring', price: 70, durationMinutes: 120 },
    ],
  },
  {
    firstName: 'Fatima',
    lastName: 'Hassan',
    email: 'fatima.hassan@beautivo.local',
    photo: '/images/pros/fatima-hassan.jpg',
    salonName: 'Polished by Fatima',
    bio: 'Nail artist obsessed with clean lines and long wear. Gel, acrylics, and custom art in a fully sanitised studio.',
    phone: '+254700100004',
    locationAddress: '21 Ngong Road',
    locationCity: 'Nairobi',
    locationState: 'Nairobi',
    locationZip: '00505',
    locationCountry: 'Kenya',
    latitude: -1.300000,
    longitude: 36.790000,
    allowsHomeService: true,
    homeServiceFee: 10,
    isVerified: true,
    services: [
      { name: 'Gel Manicure', price: 40, durationMinutes: 60 },
      { name: 'Acrylic Nail Extensions', price: 70, durationMinutes: 90 },
      { name: 'Nail Art', price: 20, durationMinutes: 30 },
      { name: 'Classic Pedicure', price: 35, durationMinutes: 45 },
    ],
  },
  {
    firstName: 'Chloe',
    lastName: 'Achieng',
    email: 'chloe.achieng@beautivo.local',
    photo: '/images/pros/chloe-achieng.jpg',
    salonName: 'Chloe Nail Lounge',
    bio: 'Pedicures, manicures, and nail art with a focus on hygiene and relaxation. Come in for the nails, stay for the calm.',
    phone: '+254700100005',
    locationAddress: '3 Westlands Square',
    locationCity: 'Nairobi',
    locationState: 'Nairobi',
    locationZip: '00800',
    locationCountry: 'Kenya',
    latitude: -1.265000,
    longitude: 36.802000,
    allowsHomeService: true,
    homeServiceFee: 8,
    isVerified: false,
    services: [
      { name: 'Classic Pedicure', price: 30, durationMinutes: 45 },
      { name: 'Gel Manicure', price: 38, durationMinutes: 60 },
      { name: 'Nail Art', price: 18, durationMinutes: 30 },
    ],
  },
  {
    firstName: 'Naomi',
    lastName: 'Kariuki',
    email: 'naomi.kariuki@beautivo.local',
    photo: '/images/pros/naomi-kariuki.jpg',
    salonName: 'Serene Skin Spa',
    bio: 'Licensed esthetician offering facials, waxing, and brow shaping. Every treatment starts with a skin consultation.',
    phone: '+254700100006',
    locationAddress: '60 Kilimani Lane',
    locationCity: 'Nairobi',
    locationState: 'Nairobi',
    locationZip: '00100',
    locationCountry: 'Kenya',
    latitude: -1.294000,
    longitude: 36.783000,
    allowsHomeService: false,
    homeServiceFee: 0,
    isVerified: true,
    services: [
      { name: 'Classic Facial', price: 60, durationMinutes: 60 },
      { name: 'Deep Cleansing Facial', price: 80, durationMinutes: 75 },
      { name: 'Waxing', price: 25, durationMinutes: 30 },
      { name: 'Eyebrow Shaping', price: 15, durationMinutes: 20 },
    ],
  },
  {
    firstName: 'Zara',
    lastName: 'Mohamed',
    email: 'zara.mohamed@beautivo.local',
    photo: '/images/pros/zara-mohamed.jpg',
    salonName: 'Zara Beauty Atelier',
    bio: 'Bridal and event makeup artist. I travel to you with a full kit, so your glam arrives wherever you are getting ready.',
    phone: '+254700100007',
    locationAddress: '15 Lavington Crescent',
    locationCity: 'Nairobi',
    locationState: 'Nairobi',
    locationZip: '00603',
    locationCountry: 'Kenya',
    latitude: -1.283000,
    longitude: 36.770000,
    allowsHomeService: true,
    homeServiceFee: 20,
    isVerified: true,
    services: [
      { name: 'Makeup Application', price: 90, durationMinutes: 60 },
      { name: 'Eyebrow Shaping', price: 18, durationMinutes: 20 },
      { name: 'Classic Facial', price: 65, durationMinutes: 60 },
    ],
  },
  {
    firstName: 'Peter',
    lastName: 'Njoroge',
    email: 'peter.njoroge@beautivo.local',
    photo: '/images/pros/peter-njoroge.jpg',
    salonName: 'Fade Factory',
    bio: 'Fast, friendly, and precise. Specialising in skin fades and colour work for all hair types.',
    phone: '+254700100008',
    locationAddress: '88 Thika Road',
    locationCity: 'Thika',
    locationState: 'Kiambu',
    locationZip: '01000',
    locationCountry: 'Kenya',
    latitude: -1.039600,
    longitude: 37.090000,
    allowsHomeService: true,
    homeServiceFee: 14,
    isVerified: false,
    services: [
      { name: 'Haircut & Styling', price: 22, durationMinutes: 45 },
      { name: 'Hair Coloring', price: 60, durationMinutes: 120 },
      { name: 'Hair Treatment', price: 40, durationMinutes: 60 },
    ],
  },
  {
    firstName: 'Aisha',
    lastName: 'Abdi',
    email: 'aisha.abdi@beautivo.local',
    photo: '/images/pros/aisha-abdi.jpg',
    salonName: 'Aisha Glow House',
    bio: 'Certified makeup artist and brow specialist. Soft glam, bridal looks, and lash-friendly routines.',
    phone: '+254700100009',
    locationAddress: '9 Nyali Road',
    locationCity: 'Mombasa',
    locationState: 'Mombasa',
    locationZip: '80100',
    locationCountry: 'Kenya',
    latitude: -4.043500,
    longitude: 39.668200,
    allowsHomeService: true,
    homeServiceFee: 18,
    isVerified: true,
    services: [
      { name: 'Makeup Application', price: 75, durationMinutes: 60 },
      { name: 'Eyebrow Shaping', price: 16, durationMinutes: 20 },
      { name: 'Waxing', price: 22, durationMinutes: 30 },
    ],
  },
  {
    firstName: 'Linda',
    lastName: 'Wanjiru',
    email: 'linda.wanjiru@beautivo.local',
    photo: '/images/pros/linda-wanjiru.jpg',
    salonName: 'Linda Hair Lounge',
    bio: 'Colour correction and balayage specialist. I take the time to get your tone exactly right.',
    phone: '+254700100010',
    locationAddress: '30 Nakuru Central',
    locationCity: 'Nakuru',
    locationState: 'Nakuru',
    locationZip: '20100',
    locationCountry: 'Kenya',
    latitude: -0.303099,
    longitude: 36.080025,
    allowsHomeService: false,
    homeServiceFee: 0,
    isVerified: false,
    services: [
      { name: 'Hair Coloring', price: 95, durationMinutes: 120 },
      { name: 'Haircut & Styling', price: 30, durationMinutes: 45 },
      { name: 'Silk Press', price: 60, durationMinutes: 90 },
    ],
  },
  {
    firstName: 'Brian',
    lastName: 'Kimani',
    email: 'brian.kimani@beautivo.local',
    photo: '/images/pros/brian-kimani.jpg',
    salonName: 'Sharp Cuts Studio',
    bio: 'Classic barbering with a modern edge. Hot towel shaves, beard trims, and sharp fades.',
    phone: '+254700100011',
    locationAddress: '5 Eldoret Plaza',
    locationCity: 'Eldoret',
    locationState: 'Uasin Gishu',
    locationZip: '30100',
    locationCountry: 'Kenya',
    latitude: 0.514300,
    longitude: 35.269800,
    allowsHomeService: true,
    homeServiceFee: 10,
    isVerified: false,
    services: [
      { name: 'Haircut & Styling', price: 20, durationMinutes: 45 },
      { name: 'Hair Treatment', price: 38, durationMinutes: 60 },
    ],
  },
  {
    firstName: 'Sofia',
    lastName: 'Auma',
    email: 'sofia.auma@beautivo.local',
    photo: '/images/pros/sofia-auma.jpg',
    salonName: 'Sofia Skin & Nails',
    bio: 'Combined skin and nail care in one calm studio. Facials, waxing, and gel sets by appointment.',
    phone: '+254700100012',
    locationAddress: '17 Kisumu Bay',
    locationCity: 'Kisumu',
    locationState: 'Kisumu',
    locationZip: '40100',
    locationCountry: 'Kenya',
    latitude: -0.091700,
    longitude: 34.768000,
    allowsHomeService: true,
    homeServiceFee: 12,
    isVerified: false,
    services: [
      { name: 'Classic Facial', price: 55, durationMinutes: 60 },
      { name: 'Gel Manicure', price: 36, durationMinutes: 60 },
      { name: 'Waxing', price: 20, durationMinutes: 30 },
      { name: 'Classic Pedicure', price: 32, durationMinutes: 45 },
    ],
  },
];

async function getServiceIdByName(name) {
  const [rows] = await getPool().query('SELECT id FROM services WHERE name = ? LIMIT 1', [name]);
  if (!rows[0]) {
    throw new Error(`Service not found in catalog: ${name}. Run migrations first (npm run migrate).`);
  }
  return rows[0].id;
}

async function seedProfessional(professional, passwordHash) {
  const existingUser = await getUserByEmail(professional.email);
  if (existingUser) {
    // Keep the demo photos in sync when the seed is re-run against an existing database.
    if (professional.photo) {
      const existingProfile = await getWorkerProfileByUserId(existingUser.id);
      if (existingProfile) {
        await getPool().query('UPDATE worker_profiles SET profile_photo_url = ? WHERE id = ?', [
          professional.photo,
          existingProfile.id,
        ]);
      }
    }
    console.log(`  skipped: ${professional.email} already exists`);
    return { created: false };
  }

  const user = await createUser({
    firstName: professional.firstName,
    lastName: professional.lastName,
    email: professional.email,
    passwordHash,
    role: 'worker',
  });

  const profile = await createWorkerProfile({
    userId: user.id,
    bio: professional.bio,
    salonName: professional.salonName,
    locationAddress: professional.locationAddress,
    locationCity: professional.locationCity,
    locationState: professional.locationState,
    locationZip: professional.locationZip,
    locationCountry: professional.locationCountry,
    latitude: professional.latitude,
    longitude: professional.longitude,
    profilePhotoUrl: professional.photo || null,
    allowsHomeService: professional.allowsHomeService,
    homeServiceFee: Math.round(professional.homeServiceFee * USD_TO_RWF),
  });

  for (const service of professional.services) {
    const serviceId = await getServiceIdByName(service.name);
    await getPool().query(
      `INSERT INTO worker_services (worker_profile_id, service_id, price, duration_minutes, is_active)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE price = VALUES(price), duration_minutes = VALUES(duration_minutes)`,
      [profile.id, serviceId, Math.round(service.price * USD_TO_RWF), service.durationMinutes]
    );
  }

  if (professional.isVerified) {
    await getPool().query('UPDATE worker_profiles SET is_verified = 1 WHERE id = ?', [profile.id]);
  }

  // Monday to Saturday, 09:00 - 18:00.
  for (let day = 1; day <= 6; day += 1) {
    await getPool().query(
      `INSERT INTO worker_working_hours (worker_profile_id, day_of_week, start_time, end_time)
       VALUES (?, ?, '09:00:00', '18:00:00')
       ON DUPLICATE KEY UPDATE end_time = VALUES(end_time)`,
      [profile.id, day]
    );
  }

  console.log(`  created: ${professional.firstName} ${professional.lastName} (${professional.salonName})`);
  return { created: true };
}

async function main() {
  try {
    // Verify the catalog exists before creating anything.
    const [serviceRows] = await getPool().query('SELECT COUNT(*) AS total FROM services');
    if (serviceRows[0].total === 0) {
      throw new Error('No services found. Run migrations first: node db/migrate.js');
    }

    console.log(`Seeding ${PROFESSIONALS.length} professionals...`);
    const passwordHash = await hashPassword(DEMO_PASSWORD);

    let created = 0;
    for (const professional of PROFESSIONALS) {
      const result = await seedProfessional(professional, passwordHash);
      if (result.created) created += 1;
    }

    console.log(`Done. Created ${created} new professional(s).`);
    if (created > 0) {
      console.log(`All seeded professionals share the password: ${DEMO_PASSWORD}`);
    }
  } catch (error) {
    console.error('Failed to seed professionals:', error.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

main();
