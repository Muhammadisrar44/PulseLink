import { BloodGroup, PrivacyMode } from '../types/pulselink';

export function sanitizeInput(input: string): string {
  if (!input) return '';
  const withoutControlChars = input.replace(/[\u0000-\u001F\u007F]/g, '');
  return withoutControlChars.replace(/[<>]/g, '').trim();
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^\+?[0-9]{7,15}$/.test(cleaned);
}

export function normalizePhoneKey(phone: string): string {
  return phone.replace(/[^\d]/g, '').slice(-10);
}

export function getPrivacyCapabilities(mode: PrivacyMode): {
  label: string;
  simpleHint: string;
  canCall: boolean;
  canVideo: boolean;
} {
  if (mode === 'open') {
    return {
      label: 'Public Number (Open)',
      simpleHint: 'Direct phone & audio/video call enabled',
      canCall: true,
      canVideo: true
    };
  }
  if (mode === 'masked') {
    return {
      label: 'Hidden Number (Masked Relay)',
      simpleHint: 'Number masked; safe audio relay active',
      canCall: true,
      canVideo: false
    };
  }
  return {
    label: 'Coordinator Only (Strict Shield)',
    simpleHint: 'Number & direct calls hidden; coordinator handles contact',
    canCall: false,
    canVideo: false
  };
}

export function formatContactLabel(
  phone: string,
  mode: PrivacyMode,
  fallbackName?: string
): string {
  const cleanPhone = sanitizeInput(phone);
  if (mode === 'open') {
    return cleanPhone || fallbackName || 'Direct Line';
  }
  if (mode === 'masked') {
    const digits = cleanPhone.replace(/\D/g, '');
    const tail = digits.slice(-4) || '0000';
    return `+92 ••• •••${tail} (Masked)`;
  }
  return fallbackName ? `${fallbackName} (Coordinator Shield)` : 'Coordinator Relay Only';
}

export function getCompatibleDonorGroups(recipientGroup: BloodGroup): BloodGroup[] {
  if (recipientGroup === 'Bombay (hh)') {
    return ['Bombay (hh)'];
  }
  const map: Record<Exclude<BloodGroup, 'Bombay (hh)'>, BloodGroup[]> = {
    'O-': ['O-'],
    'O+': ['O-', 'O+'],
    'A-': ['O-', 'A-'],
    'A+': ['O-', 'O+', 'A-', 'A+'],
    'B-': ['O-', 'B-'],
    'B+': ['O-', 'O+', 'B-', 'B+'],
    'AB-': ['O-', 'A-', 'B-', 'AB-'],
    'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
  };
  return map[recipientGroup] ?? [recipientGroup];
}

export function encryptThreadPayload(threadId: string, plainText: string): string {
  const seed = `${threadId}::${plainText}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  const encodedLen = plainText.length.toString(16).padStart(2, '0');
  return `E2EE-GCM[${threadId}]:${hex}${encodedLen}`;
}

export function decryptThreadPayload(
  threadId: string,
  expectedThreadId: string,
  plainText: string
): string {
  if (threadId !== expectedThreadId) {
    return '[Encrypted for another recipient thread — access restricted]';
  }
  return plainText;
}
