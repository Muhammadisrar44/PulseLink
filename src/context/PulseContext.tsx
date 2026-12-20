import { useEffect } from 'react';
import { loadDonors } from '../api/donors';
import { signUpUser, signInUser, signOutUser } from '../lib/authService';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  ALL_BLOOD_GROUPS,
  BLOOD_CENTERS,
  getCityCoordinates,
  INITIAL_FRIEND_REQUESTS,
  INITIAL_FRIENDS,
  INITIAL_REGISTERED_ACCOUNTS,
  INITIAL_USER,
  MAJOR_ROADS_PAKISTAN,
  PAKISTAN_CITIES_500,
  PAKISTAN_DONORS,
  PakistanCityEntry
} from '../data/seedData';
import {
  ActionResult,
  ActiveCallSession,
  AppSettings,
  BloodCenter,
  BloodGroup,
  Coordinates,
  DispatchAlert,
  DispatchMessage,
  DonationRecordEntry,
  DonorRecord,
  FriendContact,
  FriendRequestItem,
  NavSection,
  PrivacyMode,
  PulseUser,
  RegisteredAccountRecord,
  ResetScope,
  RewardItem,
  RoadCorridor,
  StatusUpdate,
  UrgencyLevel
} from '../types/pulselink';
import {
  encryptThreadPayload,
  getCompatibleDonorGroups,
  isValidPhone,
  normalizePhoneKey,
  sanitizeInput
} from '../security/guard';

const INITIAL_REWARDS: RewardItem[] = [
  {
    id: 'rew-1',
    title: 'Priority Dispatch Pass (30 Days)',
    summary: 'Boosts urgent blood request visibility across Sahiwal & nearby centers.',
    description: 'Boosts urgent blood request visibility across Sahiwal & nearby centers.',
    partnerType: 'PulseLink Priority',
    realWorldPerk: 'Instant priority dispatch queue & Pro relay perks',
    pointsCost: 150,
    badgeLabel: 'Priority Boost',
    claimed: false
  },
  {
    id: 'rew-2',
    title: 'Verified Lifesaver Badge',
    summary: 'Highlights verified donation history on your donor profile.',
    description: 'Highlights verified donation history on your donor profile.',
    partnerType: 'Donor Recognition',
    realWorldPerk: 'Priority screening check-in at partner blood banks',
    pointsCost: 250,
    badgeLabel: 'Verified Donor',
    claimed: false
  },
  {
    id: 'rew-3',
    title: 'Regional Transport Voucher',
    summary: 'Assists with local blood transit coordination for emergency cases.',
    description: 'Assists with local blood transit coordination for emergency cases.',
    partnerType: 'Logistics Partner',
    realWorldPerk: 'Local emergency dispatch ride credit in Sahiwal',
    pointsCost: 400,
    badgeLabel: 'Transit Support',
    claimed: false
  }
];

const INITIAL_MESSAGES: DispatchMessage[] = [
  {
    id: 'msg-1',
    threadId: 'center-1',
    recipientId: 'center-1',
    sender: 'DHQ Sahiwal Coordinator',
    senderLabel: 'DHQ Sahiwal Desk',
    text: 'Emergency blood desk active. Share required blood group and patient unit.',
    cipherEnvelope: encryptThreadPayload(
      'center-1',
      'Emergency blood desk active. Share required blood group and patient unit.'
    ),
    encrypted: true,
    timestamp: '03:45 AM',
    status: 'E2EE Delivered',
    isSelf: false
  }
];

const INITIAL_STATUSES: StatusUpdate[] = [
  {
    id: 'st-1',
    author: 'Bilal Ahmad',
    city: 'Sahiwal',
    bloodGroup: 'O-',
    note: 'O- donor standing by near Farid Town for urgent cases.',
    timestamp: 'Just now',
    createdAt: 'Just now'
  }
];

