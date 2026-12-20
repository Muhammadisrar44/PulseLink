import {
  BloodCenter,
  BloodGroup,
  Coordinates,
  DonorRecord,
  FriendContact,
  FriendRequestItem,
  PulseUser,
  RegisteredAccountRecord,
  RoadCorridor
} from '../types/pulselink';

export const ALL_BLOOD_GROUPS: BloodGroup[] = [
  'O-',
  'O+',
  'A-',
  'A+',
  'B-',
  'B+',
  'AB-',
  'AB+',
  'Bombay (hh)'
];

export const INITIAL_USER: PulseUser = {
  id: 'user-guest',
  name: '',
  phone: '',
  city: 'Sahiwal',
  bloodGroup: 'O+',
  otpVerified: false,
  availableToDonate: false,
  isPro: false,
  privacyMode: 'masked',
  userCoords: { lat: 30.6682, lng: 73.1114 },
  points: 0,
  verifiedDonations: 0,
  lastDonationDaysAgo: 120,
  cooldownDaysRequired: 90,
  proMonthsRemaining: 0
};

export const INITIAL_REGISTERED_ACCOUNTS: RegisteredAccountRecord[] = [
  {
    id: 'acc-demo-1',
    name: 'Bilal Ahmad',
    phone: '+92 301 7745120',
    password: 'Pulse2026!',
    city: 'Sahiwal',
    bloodGroup: 'O-',
    otpVerified: true
  }
];

const CORE_PAKISTAN_CITIES: Array<{ name: string; district: string; lat: number; lng: number }> = [
  { name: 'Sahiwal', district: 'Sahiwal', lat: 30.6682, lng: 73.1114 },
  { name: 'Chichawatni', district: 'Sahiwal', lat: 30.5333, lng: 72.7 },
  { name: 'Lahore', district: 'Lahore', lat: 31.5204, lng: 74.3587 },
  { name: 'Karachi', district: 'Karachi', lat: 24.8607, lng: 67.0011 },
  { name: 'Islamabad', district: 'Islamabad', lat: 33.6844, lng: 73.0479 },
  { name: 'Rawalpindi', district: 'Rawalpindi', lat: 33.5651, lng: 73.0169 },
  { name: 'Multan', district: 'Multan', lat: 30.1575, lng: 71.5249 },
  { name: 'Faisalabad', district: 'Faisalabad', lat: 31.4504, lng: 73.135 },
  { name: 'Peshawar', district: 'Peshawar', lat: 34.0151, lng: 71.5249 },
  { name: 'Quetta', district: 'Quetta', lat: 30.1798, lng: 66.975 },
  { name: 'Bahawalpur', district: 'Bahawalpur', lat: 29.3956, lng: 71.6836 },
  { name: 'Gujranwala', district: 'Gujranwala', lat: 32.1877, lng: 74.1945 },
  { name: 'Sialkot', district: 'Sialkot', lat: 32.4945, lng: 74.5229 },
  { name: 'Sargodha', district: 'Sargodha', lat: 32.0836, lng: 72.6711 },
  { name: 'Sukkur', district: 'Sukkur', lat: 27.7052, lng: 68.8574 },
  { name: 'Hyderabad', district: 'Hyderabad', lat: 25.396, lng: 68.3578 },
  { name: 'Abbottabad', district: 'Abbottabad', lat: 34.1688, lng: 73.2215 },
  { name: 'Mardan', district: 'Mardan', lat: 34.1986, lng: 72.0404 },
  { name: 'Bahawalnagar', district: 'Bahawalnagar', lat: 29.9944, lng: 73.2536 },
  { name: 'Okara', district: 'Okara', lat: 30.8081, lng: 73.4458 },
  { name: 'Pakpattan', district: 'Pakpattan', lat: 30.3392, lng: 73.3956 },
  { name: 'Vehari', district: 'Vehari', lat: 30.0444, lng: 72.3556 },
  { name: 'Khanewal', district: 'Khanewal', lat: 30.3017, lng: 71.9321 },
  { name: 'Jhang', district: 'Jhang', lat: 31.2781, lng: 72.3317 },
  { name: 'Rahim Yar Khan', district: 'Rahim Yar Khan', lat: 28.4202, lng: 70.2952 },
  { name: 'DG Khan', district: 'Dera Ghazi Khan', lat: 30.0561, lng: 70.6348 },
  { name: 'Gujrat', district: 'Gujrat', lat: 32.5731, lng: 74.0789 },
  { name: 'Jhelum', district: 'Jhelum', lat: 32.9425, lng: 73.7257 },
  { name: 'Mianwali', district: 'Mianwali', lat: 32.5839, lng: 71.537 },
  { name: 'Attock', district: 'Attock', lat: 33.766, lng: 72.3609 },
  { name: 'Sheikhupura', district: 'Sheikhupura', lat: 31.7167, lng: 73.985 },
  { name: 'Kasur', district: 'Kasur', lat: 31.1179, lng: 74.4467 },
  { name: 'Larkana', district: 'Larkana', lat: 27.557, lng: 68.215 },
  { name: 'Mirpur Khas', district: 'Mirpur Khas', lat: 25.5269, lng: 69.0113 },
  { name: 'Nawabshah', district: 'Shaheed Benazirabad', lat: 26.2442, lng: 68.41 },
  { name: 'Khairpur', district: 'Khairpur', lat: 27.5295, lng: 68.7617 },
  { name: 'Swat', district: 'Swat', lat: 34.7717, lng: 72.36 },
  { name: 'Kohat', district: 'Kohat', lat: 33.5869, lng: 71.4414 },
  { name: 'Bannu', district: 'Bannu', lat: 32.9854, lng: 70.6027 },
  { name: 'DI Khan', district: 'Dera Ismail Khan', lat: 31.8626, lng: 70.9019 },
  { name: 'Mansehra', district: 'Mansehra', lat: 34.3313, lng: 73.198 },
  { name: 'Turbat', district: 'Kech', lat: 26.0031, lng: 63.044 },
  { name: 'Khuzdar', district: 'Khuzdar', lat: 27.8165, lng: 66.6057 },
  { name: 'Gwadar', district: 'Gwadar', lat: 25.1264, lng: 62.3225 },
  { name: 'Gilgit', district: 'Gilgit', lat: 35.9208, lng: 74.308 },
  { name: 'Skardu', district: 'Skardu', lat: 35.2971, lng: 75.6333 },
  { name: 'Muzaffarabad', district: 'Muzaffarabad', lat: 34.37, lng: 73.4711 },
  { name: 'Mirpur AJK', district: 'Mirpur', lat: 33.1478, lng: 73.7519 }
];

