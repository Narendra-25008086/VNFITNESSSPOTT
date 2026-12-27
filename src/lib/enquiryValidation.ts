import { MEMBERSHIP_CATEGORIES, type InterestOption } from '../data/gymData';

export const ENQUIRY_LIMITS = {
  maxBodyBytes: 16 * 1024, // 16 KB
  nameMin: 2,
  nameMax: 80,
  phoneMinDigits: 10,
  phoneMaxDigits: 15,
  phoneMaxLength: 20,
} as const;

export const ALLOWED_BODY_KEYS = new Set([
  'name',
  'phone',
  'interest',
  'goal',
  'preferredTime',
  'selectedPlan',
]);

export const ALLOWED_INTERESTS: readonly InterestOption[] = [
  'Weight Training',
  'Cardio',
  'Personal Training',
  'Diet Plan',
  'Affordable Supplements',
] as const;

export const ALLOWED_INTERESTS_SET = new Set<string>(ALLOWED_INTERESTS);

export const ALLOWED_GOALS = [
  'Weight Loss',
  'Muscle Gain',
  'General Fitness',
] as const;

export const ALLOWED_GOALS_SET = new Set<string>(ALLOWED_GOALS);

export const ALLOWED_TIMES = [
  'Morning (5:00–10:30 AM Mon–Sat · Sun 6:00–10:00 AM)',
  'Ladies Only (11:00 AM–3:30 PM)',
  'Evening (4:00–10:00 PM · Mon–Sat)',
] as const;

export const ALLOWED_TIMES_SET = new Set<string>(ALLOWED_TIMES);

// Derived directly from actual membership categories in gymData.ts (16 plans)
const CATEGORY_PLAN_LABELS: string[] = MEMBERSHIP_CATEGORIES.flatMap((category) =>
  category.plans.map((plan) => `${category.tabLabel} – ${plan.name} (${plan.price})`)
);

// Matches the exact Christmas Offer plan strings emitted by OffersSection.tsx (8 plans)
const CHRISTMAS_OFFER_PLAN_LABELS: string[] = [
  'Christmas Offer · Gym Only · 1 Month (₹1,000)',
  'Christmas Offer · Gym Only · 3 Months (₹2,000)',
  'Christmas Offer · Gym Only · 6 Months (₹3,500)',
  'Christmas Offer · Gym Only · 1 Year (₹4,500)',
  'Christmas Offer · Gym + Cardio · 1 Month (₹1,400)',
  'Christmas Offer · Gym + Cardio · 3 Months (₹3,000)',
  'Christmas Offer · Gym + Cardio · 6 Months (₹4,500)',
  'Christmas Offer · Gym + Cardio · 1 Year (₹5,500)',
];

export const ALLOWED_PLANS: readonly string[] = [
  ...CATEGORY_PLAN_LABELS,
  ...CHRISTMAS_OFFER_PLAN_LABELS,
];

export const ALLOWED_PLANS_SET = new Set<string>(ALLOWED_PLANS);

/**
 * Supports standard Indian & international phone numbers:
 * - Optional leading + (or parenthesized country code like (+91))
 * - Optional single balanced area/country-code parentheses group
 * - Single spaces or hyphens between digit groups (no consecutive separators)
 * - 10 to 15 digits total, max 20 characters overall
 */
const PHONE_FORMAT_RE =
  /^(?:(?:\(\+\d{1,4}\)|\+\d{1,4}|\(\d{1,4}\))[\s-]?)?(?:\(\d{1,5}\)[\s-]?)?(?:\d+[\s-]?)*\d+$/;