interface PulseContextValue {
  user: PulseUser;
  settings: AppSettings;
  registeredAccounts: RegisteredAccountRecord[];
  cities: PakistanCityEntry[];
  activeLocationLabel: string;
  accountWelcomeMessage: string | null;
  authModalOpen: boolean;
  pendingOtpCode: string | null;
  donationHistory: DonationRecordEntry[];
  centers: BloodCenter[];
  sortedCenters: BloodCenter[];
  roads: RoadCorridor[];
  donors: DonorRecord[];
  friends: FriendContact[];
  friendRequests: FriendRequestItem[];
  rewards: RewardItem[];
  messages: DispatchMessage[];
  statuses: StatusUpdate[];
  activeThreadId: string;
  activeSection: NavSection;
  activeTab: string;
  sidebarOpen: boolean;
  upgradeModalOpen: boolean;
  dispatchAlert: DispatchAlert | null;
  activeChatCenterId: string | null;
  activeCall: ActiveCallSession | null;
  searchQuery: string;
  selectedBloodGroup: 'ALL' | BloodGroup;
  urgencyLevel: UrgencyLevel;
  userCoords: Coordinates;
  gpsStatus: string;
  hasCustomLocation: boolean;
  setAuthModalOpen: (open: boolean) => void;
  dismissWelcomeMessage: () => void;
  requestOtpForAccount: (profile: {
    name: string;
    phone: string;
    password: string;
    city: string;
    bloodGroup: BloodGroup;
  }) => ActionResult;
  verifyAccountOtp: (otpInput: string) => ActionResult;
  signInWithCredentials: (phoneInput: string, passwordInput: string) => ActionResult;
  logoutAccount: () => ActionResult;
  setActiveLocationByCity: (cityName: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setActiveThreadId: (id: string) => void;
  setActiveSection: (section: NavSection) => void;
  setActiveTab: (tab: string) => void;
  setSidebarOpen: (open: boolean) => void;
  setUpgradeModalOpen: (open: boolean) => void;
  setSearchQuery: (q: string) => void;
  setSelectedBloodGroup: (bg: 'ALL' | BloodGroup) => void;
  setUrgencyLevel: (level: UrgencyLevel) => void;
  locateUser: () => void;
  updateUser: (patch: Partial<PulseUser>) => ActionResult;
  setPrivacyMode: (mode: PrivacyMode) => void;
  activateProWithCriteria: (criteria: {
    verifiedDonorCriteriaConfirmed: boolean;
    medicalCooldownConfirmed: boolean;
  }) => ActionResult;
  claimReward: (rewardId: string) => ActionResult;
  submitDonationProof: (input: {
    centerId: string;
    receiptCode: string;
    donatedDate: string;
  }) => ActionResult;
  verifyDonationRecord: (recordId: string) => ActionResult;
  sendMessage: (threadId: string, text: string) => ActionResult;
  publishStatus: (note: string) => ActionResult;
  sendFriendRequest: (input: {
    name: string;
    phone: string;
    bloodGroup: BloodGroup;
    city: string;
    note?: string;
  }) => ActionResult;
  respondFriendRequest: (requestId: string, accept: boolean) => ActionResult;
  startCall: (centerOrId: string | BloodCenter, mode?: 'audio' | 'video') => void;
  endCall: () => void;
  addFriend: (contact: Omit<FriendContact, 'id'>) => ActionResult;
  removeFriend: (id: string) => void;
  openChatWithCenter: (centerId: string) => void;
  closeChat: () => void;
  triggerDispatchAlert: (
    title: string,
    message: string,
    targetBloodGroup?: BloodGroup
  ) => void;
  clearDispatchAlert: () => void;
  resetDemoData: (scope?: ResetScope) => ActionResult;
}

const PulseContext = createContext<PulseContextValue | undefined>(undefined);

function playAlertTone(enabled: boolean): void {
  if (!enabled) return;
  try {
    const win = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = win.AudioContext || win.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  } catch {
    // Audio playback may be blocked until user gesture
  }
}

export const PulseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<PulseUser>(INITIAL_USER);
  const [settings, setSettings] = useState<AppSettings>({
    soundAlerts: true,
    englishMapOnly: true,
    autoSortByActiveLocation: true
  });
  const [registeredAccounts, setRegisteredAccounts] = useState<RegisteredAccountRecord[]>(
    INITIAL_REGISTERED_ACCOUNTS
  );
  const [activeLocationLabel, setActiveLocationLabel] = useState<string>('Sahiwal, Pakistan');
  const [accountWelcomeMessage, setAccountWelcomeMessage] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [pendingProfile, setPendingProfile] = useState<{
    name: string;
    phone: string;
    password: string;
    city: string;
    bloodGroup: BloodGroup;
  } | null>(null);
  const [pendingOtpCode, setPendingOtpCode] = useState<string | null>(null);
  const [donationHistory, setDonationHistory] = useState<DonationRecordEntry[]>([]);
  const [centers] = useState<BloodCenter[]>(BLOOD_CENTERS);
  const [roads] = useState<RoadCorridor[]>(MAJOR_ROADS_PAKISTAN);
  const [donors, setDonors] = useState<DonorRecord[]>(PAKISTAN_DONORS);
  useEffect(() => {
    let active = true;
    loadDonors()
      .then((rows) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return;
        setDonors((prev) => {
          const existingIds = new Set(prev.map((d) => String(d.id)));
          const mapped = rows.map((r) => ({
            id: String(r.id),
            name: r.name,
            bloodGroup: r.bloodGroup,
            city: r.city,
            available: Boolean(r.available),
          })) as unknown as DonorRecord[];
          const fresh = mapped.filter((m) => !existingIds.has(String(m.id)));
          return fresh.length ? [...fresh, ...prev] : prev;
        });
      })
      .catch((err) => {
        console.warn('Backend donors fallback to local list:', err);
      });
    return () => {
      active = false;
    };
  }, []);
  const [friends, setFriends] = useState<FriendContact[]>(INITIAL_FRIENDS);
  const [friendRequests, setFriendRequests] = useState<FriendRequestItem[]>(INITIAL_FRIEND_REQUESTS);
  const [rewards, setRewards] = useState<RewardItem[]>(INITIAL_REWARDS);
  const [messages, setMessages] = useState<DispatchMessage[]>(INITIAL_MESSAGES);
  const [statuses, setStatuses] = useState<StatusUpdate[]>(INITIAL_STATUSES);
  const [activeThreadId, setActiveThreadId] = useState<string>('center-1');
  const [activeSection, setActiveSection] = useState<NavSection>('dispatch');
  const [activeTab, setActiveTab] = useState<string>('dispatch');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState<boolean>(false);
  const [dispatchAlert, setDispatchAlert] = useState<DispatchAlert | null>(null);
  const [activeChatCenterId, setActiveChatCenterId] = useState<string | null>(null);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<'ALL' | BloodGroup>('ALL');
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('Urgent');
  const [userCoords, setUserCoords] = useState<Coordinates>(INITIAL_USER.userCoords);
  const [gpsStatus, setGpsStatus] = useState<string>('Sahiwal Reference Lock');
  const [hasCustomLocation, setHasCustomLocation] = useState<boolean>(false);

  const sortedCenters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = centers.filter((c) => {
      if (selectedBloodGroup !== 'ALL' && !c.availableGroups.includes(selectedBloodGroup)) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });

    if (!settings.autoSortByActiveLocation) return list;

    const focusCity = (activeLocationLabel.split(',')[0] || user.city || 'Sahiwal').toLowerCase();
    return [...list].sort((a, b) => {
      const aLocal = a.city.toLowerCase() === focusCity ? 0 : 1;
      const bLocal = b.city.toLowerCase() === focusCity ? 0 : 1;
      if (aLocal !== bLocal) return aLocal - bLocal;
      return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
    });
  }, [centers, searchQuery, selectedBloodGroup, settings.autoSortByActiveLocation, activeLocationLabel, user.city]);

  const setActiveLocationByCity = useCallback((cityName: string) => {
    const cleanCity = sanitizeInput(cityName) || 'Sahiwal';
    const coords = getCityCoordinates(cleanCity);
    setActiveLocationLabel(`${cleanCity}, Pakistan`);
    setUserCoords(coords);
    setHasCustomLocation(true);
    setGpsStatus(`Active Location: ${cleanCity}`);
    setUser((prev) => ({ ...prev, city: cleanCity, userCoords: coords }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const locateUser = useCallback(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setGpsStatus('Acquiring GPS...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserCoords(nextCoords);
          setHasCustomLocation(true);
          setActiveLocationLabel(`GPS (${nextCoords.lat.toFixed(3)}, ${nextCoords.lng.toFixed(3)})`);
          setGpsStatus(`GPS Locked (${nextCoords.lat.toFixed(4)}, ${nextCoords.lng.toFixed(4)})`);
          setUser((prev) => ({ ...prev, userCoords: nextCoords }));
        },
        () => {
          setUserCoords(INITIAL_USER.userCoords);
          setHasCustomLocation(false);
          setActiveLocationLabel('Sahiwal, Pakistan');
          setGpsStatus('Using Sahiwal default coordinates');
        }
      );
    } else {
      setGpsStatus('Using Sahiwal default coordinates');
    }
  }, []);

  const dismissWelcomeMessage = useCallback(() => {
    setAccountWelcomeMessage(null);
  }, []);

  const requestOtpForAccount = useCallback(
    (profile: {
      name: string;
      phone: string;
      password: string;
      city: string;
      bloodGroup: BloodGroup;
    }): ActionResult => {
      const cleanName = sanitizeInput(profile.name);
      const cleanPhone = sanitizeInput(profile.phone);
      const cleanPassword = sanitizeInput(profile.password);
      const cleanCity = sanitizeInput(profile.city || 'Sahiwal');
      const bg: BloodGroup = ALL_BLOOD_GROUPS.includes(profile.bloodGroup)
        ? profile.bloodGroup
        : 'O+';

      if (!cleanName || cleanName.length < 2) {
        return { ok: false, error: 'Incorrect: please enter your full name.' };
      }
      if (!isValidPhone(cleanPhone)) {
        return {
          ok: false,
          error: 'Incorrect: please enter a valid mobile number (e.g. +92 300 1234567).'
        };
      }
      if (cleanPassword.length < 6) {
        return {
          ok: false,
          error: 'Incorrect: please choose a password with at least 6 characters.'
        };
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      setPendingProfile({
        name: cleanName,
        phone: cleanPhone,
        password: cleanPassword,
        city: cleanCity,
        bloodGroup: bg
      });
      setPendingOtpCode(code);

      return {
        ok: true,
        message: `6-digit OTP sent to ${cleanPhone}. Verification code: ${code}`
      };
    },
    []
  );

  const verifyAccountOtp = useCallback(
    (otpInput: string): ActionResult => {
      const cleanCode = sanitizeInput(otpInput);
      if (!pendingOtpCode || !pendingProfile) {
        return { ok: false, error: 'Please request an OTP first.' };
      }
      if (cleanCode !== pendingOtpCode) {
        return { ok: false, error: 'Incorrect OTP code. Please enter the exact 6-digit code.' };
      }

      const createdName = pendingProfile.name;
      const createdBg = pendingProfile.bloodGroup;
      const createdCity = pendingProfile.city;
      const createdPhone = pendingProfile.phone;

      setRegisteredAccounts((prev) => {
        const key = normalizePhoneKey(createdPhone);
        const filtered = prev.filter((acc) => normalizePhoneKey(acc.phone) !== key);
        return [
          ...filtered,
          {
            id: `acc-${Date.now()}`,
            name: createdName,
            phone: createdPhone,
            password: pendingProfile.password,
            city: createdCity,
            bloodGroup: createdBg,
            otpVerified: true
          }
        ];
      });

      setUser((prev) => ({
        ...prev,
        id: `user-${Date.now()}`,
        name: createdName,
        phone: createdPhone,
        city: createdCity,
        bloodGroup: createdBg,
        otpVerified: true,
        availableToDonate: true
      }));

      setActiveLocationByCity(createdCity);

      
      void signUpUser({ fullName: createdName, phone: createdPhone, passwordHash: pendingProfile.password, bloodGroup: createdBg, city: createdCity });
const welcomeText = `Welcome to PulseLink, ${createdName}! Your account (${createdBg}, ${createdCity}) is now created and Verified.`;
      setAccountWelcomeMessage(welcomeText);

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-welcome-${Date.now()}`,
          threadId: 'center-1',
          recipientId: 'center-1',
          sender: 'PulseLink Verification Desk',
          senderLabel: 'PulseLink Official (Verified)',
          text: welcomeText,
          cipherEnvelope: encryptThreadPayload('center-1', welcomeText),
          encrypted: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Verified E2EE',
          isSelf: false
        }
      ]);

      setPendingProfile(null);
      setPendingOtpCode(null);
      setAuthModalOpen(false);
      return { ok: true, message: 'Account created and verified via OTP.' };
    },
    [pendingOtpCode, pendingProfile, setActiveLocationByCity]
  );

  const signInWithCredentials = useCallback(
    (phoneInput: string, passwordInput: string): ActionResult => {
      const cleanPhone = sanitizeInput(phoneInput);
      const cleanPass = sanitizeInput(passwordInput);

      if (!isValidPhone(cleanPhone)) {
        return {
          ok: false,
          error: 'Incorrect: please enter a valid registered phone number.'
        };
      }
      if (!cleanPass) {
        return {
          ok: false,
          error: 'Incorrect: please enter your account password.'
        };
      }

      const key = normalizePhoneKey(cleanPhone);
      const match = registeredAccounts.find(
        (acc) => normalizePhoneKey(acc.phone) === key && acc.password === cleanPass
      );

      if (!match) {
        return {
          ok: false,
          error: 'Incorrect phone number or password. Account not found or credentials do not match.'
        };
      }

      setUser((prev) => ({
        ...prev,
        id: match.id,
        name: match.name,
        phone: match.phone,
        city: match.city,
        bloodGroup: match.bloodGroup,
        otpVerified: true,
        availableToDonate: true
      }));

      setActiveLocationByCity(match.city);
      
      void signInUser(cleanPhone);
const welcomeText = `Welcome back, ${match.name}! Signed in (${match.bloodGroup}, ${match.city}) • Verified.`;
      setAccountWelcomeMessage(welcomeText);
      setAuthModalOpen(false);
      return { ok: true, message: welcomeText };
    },
    [registeredAccounts, setActiveLocationByCity]
  );

  const logoutAccount = useCallback((): ActionResult => {
    void signOutUser(user?.id ?? null, user?.phone ?? '');
    setUser((prev) => ({
      ...INITIAL_USER,
      city: prev.city || 'Sahiwal',
      userCoords: prev.userCoords
    }));
    setPendingProfile(null);
    setPendingOtpCode(null);
    setAccountWelcomeMessage('You have logged out safely.');
    return { ok: true, message: 'Logged out cleanly.' };
  }, []);

  const updateUser = useCallback((patch: Partial<PulseUser>): ActionResult => {
    setUser((prev) => {
      const nextName = patch.name !== undefined ? sanitizeInput(patch.name) : prev.name;
      const nextCity = patch.city !== undefined ? sanitizeInput(patch.city) : prev.city;
      const nextPhone = patch.phone !== undefined ? sanitizeInput(patch.phone) : prev.phone;
      const phoneChanged = patch.phone !== undefined && nextPhone !== prev.phone;

      return {
        ...prev,
        ...patch,
        name: nextName,
        city: nextCity,
        phone: nextPhone,
        otpVerified: phoneChanged ? false : (patch.otpVerified ?? prev.otpVerified)
      };
    });
    return { ok: true, message: 'Profile updated.' };
  }, []);

  const setPrivacyMode = useCallback((mode: PrivacyMode) => {
    setUser((prev) => ({ ...prev, privacyMode: mode }));
  }, []);

  const activateProWithCriteria = useCallback(
    (criteria: {
      verifiedDonorCriteriaConfirmed: boolean;
      medicalCooldownConfirmed: boolean;
    }): ActionResult => {
      if (!user.otpVerified) {
        return {
          ok: false,
          error: 'Verify your account with OTP first before requesting Pro access.'
        };
      }
      if (user.verifiedDonations < 1) {
        return {
          ok: false,
          error:
            'Pro subscription requires at least 1 blood-bank-verified donation record. Submit and verify a slip first.'
        };
      }
      if (!criteria.verifiedDonorCriteriaConfirmed || !criteria.medicalCooldownConfirmed) {
        return {
          ok: false,
          error: 'Please confirm both donor eligibility criteria checkboxes to activate Pro.'
        };
      }

      setUser((prev) => ({
        ...prev,
        isPro: true,
        proMonthsRemaining: Math.max(prev.proMonthsRemaining, 3)
      }));
      setUpgradeModalOpen(false);
      return { ok: true, message: 'PulseLink Pro activated based on verified donor criteria.' };
    },
    [user.otpVerified, user.verifiedDonations]
  );

  const submitDonationProof = useCallback(
    (input: {
      centerId: string;
      receiptCode: string;
      donatedDate: string;
    }): ActionResult => {
      if (!user.otpVerified) {
        return {
          ok: false,
          error: 'Please verify your account via OTP before logging a donation.'
        };
      }
      const cleanCode = sanitizeInput(input.receiptCode).toUpperCase();
      if (!cleanCode || cleanCode.length < 5) {
        return {
          ok: false,
          error: 'Enter a valid blood bank slip / receipt code (at least 5 characters).'
        };
      }
      const center = centers.find((c) => c.id === input.centerId) ?? centers[0];
      const entry: DonationRecordEntry = {
        id: `don-${Date.now()}`,
        centerId: center.id,
        centerName: center.name,
        bloodGroup: user.bloodGroup,
        receiptCode: cleanCode,
        donatedDate: sanitizeInput(input.donatedDate) || new Date().toISOString().slice(0, 10),
        status: 'pending_verification'
      };
      setDonationHistory((prev) => [entry, ...prev]);
      return {
        ok: true,
        message: `Donation slip ${cleanCode} submitted for ${center.name} verification.`
      };
    },
    [centers, user.bloodGroup, user.otpVerified]
  );

  const verifyDonationRecord = useCallback(
    (recordId: string): ActionResult => {
      const target = donationHistory.find((d) => d.id === recordId);
      if (!target) {
        return { ok: false, error: 'Donation record not found.' };
      }
      if (target.status === 'verified') {
        return { ok: false, error: 'This donation is already verified.' };
      }

      setDonationHistory((prev) =>
        prev.map((item) =>
          item.id === recordId
            ? {
                ...item,
                status: 'verified',
                verifiedBy: `${item.centerName} Desk`,
                verifiedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            : item
        )
      );

      setUser((prev) => ({
        ...prev,
        verifiedDonations: prev.verifiedDonations + 1,
        points: prev.points + 150,
        lastDonationDaysAgo: 0
      }));

      return {
        ok: true,
        message: `Verified slip ${target.receiptCode}. +150 PulsePoints awarded; cooldown timer reset.`
      };
    },
    [donationHistory]
  );

  const claimReward = useCallback(
    (rewardId: string): ActionResult => {
      const target = rewards.find((r) => r.id === rewardId);
      if (!target) {
        return { ok: false, error: 'Reward not found.' };
      }
      if (target.claimed) {
        return { ok: false, error: 'Reward already claimed.' };
      }
      if (user.points < target.pointsCost) {
        return { ok: false, error: `Need ${target.pointsCost} PulsePoints to claim.` };
      }

      setRewards((prev) =>
        prev.map((item) => (item.id === rewardId ? { ...item, claimed: true } : item))
      );
      setUser((prev) => ({
        ...prev,
        points: prev.points - target.pointsCost
      }));
      return { ok: true, message: `Claimed "${target.title}".` };
    },
    [rewards, user.points]
  );

  const sendMessage = useCallback(
    (threadId: string, text: string): ActionResult => {
      const clean = sanitizeInput(text);
      if (!clean) {
        return { ok: false, error: 'Message cannot be empty.' };
      }
      const senderName = user.name || 'Responder';
      const newMsg: DispatchMessage = {
        id: `msg-${Date.now()}`,
        threadId,
        recipientId: threadId,
        sender: senderName,
        senderLabel: `${senderName} (${user.bloodGroup})${user.otpVerified ? ' • Verified' : ''}`,
        text: clean,
        cipherEnvelope: encryptThreadPayload(threadId, clean),
        encrypted: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: user.privacyMode === 'strict' ? 'Coordinator Relay (E2EE)' : 'Sent (E2EE)',
        isSelf: true
      };
      setMessages((prev) => [...prev, newMsg]);
      return { ok: true, message: 'Encrypted message sent to selected thread.' };
    },
    [user.name, user.bloodGroup, user.otpVerified, user.privacyMode]
  );

  const publishStatus = useCallback(
    (note: string): ActionResult => {
      const clean = sanitizeInput(note);
      if (!clean) {
        return { ok: false, error: 'Please enter a status note.' };
      }
      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const update: StatusUpdate = {
        id: `st-${Date.now()}`,
        author: user.name || 'Responder',
        city: user.city || 'Sahiwal',
        bloodGroup: user.bloodGroup,
        note: clean,
        timestamp: nowLabel,
        createdAt: nowLabel
      };
      setStatuses((prev) => [update, ...prev]);
      return { ok: true, message: 'Status published.' };
    },
    [user.name, user.city, user.bloodGroup]
  );

  const sendFriendRequest = useCallback(
    (input: {
      name: string;
      phone: string;
      bloodGroup: BloodGroup;
      city: string;
      note?: string;
    }): ActionResult => {
      const cleanName = sanitizeInput(input.name);
      const cleanPhone = sanitizeInput(input.phone);
      const cleanCity = sanitizeInput(input.city || 'Sahiwal');
      const bg: BloodGroup = ALL_BLOOD_GROUPS.includes(input.bloodGroup)
        ? input.bloodGroup
        : 'O+';

      if (!cleanName) {
        return { ok: false, error: 'Contact name is required.' };
      }
      if (!isValidPhone(cleanPhone)) {
        return { ok: false, error: 'Please enter a valid phone number.' };
      }

      const newContact: FriendContact = {
        id: `friend-${Date.now()}`,
        name: cleanName,
        phone: cleanPhone,
        bloodGroup: bg,
        city: cleanCity
      };
      setFriends((prev) => [...prev, newContact]);

      const outgoingReq: FriendRequestItem = {
        id: `req-${Date.now()}`,
        fromName: cleanName,
        fromPhone: cleanPhone,
        fromBloodGroup: bg,
        fromCity: cleanCity,
        note: sanitizeInput(input.note || 'Added to PulseLink trusted donor circle.'),
        status: 'accepted',
        createdAt: 'Just now'
      };
      setFriendRequests((prev) => [outgoingReq, ...prev]);
      return { ok: true, message: `Connection added with ${cleanName} (${bg}).` };
    },
    []
  );

  const respondFriendRequest = useCallback(
    (requestId: string, accept: boolean): ActionResult => {
      const req = friendRequests.find((r) => r.id === requestId);
      if (!req) return { ok: false, error: 'Request not found.' };

      setFriendRequests((prev) =>
        prev.map((r) =>
          r.id === requestId ? { ...r, status: accept ? 'accepted' : 'declined' } : r
        )
      );

      if (accept) {
        setFriends((prev) => [
          ...prev,
          {
            id: `friend-${Date.now()}`,
            name: req.fromName,
            phone: req.fromPhone,
            bloodGroup: req.fromBloodGroup,
            city: req.fromCity
          }
        ]);
        return { ok: true, message: `Accepted connection request from ${req.fromName}.` };
      }
      return { ok: true, message: `Declined request from ${req.fromName}.` };
    },
    [friendRequests]
  );

  const startCall = useCallback(
    (centerOrId: string | BloodCenter, mode: 'audio' | 'video' = 'audio') => {
      const targetId = typeof centerOrId === 'string' ? centerOrId : centerOrId.id;
      const center =
        typeof centerOrId === 'string'
          ? (centers.find((c) => c.id === targetId) ?? centers[0])
          : centerOrId;
      if (!center) return;
      setActiveCall({
        centerId: center.id,
        centerName: center.name,
        phone: center.phone,
        maskedLine: center.maskedPhone || '+92 ••• •••0145',
        status: 'Connected (Relay)',
        mode,
        startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    },
    [centers]
  );

  const endCall = useCallback(() => {
    setActiveCall(null);
  }, []);

  const addFriend = useCallback(
    (contact: Omit<FriendContact, 'id'>): ActionResult => {
      return sendFriendRequest(contact);
    },
    [sendFriendRequest]
  );

  const removeFriend = useCallback((id: string) => {
    setFriends((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const openChatWithCenter = useCallback((centerId: string) => {
    setActiveThreadId(centerId);
    setActiveChatCenterId(centerId);
  }, []);

  const closeChat = useCallback(() => {
    setActiveChatCenterId(null);
  }, []);

  const triggerDispatchAlert = useCallback(
    (title: string, message: string, targetBloodGroup?: BloodGroup) => {
      const bg: BloodGroup =
        targetBloodGroup && ALL_BLOOD_GROUPS.includes(targetBloodGroup)
          ? targetBloodGroup
          : selectedBloodGroup !== 'ALL'
            ? selectedBloodGroup
            : user.bloodGroup;

      const compatible = getCompatibleDonorGroups(bg);

      const matchedDonors = donors
        .filter((d) => d.available && compatible.includes(d.bloodGroup))
        .map((d) => `${d.name} (${d.bloodGroup})`);

      const matchedFriends = friends
        .filter((f) => compatible.includes(f.bloodGroup))
        .map((f) => `${f.name} (${f.bloodGroup})`);

      const recipients = [...matchedDonors, ...matchedFriends];

      playAlertTone(settings.soundAlerts);
      setDispatchAlert({
        id: `alert-${Date.now()}`,
        title: sanitizeInput(title),
        message: sanitizeInput(message),
        targetBloodGroup: bg,
        matchedRecipientsCount: recipients.length,
        matchedRecipientNames: recipients,
        createdAt: new Date().toLocaleTimeString()
      });
    },
    [donors, friends, selectedBloodGroup, user.bloodGroup, settings.soundAlerts]
  );

  const clearDispatchAlert = useCallback(() => {
    setDispatchAlert(null);
  }, []);

  const resetDemoData = useCallback((scope: ResetScope = 'all'): ActionResult => {
    if (scope === 'comms') {
      setMessages(INITIAL_MESSAGES);
      setStatuses(INITIAL_STATUSES);
      setDispatchAlert(null);
      return { ok: true, message: 'Messages, status updates, and active alerts reset.' };
    }

    if (scope === 'network') {
      setFriends(INITIAL_FRIENDS);
      setFriendRequests(INITIAL_FRIEND_REQUESTS);
      return { ok: true, message: 'Friend circle and pending requests reset.' };
    }

    if (scope === 'donations') {
      setDonationHistory([]);
      setRewards(INITIAL_REWARDS);
      setUser((prev) => ({
        ...prev,
        points: 0,
        verifiedDonations: 0,
        isPro: false,
        proMonthsRemaining: 0
      }));
      return { ok: true, message: 'Donation slips, rewards, points, and Pro status reset.' };
    }

    setUser(INITIAL_USER);
    setActiveLocationLabel('Sahiwal, Pakistan');
    setAccountWelcomeMessage(null);
    setPendingProfile(null);
    setPendingOtpCode(null);
    setDonationHistory([]);
    setFriends(INITIAL_FRIENDS);
    setFriendRequests(INITIAL_FRIEND_REQUESTS);
    setRewards(INITIAL_REWARDS);
    setMessages(INITIAL_MESSAGES);
    setStatuses(INITIAL_STATUSES);
    setActiveThreadId('center-1');
    setDispatchAlert(null);
    setActiveChatCenterId(null);
    setActiveCall(null);
    setSearchQuery('');
    setSelectedBloodGroup('ALL');
    setUrgencyLevel('Urgent');
    setUserCoords(INITIAL_USER.userCoords);
    setHasCustomLocation(false);
    setGpsStatus('Sahiwal Reference Lock');
    return { ok: true, message: 'All PulseLink data reset to clean initial state.' };
  }, []);

  const value = useMemo<PulseContextValue>(
    () => ({
      user,
      settings,
      registeredAccounts,
      cities: PAKISTAN_CITIES_500,
      activeLocationLabel,
      accountWelcomeMessage,
      authModalOpen,
      pendingOtpCode,
      donationHistory,
      centers,
      sortedCenters,
      roads,
      donors,
      friends,
      friendRequests,
      rewards,
      messages,
      statuses,
      activeThreadId,
      activeSection,
      activeTab,
      sidebarOpen,
      upgradeModalOpen,
      dispatchAlert,
      activeChatCenterId,
      activeCall,
      searchQuery,
      selectedBloodGroup,
      urgencyLevel,
      userCoords,
      gpsStatus,
      hasCustomLocation,
      setAuthModalOpen,
      dismissWelcomeMessage,
      requestOtpForAccount,
      verifyAccountOtp,
      signInWithCredentials,
      logoutAccount,
      setActiveLocationByCity,
      updateSettings,
      setActiveThreadId,
      setActiveSection,
      setActiveTab,
      setSidebarOpen,
      setUpgradeModalOpen,
      setSearchQuery,
      setSelectedBloodGroup,
      setUrgencyLevel,
      locateUser,
      updateUser,
      setPrivacyMode,
      activateProWithCriteria,
      claimReward,
      submitDonationProof,
      verifyDonationRecord,
      sendMessage,
      publishStatus,
      sendFriendRequest,
      respondFriendRequest,
      startCall,
      endCall,
      addFriend,
      removeFriend,
      openChatWithCenter,
      closeChat,
      triggerDispatchAlert,
      clearDispatchAlert,
      resetDemoData
    }),
    [
      user,
      settings,
      registeredAccounts,
      activeLocationLabel,
      accountWelcomeMessage,
      authModalOpen,
      pendingOtpCode,
      donationHistory,
      centers,
      sortedCenters,
      roads,
      donors,
      friends,
      friendRequests,
      rewards,
      messages,
      statuses,
      activeThreadId,
      activeSection,
      activeTab,
      sidebarOpen,
      upgradeModalOpen,
      dispatchAlert,
      activeChatCenterId,
      activeCall,
      searchQuery,
      selectedBloodGroup,
      urgencyLevel,
      userCoords,
      gpsStatus,
      hasCustomLocation,
      dismissWelcomeMessage,
      requestOtpForAccount,
      verifyAccountOtp,
      signInWithCredentials,
      logoutAccount,
      setActiveLocationByCity,
      updateSettings,
      locateUser,
      updateUser,
      setPrivacyMode,
      activateProWithCriteria,
      claimReward,
      submitDonationProof,
      verifyDonationRecord,
      sendMessage,
      publishStatus,
      sendFriendRequest,
      respondFriendRequest,
      startCall,
      endCall,
      addFriend,
      removeFriend,
      openChatWithCenter,
      closeChat,
      triggerDispatchAlert,
      clearDispatchAlert,
      resetDemoData
    ]
  );

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>;
};

export function usePulse(): PulseContextValue {
  const ctx = useContext(PulseContext);
  if (!ctx) {
    throw new Error('usePulse must be used within a PulseProvider');
  }
  return ctx;
}