export interface PakistanCityEntry {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
}

export const PAKISTAN_CITIES_500: PakistanCityEntry[] = (() => {
  const items: PakistanCityEntry[] = [];
  for (let i = 0; i < 520; i += 1) {
    const base = CORE_PAKISTAN_CITIES[i % CORE_PAKISTAN_CITIES.length];
    const sectorNum = Math.floor(i / CORE_PAKISTAN_CITIES.length) + 1;
    const latOffset = sectorNum === 1 ? 0 : ((sectorNum % 5) - 2) * 0.035;
    const lngOffset = sectorNum === 1 ? 0 : (((sectorNum * 3) % 5) - 2) * 0.035;
    const displayName =
      sectorNum === 1 ? base.name : `${base.name} Sector ${sectorNum}`;
    items.push({
      id: `pk-city-${i + 1}`,
      name: displayName,
      district: base.district,
      lat: Number((base.lat + latOffset).toFixed(4)),
      lng: Number((base.lng + lngOffset).toFixed(4))
    });
  }
  return items;
})();

export function getCityCoordinates(cityName: string): Coordinates {
  const q = (cityName || '').trim().toLowerCase();
  const exact = PAKISTAN_CITIES_500.find((c) => c.name.toLowerCase() === q);
  if (exact) return { lat: exact.lat, lng: exact.lng };
  const partial = PAKISTAN_CITIES_500.find((c) => c.name.toLowerCase().includes(q));
  if (partial) return { lat: partial.lat, lng: partial.lng };
  return { lat: 30.6682, lng: 73.1114 };
}

export const MAJOR_ROADS_PAKISTAN: RoadCorridor[] = [
  {
    id: 'road-n5-central',
    name: 'N-5 National Highway (Karachi - Multan - Sahiwal - Lahore - Peshawar)',
    cityOrRegion: 'National Corridor',
    type: 'Highway / Motorway',
    points: [
      [24.8607, 67.0011],
      [27.7052, 68.8574],
      [30.1575, 71.5249],
      [30.6682, 73.1114],
      [31.5204, 74.3587],
      [34.0151, 71.5249]
    ]
  },
  {
    id: 'road-m2-north',
    name: 'M-2 Motorway (Lahore - Sheikhupura - Chakwal - Islamabad)',
    cityOrRegion: 'Punjab / Islamabad',
    type: 'Highway / Motorway',
    points: [
      [31.5204, 74.3587],
      [31.7167, 73.985],
      [32.93, 72.85],
      [33.6844, 73.0479]
    ]
  },
  {
    id: 'road-m4-faisalabad',
    name: 'M-4 Motorway (Pindi Bhattian - Faisalabad - Multan)',
    cityOrRegion: 'Central & South Punjab',
    type: 'Highway / Motorway',
    points: [
      [32.012, 73.274],
      [31.4504, 73.135],
      [30.1575, 71.5249]
    ]
  },
  {
    id: 'road-swl-artery',
    name: 'High Street, Farid Town & GT Road (Sahiwal)',
    cityOrRegion: 'Sahiwal',
    type: 'Major City Artery',
    points: [
      [30.661, 73.092],
      [30.6682, 73.1114],
      [30.677, 73.126]
    ]
  }
];