const CONTROL_OR_INVISIBLE_RE = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/;
const REPEATED_SEPARATOR_RE = /[\s-]{2,}/;
const HAS_MULTIPLE_PARENS_RE = /\([^)]*\).*\(/;
const NAME_ALLOWED_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u;

export const PHONE_ERROR_MESSAGE =
  'Please enter a valid phone number (10–15 digits; optional leading +, spaces, hyphens, or parentheses).';

export interface ValidatedEnquiry {
  name: string;
  phone: string;
  interest: InterestOption;
  goal: (typeof ALLOWED_GOALS)[number];
  preferredTime: (typeof ALLOWED_TIMES)[number];
  selectedPlan: string | null;
}

export type ValidationResult =
  | { ok: true; data: ValidatedEnquiry }
  | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function isValidPhoneNumber(value: string): boolean {
  if (!value || value.length > ENQUIRY_LIMITS.phoneMaxLength) return false;
  if (CONTROL_OR_INVISIBLE_RE.test(value)) return false;
  if (REPEATED_SEPARATOR_RE.test(value)) return false;
  if (HAS_MULTIPLE_PARENS_RE.test(value)) return false;

  // Reject unbalanced parentheses
  const opens = (value.match(/\(/g) ?? []).length;
  const closes = (value.match(/\)/g) ?? []).length;
  if (opens !== closes || opens > 1) return false;

  // Allow at most one '+' and only at start (or immediately after opening '(')
  const plusCount = (value.match(/\+/g) ?? []).length;
  if (plusCount > 1 || (plusCount === 1 && !value.startsWith('+') && !value.startsWith('(+'))) {
    return false;
  }

  if (!PHONE_FORMAT_RE.test(value)) return false;

  const digitCount = value.replace(/\D/g, '').length;
  return (
    digitCount >= ENQUIRY_LIMITS.phoneMinDigits &&
    digitCount <= ENQUIRY_LIMITS.phoneMaxDigits
  );
}

export function validateEnquiryPayload(raw: unknown): ValidationResult {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid request payload. Expected a JSON object.' };
  }

  // Reject unexpected extra properties to block payload stuffing or mass assignment
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_BODY_KEYS.has(key)) {
      return { ok: false, error: `Unexpected field in request: "${key}".` };
    }
  }

  // Name: required string, strict length bounds (never silently truncated), no control chars
  if (typeof raw.name !== 'string') {
    return { ok: false, error: 'Name is required and must be text.' };
  }
  if (CONTROL_OR_INVISIBLE_RE.test(raw.name)) {
    return { ok: false, error: 'Name contains invalid control characters.' };
  }
  const name = raw.name.trim().replace(/\s{2,}/g, ' ');
  if (name.length < ENQUIRY_LIMITS.nameMin) {
    return {
      ok: false,
      error: `Please enter your full name (at least ${ENQUIRY_LIMITS.nameMin} characters).`,
    };
  }
  if (raw.name.trim().length > ENQUIRY_LIMITS.nameMax || name.length > ENQUIRY_LIMITS.nameMax) {
    return {
      ok: false,
      error: `Name must not exceed ${ENQUIRY_LIMITS.nameMax} characters.`,
    };
  }
  if (!NAME_ALLOWED_RE.test(name)) {
    return {
      ok: false,
      error: 'Please enter a valid name using letters, spaces, dots, hyphens, or apostrophes.',
    };
  }

  // Phone: required string, consistent Indian/international validation
  if (typeof raw.phone !== 'string') {
    return { ok: false, error: 'Phone number is required and must be text.' };
  }
  if (CONTROL_OR_INVISIBLE_RE.test(raw.phone)) {
    return { ok: false, error: PHONE_ERROR_MESSAGE };
  }
  const phone = raw.phone.trim();
  if (!isValidPhoneNumber(phone)) {
    return { ok: false, error: PHONE_ERROR_MESSAGE };
  }

  // Interest: required allowlisted string
  if (typeof raw.interest !== 'string' || CONTROL_OR_INVISIBLE_RE.test(raw.interest)) {
    return { ok: false, error: 'Please select a valid interest.' };
  }
  const interest = raw.interest.trim();
  if (!ALLOWED_INTERESTS_SET.has(interest)) {
    return { ok: false, error: 'Please select a valid interest.' };
  }

  // Goal: required allowlisted string
  if (typeof raw.goal !== 'string' || CONTROL_OR_INVISIBLE_RE.test(raw.goal)) {
    return { ok: false, error: 'Please select a valid goal.' };
  }
  const goal = raw.goal.trim();
  if (!ALLOWED_GOALS_SET.has(goal)) {
    return { ok: false, error: 'Please select a valid goal.' };
  }

  // Preferred time: required allowlisted string
  if (typeof raw.preferredTime !== 'string' || CONTROL_OR_INVISIBLE_RE.test(raw.preferredTime)) {
    return { ok: false, error: 'Please select a valid preferred time.' };
  }
  const preferredTime = raw.preferredTime.trim();
  if (!ALLOWED_TIMES_SET.has(preferredTime)) {
    return { ok: false, error: 'Please select a valid preferred time.' };
  }

  // Selected plan: optional (undefined, null, or empty string), otherwise must match actual gym plans
  let selectedPlan: string | null = null;
  if (raw.selectedPlan !== undefined && raw.selectedPlan !== null) {
    if (typeof raw.selectedPlan !== 'string') {
      return { ok: false, error: 'Selected plan must be text or null.' };
    }
    if (CONTROL_OR_INVISIBLE_RE.test(raw.selectedPlan)) {
      return { ok: false, error: 'Please select a valid membership plan.' };
    }
    const planTrimmed = raw.selectedPlan.trim();
    if (planTrimmed.length > 0) {
      if (!ALLOWED_PLANS_SET.has(planTrimmed)) {
        return { ok: false, error: 'Please select a valid membership plan.' };
      }
      selectedPlan = planTrimmed;
    }
  }

  return {
    ok: true,
    data: {
      name,
      phone,
      interest: interest as InterestOption,
      goal: goal as (typeof ALLOWED_GOALS)[number],
      preferredTime: preferredTime as (typeof ALLOWED_TIMES)[number],
      selectedPlan,
    },
  };
}

/**
 * Neutralizes spreadsheet formula injection before forwarding values to Google Sheets.
 * Strips invisible/control characters and prefixes any formula-triggering leading token
 * with a single quote so Sheets treats the cell strictly as plain text.
 */
export function escapeSheetCell(value: string): string {
  const cleaned = value.replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '');
  if (!cleaned) return '';
  if (/^\s*[=+\-@|\t\r\n]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

export function buildEnquiryFingerprint(enquiry: ValidatedEnquiry): string {
  const normalizedPhone = enquiry.phone.replace(/\D/g, '');
  const normalizedName = enquiry.name.toLowerCase();
  return [
    normalizedPhone,
    normalizedName,
    enquiry.interest,
    enquiry.goal,
    enquiry.preferredTime,
    enquiry.selectedPlan ?? '',
  ].join('|');
}
