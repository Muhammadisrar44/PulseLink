export type BloodGroup =
  | 'O-'
  | 'O+'
  | 'A-'
  | 'A+'
  | 'B-'
  | 'B+'
  | 'AB-'
  | 'AB+'
  | 'Bombay (hh)';

export type NavSection = 'dispatch' | 'donors' | 'centers' | 'communications' | 'profile';

export type PrivacyMode = 'open' | 'masked' | 'strict';

export type UrgencyLevel = 'Critical' | 'Urgent' | 'Scheduled';

export type SectorType = 'Government' | 'Private' | 'PRCS / Humanitarian' | 'School / Campus';

export type DonationVerificationStatus = 'pending_verification' | 'verified' | 'rejected';

export type FriendRequestStatus = 'pending' | 'accepted' | 'declined';

export type ResetScope = 'all' | 'comms' | 'donations' | 'network';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface RoadCorridor {
  id: string;
  name: string;
  cityOrRegion: string;
  type: 'Highway / Motorway' | 'Major City Artery';
  points: [number, number][];
}

export interface BloodCenter {
  id: string;
  name: string;
  aliases: string[];
  sector: SectorType;
  facilityKind: 'Blood Bank' | 'Hospital & Blood Bank' | 'PRCS / Relief Center' | 'School / Drive Hub';
  city: string;
  area: string;
  address: string;
  streetAddress: string;
  phone: string;
  maskedPhone: string;
  directPhone: string;
  hours: string;
  hours24x7: boolean;
  freeForNeedy: boolean;
  category: string;
  privacyMode: PrivacyMode;
  verifiedScreening: string;
  verified: boolean;
  availableGroups: BloodGroup[];
  availableUnits: Partial<Record<BloodGroup, number>>;
  urgentNeed?: BloodGroup;
  distanceKm?: number;
  etaMinutes?: number;
  lat: number;
  lng: number;
  coords: Coordinates;
}

export interface DonorRecord {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  city: string;
  area: string;
  phone: string;
  available: boolean;
  verified: boolean;
  donationsCount: number;
  lastDonation?: string;
}

export interface FriendContact {
  id: string;
  name: string;
  phone: string;
  bloodGroup: BloodGroup;
  city: string;
}

export interface FriendRequestItem {
  id: string;
  fromName: string;
  fromPhone: string;
  fromBloodGroup: BloodGroup;
  fromCity: string;
  note: string;
  status: FriendRequestStatus;
  createdAt: string;
}

export interface DispatchAlert {
  id: string;
  title: string;
  message: string;
  targetBloodGroup: BloodGroup;
  matchedRecipientsCount: number;
  matchedRecipientNames: string[];
  createdAt: string;
}

export interface DispatchMessage {
  id: string;
  threadId: string;
  recipientId: string;
  sender: string;
  senderLabel: string;
  text: string;
  cipherEnvelope: string;
  encrypted: boolean;
  timestamp: string;
  status: string;
  isSelf?: boolean;
}

export interface StatusUpdate {
  id: string;
  author: string;
  city: string;
  bloodGroup: BloodGroup;
  note: string;
  timestamp: string;
  createdAt: string;
}

export interface ActiveCallSession {
  centerId: string;
  centerName: string;
  phone: string;
  maskedLine: string;
  status: string;
  mode: 'audio' | 'video';
  startedAt: string;
}

export interface RewardItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  partnerType: string;
  realWorldPerk: string;
  pointsCost: number;
  badgeLabel: string;
  claimed: boolean;
}

export interface DonationRecordEntry {
  id: string;
  centerId: string;
  centerName: string;
  bloodGroup: BloodGroup;
  receiptCode: string;
  donatedDate: string;
  status: DonationVerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface RegisteredAccountRecord {
  id: string;
  name: string;
  phone: string;
  password: string;
  city: string;
  bloodGroup: BloodGroup;
  otpVerified: boolean;
}

export interface AppSettings {
  soundAlerts: boolean;
  englishMapOnly: boolean;
  autoSortByActiveLocation: boolean;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

export interface PulseUser {
  id: string;
  name: string;
  phone: string;
  city: string;
  bloodGroup: BloodGroup;
  otpVerified: boolean;
  availableToDonate: boolean;
  isPro: boolean;
  privacyMode: PrivacyMode;
  userCoords: Coordinates;
  points: number;
  verifiedDonations: number;
  lastDonationDaysAgo: number;
  cooldownDaysRequired: number;
  proMonthsRemaining: number;
}