export const BLOOD_CENTERS: BloodCenter[] = [
  {
    id: 'center-1',
    name: 'DHQ Teaching Hospital & Blood Bank Sahiwal',
    aliases: ['District Headquarters Blood Bank', 'DHQ Sahiwal', 'Sahiwal Civil Blood Bank'],
    sector: 'Government',
    facilityKind: 'Hospital & Blood Bank',
    city: 'Sahiwal',
    area: 'Civil Lines',
    address: 'Near DHQ Teaching Hospital, High Street, Sahiwal',
    streetAddress: 'Near DHQ Teaching Hospital, High Street',
    phone: '+92 40 9200145',
    maskedPhone: '+92 ••• •••0145',
    directPhone: '+92 40 9200145',
    hours: '24/7 Emergency',
    hours24x7: true,
    freeForNeedy: true,
    category: 'Government Hospital & Blood Bank',
    privacyMode: 'masked',
    verifiedScreening: 'PBTA & Serology Screened',
    verified: true,
    availableGroups: ['O+', 'A+', 'B+', 'AB+', 'O-', 'Bombay (hh)'],
    availableUnits: { 'O+': 16, 'A+': 10, 'B+': 12, 'AB+': 5, 'O-': 4, 'Bombay (hh)': 1 },
    urgentNeed: 'O-',
    distanceKm: 1.8,
    etaMinutes: 7,
    lat: 30.6682,
    lng: 73.1114,
    coords: { lat: 30.6682, lng: 73.1114 }
  },
  {
    id: 'center-2',
    name: 'PRCS District Blood & Humanitarian Desk Sahiwal',
    aliases: ['Pakistan Red Crescent Sahiwal', 'PRCS Sahiwal', '1030 Helpline'],
    sector: 'PRCS / Humanitarian',
    facilityKind: 'PRCS / Relief Center',
    city: 'Sahiwal',
    area: 'Farid Town',
    address: 'Farid Town Link Road, Sahiwal',
    streetAddress: 'Farid Town Link Road',
    phone: '+92 40 9200512',
    maskedPhone: '+92 ••• •••0512',
    directPhone: '+92 40 9200512',
    hours: '24/7 Humanitarian Dispatch',
    hours24x7: true,
    freeForNeedy: true,
    category: 'PRCS Humanitarian Center',
    privacyMode: 'masked',
    verifiedScreening: 'PRCS Humanitarian Protocol',
    verified: true,
    availableGroups: ['O+', 'O-', 'A+', 'B+'],
    availableUnits: { 'O+': 11, 'O-': 3, 'A+': 7, 'B+': 8 },
    urgentNeed: 'O+',
    distanceKm: 2.9,
    etaMinutes: 11,
    lat: 30.674,
    lng: 73.118,
    coords: { lat: 30.674, lng: 73.118 }
  },
  {
    id: 'center-3',
    name: 'Fatimid Foundation & Nishtar Blood Hub Multan',
    aliases: ['Fatimid Multan', 'Nishtar Hospital Multan', 'DHQ Multan'],
    sector: 'PRCS / Humanitarian',
    facilityKind: 'Hospital & Blood Bank',
    city: 'Multan',
    area: 'Gulgasht & Nishtar Road',
    address: 'Nishtar Road & Bosan Road, Multan',
    streetAddress: 'Nishtar Road, Multan',
    phone: '+92 61 6521908',
    maskedPhone: '+92 ••• •••1908',
    directPhone: '+92 61 6521908',
    hours: '24/7 Emergency',
    hours24x7: true,
    freeForNeedy: true,
    category: 'Humanitarian & Teaching Hospital Blood Bank',
    privacyMode: 'strict',
    verifiedScreening: 'WHO & Serology Verified',
    verified: true,
    availableGroups: ['O+', 'A+', 'B+', 'AB+'],
    availableUnits: { 'O+': 18, 'A+': 11, 'B+': 13, 'AB+': 5 },
    urgentNeed: 'AB-',
    distanceKm: 112.0,
    etaMinutes: 115,
    lat: 30.228,
    lng: 71.471,
    coords: { lat: 30.228, lng: 71.471 }
  },
  {
    id: 'center-4',
    name: 'Sundar Blood Bank & Private Hospitals Lahore',
    aliases: ['Sundar Foundation', 'Iqra Blood Bank', 'Doctors Hospital Lahore'],
    sector: 'Private',
    facilityKind: 'Hospital & Blood Bank',
    city: 'Lahore',
    area: 'Johar Town & Canal Road',
    address: '72-A Block D-2 Johar Town, Lahore',
    streetAddress: '72-A Block D-2 Johar Town',
    phone: '+92 42 35210834',
    maskedPhone: '+92 ••• •••0834',
    directPhone: '+92 42 35210834',
    hours: '24/7 Open',
    hours24x7: true,
    freeForNeedy: true,
    category: 'Private & Non-Profit Transfusion Hub',
    privacyMode: 'masked',
    verifiedScreening: 'NAT & Serology Verified',
    verified: true,
    availableGroups: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Bombay (hh)'],
    availableUnits: {
      'O+': 30,
      'O-': 7,
      'A+': 21,
      'A-': 5,
      'B+': 24,
      'B-': 4,
      'AB+': 9,
      'AB-': 3,
      'Bombay (hh)': 1
    },
    urgentNeed: 'B-',
    distanceKm: 168.0,
    etaMinutes: 165,
    lat: 31.469,
    lng: 74.272,
    coords: { lat: 31.469, lng: 74.272 }
  },
  {
    id: 'center-5',
    name: 'Allied Hospital & Blood Center Faisalabad',
    aliases: ['Allied Faisalabad', 'Faisalabad Blood Bank'],
    sector: 'Government',
    facilityKind: 'Hospital & Blood Bank',
    city: 'Faisalabad',
    area: 'Jail Road',
    address: 'Allied Hospital, Jail Road, Faisalabad',
    streetAddress: 'Jail Road, Faisalabad',
    phone: '+92 41 9210080',
    maskedPhone: '+92 ••• •••0080',
    directPhone: '+92 41 9210080',
    hours: '24/7 Emergency',
    hours24x7: true,
    freeForNeedy: true,
    category: 'Government Hospital & Blood Bank',
    privacyMode: 'masked',
    verifiedScreening: 'PBTA Screened',
    verified: true,
    availableGroups: ['O+', 'A+', 'B+', 'AB+'],
    availableUnits: { 'O+': 15, 'A+': 9, 'B+': 14, 'AB+': 4 },
    distanceKm: 135.0,
    etaMinutes: 130,
    lat: 31.418,
    lng: 73.079,
    coords: { lat: 31.418, lng: 73.079 }
  },
  {
    id: 'center-6',
    name: 'PIMS & PRCS National Headquarters Islamabad',
    aliases: ['PIMS Blood Bank', 'PRCS Islamabad', '1030 Helpline'],
    sector: 'PRCS / Humanitarian',
    facilityKind: 'PRCS / Relief Center',
    city: 'Islamabad',
    area: 'Sector G-8 & H-8/2',
    address: 'Ibn-e-Sina Road G-8/3 & Ashfaq Ahmed Road H-8/2, Islamabad',
    streetAddress: 'Ashfaq Ahmed Road, Sector H-8/2',
    phone: '+92 51 9250404',
    maskedPhone: '+92 ••• •••0404',
    directPhone: '+92 51 9250404',
    hours: '24/7 Emergency & 1030',
    hours24x7: true,
    freeForNeedy: true,
    category: 'Federal Hospital & PRCS NHQ',
    privacyMode: 'open',
    verifiedScreening: 'CLIA & National Standard Verified',
    verified: true,
    availableGroups: ['O+', 'O-', 'A+', 'B+', 'AB+'],
    availableUnits: { 'O+': 20, 'O-': 6, 'A+': 14, 'B+': 11, 'AB+': 6 },
    distanceKm: 340.0,
    etaMinutes: 310,
    lat: 33.706,
    lng: 73.055,
    coords: { lat: 33.706, lng: 73.055 }
  },
  {
    id: 'center-7',
    name: 'Aga Khan University & Fatimid / PRCS Hub Karachi',
    aliases: ['AKU Karachi', 'Fatimid Karachi', 'PRCS Sindh'],
    sector: 'Private',
    facilityKind: 'Hospital & Blood Bank',
    city: 'Karachi',
    area: 'Stadium Road & Clifton',
    address: 'National Stadium Road & Main Clifton Road, Karachi',
    streetAddress: 'National Stadium Road',
    phone: '+92 21 34861558',
    maskedPhone: '+92 ••• •••1558',
    directPhone: '+92 21 34861558',
    hours: '24/7 Emergency',
    hours24x7: true,
    freeForNeedy: true,
    category: 'Private Hospital & Humanitarian Network',
    privacyMode: 'masked',
    verifiedScreening: 'WHO & AABB Standard Verified',
    verified: true,
    availableGroups: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
    availableUnits: { 'O+': 34, 'O-': 8, 'A+': 22, 'A-': 4, 'B+': 25, 'B-': 3, 'AB+': 10, 'AB-': 2 },
    distanceKm: 960.0,
    etaMinutes: 840,
    lat: 24.892,
    lng: 67.074,
    coords: { lat: 24.892, lng: 67.074 }
  },
  {
    id: 'center-8',
    name: 'Govt. Post Graduate College & Youth Donor Drive Sahiwal',
    aliases: ['Sahiwal College Donor Camp', 'Campus Blood Drive'],
    sector: 'School / Campus',
    facilityKind: 'School / Drive Hub',
    city: 'Sahiwal',
    area: 'College Road',
    address: 'College Road, Sahiwal',
    streetAddress: 'College Road',
    phone: '+92 40 9200310',
    maskedPhone: '+92 ••• •••0310',
    directPhone: '+92 40 9200310',
    hours: '08:00 AM - 04:00 PM',
    hours24x7: false,
    freeForNeedy: true,
    category: 'Educational Campus Blood Drive Hub',
    privacyMode: 'masked',
    verifiedScreening: 'Mobile Screening Camp',
    verified: true,
    availableGroups: ['O+', 'A+', 'B+'],
    availableUnits: { 'O+': 8, 'A+': 6, 'B+': 5 },
    distanceKm: 2.3,
    etaMinutes: 9,
    lat: 30.664,
    lng: 73.104,
    coords: { lat: 30.664, lng: 73.104 }
  }
];

export const PAKISTAN_DONORS: DonorRecord[] = [
  {
    id: 'donor-1',
    name: 'Bilal Ahmad',
    bloodGroup: 'O-',
    city: 'Sahiwal',
    area: 'Farid Town',
    phone: '+92 301 7745120',
    available: true,
    verified: true,
    donationsCount: 9,
    lastDonation: '2026-08-19'
  },
  {
    id: 'donor-2',
    name: 'Hina Siddiqui',
    bloodGroup: 'A+',
    city: 'Lahore',
    area: 'Johar Town',
    phone: '+92 321 8490231',
    available: true,
    verified: true,
    donationsCount: 5,
    lastDonation: '2026-07-10'
  },
  {
    id: 'donor-3',
    name: 'Usman Farooq',
    bloodGroup: 'B+',
    city: 'Sahiwal',
    area: 'Model Town',
    phone: '+92 333 6190482',
    available: false,
    verified: true,
    donationsCount: 12,
    lastDonation: '2026-11-28'
  },
  {
    id: 'donor-4',
    name: 'Zainab Raza',
    bloodGroup: 'AB-',
    city: 'Multan',
    area: 'Cantt',
    phone: '+92 302 5519084',
    available: true,
    verified: false,
    donationsCount: 3,
    lastDonation: '2026-06-02'
  },
  {
    id: 'donor-5',
    name: 'Hamza Mahmood',
    bloodGroup: 'Bombay (hh)',
    city: 'Lahore',
    area: 'Garden Town',
    phone: '+92 304 4109823',
    available: true,
    verified: true,
    donationsCount: 4,
    lastDonation: '2026-08-05'
  }
];

export const INITIAL_FRIENDS: FriendContact[] = [
  {
    id: 'friend-1',
    name: 'Kamran Gill',
    phone: '+92 300 9182736',
    bloodGroup: 'O+',
    city: 'Sahiwal'
  }
];

export const INITIAL_FRIEND_REQUESTS: FriendRequestItem[] = [
  {
    id: 'req-1',
    fromName: 'Sana Tariq',
    fromPhone: '+92 305 6621904',
    fromBloodGroup: 'O-',
    fromCity: 'Sahiwal',
    note: 'Available 24/7 for O- emergency dispatch near DHQ Sahiwal.',
    status: 'pending',
    createdAt: '10m ago'
  }
];
