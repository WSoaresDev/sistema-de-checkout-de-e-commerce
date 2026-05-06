// ============================================================
// services/payment.js — Payment Validation (Pure Functions)
// Card brand detection, Luhn algorithm, mask formatters
// ============================================================

// ── CARD BRAND DETECTION ─────────────────────────────────────

/**
 * @typedef {Object} CardBrand
 * @property {string} name
 * @property {string} emoji
 * @property {RegExp} pattern    - matches raw digits
 * @property {number[]} lengths  - valid card number lengths
 * @property {number} cvvLength
 */

/** @type {CardBrand[]} */
const CARD_BRANDS = [
  {
    name: 'Elo',
    emoji: '💳',
    // Elo ranges (abridged — real impl has ~40 ranges)
    pattern: /^(4011|4312|4389|4514|4573|5041|5066|5067|509|6277|6362|6363|6500|6504|6505|6507|6509|6516|6550)/,
    lengths: [16],
    cvvLength: 3,
  },
  {
    name: 'Amex',
    emoji: '💳',
    pattern: /^3[47]/,
    lengths: [15],
    cvvLength: 4,
  },
  {
    name: 'Diners',
    emoji: '💳',
    pattern: /^3(?:0[0-5]|[68])/,
    lengths: [14],
    cvvLength: 3,
  },
  {
    name: 'Hipercard',
    emoji: '💳',
    pattern: /^(606282|3841)/,
    lengths: [13, 16, 19],
    cvvLength: 3,
  },
  {
    name: 'Mastercard',
    emoji: '💳',
    // Mastercard: 51-55 and 2221-2720
    pattern: /^(5[1-5]|2(?:2[2-9][1-9]|[3-6]\d{2}|7[01]\d|720))/,
    lengths: [16],
    cvvLength: 3,
  },
  {
    name: 'Visa',
    emoji: '💳',
    pattern: /^4/,
    lengths: [13, 16, 19],
    cvvLength: 3,
  },
];

/**
 * Detects card brand from raw digit string.
 * Returns null if no brand matches.
 * @param {string} rawDigits - digits only, no spaces
 * @returns {CardBrand|null}
 */
export function detectCardBrand(rawDigits) {
  if (!rawDigits) return null;
  return CARD_BRANDS.find((brand) => brand.pattern.test(rawDigits)) ?? null;
}

// ── LUHN ALGORITHM ───────────────────────────────────────────

/**
 * Validates a card number using the Luhn (mod 10) algorithm.
 * @param {string} rawDigits - digits only
 * @returns {boolean}
 */
export function luhnCheck(rawDigits) {
  if (!rawDigits || rawDigits.length < 13) return false;

  let sum = 0;
  let isEven = false;

  // Traverse digits from right to left
  for (let i = rawDigits.length - 1; i >= 0; i--) {
    let digit = parseInt(rawDigits[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}

/**
 * Full card number validation (brand detection + Luhn + length).
 * @param {string} rawDigits
 * @returns {{ valid: boolean, brand: CardBrand|null, message: string }}
 */
export function validateCardNumber(rawDigits) {
  if (!rawDigits) return { valid: false, brand: null, message: 'Número do cartão obrigatório.' };
  if (rawDigits.length < 13) return { valid: false, brand: null, message: 'Número muito curto.' };

  const brand = detectCardBrand(rawDigits);

  if (brand && !brand.lengths.includes(rawDigits.length)) {
    return { valid: false, brand, message: `${brand.name} deve ter ${brand.lengths.join(' ou ')} dígitos.` };
  }

  if (!luhnCheck(rawDigits)) {
    return { valid: false, brand, message: 'Número de cartão inválido.' };
  }

  return { valid: true, brand, message: '' };
}

// ── EXPIRY VALIDATION ────────────────────────────────────────

/**
 * Validates MM/AA expiry date.
 * @param {string} expiry - formatted as MM/AA
 * @returns {{ valid: boolean, message: string }}
 */
export function validateExpiry(expiry) {
  if (!expiry || expiry.length < 5) return { valid: false, message: 'Data de validade inválida.' };

  const [mm, yy] = expiry.split('/').map(Number);

  if (!mm || mm < 1 || mm > 12) return { valid: false, message: 'Mês inválido.' };

  const now   = new Date();
  const expYr = 2000 + yy;
  const expDt = new Date(expYr, mm - 1, 1); // first day of expiry month

  if (expDt < new Date(now.getFullYear(), now.getMonth(), 1)) {
    return { valid: false, message: 'Cartão expirado.' };
  }

  return { valid: true, message: '' };
}

// ── INPUT MASKS ──────────────────────────────────────────────

/**
 * Formats raw digits into "card number" display (groups of 4).
 * Handles Amex (4-6-5) and standard (4-4-4-4).
 * @param {string} rawDigits
 * @param {CardBrand|null} brand
 * @returns {string}
 */
export function formatCardNumber(rawDigits, brand) {
  if (!rawDigits) return '';
  const isAmex = brand?.name === 'Amex';

  if (isAmex) {
    // Amex: XXXX XXXXXX XXXXX
    const p1 = rawDigits.slice(0, 4);
    const p2 = rawDigits.slice(4, 10);
    const p3 = rawDigits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }

  // Standard: XXXX XXXX XXXX XXXX (XXXX)
  return rawDigits.match(/.{1,4}/g)?.join(' ') ?? rawDigits;
}

/**
 * Masks card number for display, showing only last 4 digits.
 * @param {string} formatted - already formatted with spaces
 * @returns {string}
 */
export function maskCardDisplay(formatted) {
  const parts = formatted.split(' ');
  return parts
    .map((p, i) => (i < parts.length - 1 ? '••••' : p))
    .join(' ');
}

/**
 * Formats CPF input: 000.000.000-00
 * @param {string} value
 * @returns {string}
 */
export function formatCPF(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

/**
 * Formats phone input: (11) 99999-9999
 * @param {string} value
 * @returns {string}
 */
export function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return digits
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

/**
 * Formats CEP: 00000-000
 * @param {string} value
 * @returns {string}
 */
export function formatCEP(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return digits.replace(/(\d{5})(\d)/, '$1-$2');
}

/**
 * Formats card expiry: MM/AA
 * @param {string} value
 * @returns {string}
 */
export function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

// ── FORM VALIDATORS ──────────────────────────────────────────

/**
 * Validates CPF checksum (Receita Federal algorithm).
 * @param {string} cpf - formatted or raw
 * @returns {boolean}
 */
export function validateCPF(cpf) {
  const raw = cpf.replace(/\D/g, '');
  if (raw.length !== 11 || /^(\d)\1{10}$/.test(raw)) return false;

  const calc = (len) =>
    raw
      .slice(0, len)
      .split('')
      .reduce((acc, d, i) => acc + parseInt(d, 10) * (len + 1 - i), 0);

  const rem1 = (calc(9) * 10) % 11;
  const d1   = rem1 >= 10 ? 0 : rem1;
  const rem2 = (calc(10) * 10) % 11;
  const d2   = rem2 >= 10 ? 0 : rem2;

  return d1 === parseInt(raw[9], 10) && d2 === parseInt(raw[10], 10);
}

/**
 * Basic email format validator.
 * @param {string} email
 * @returns {boolean}
 */
export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
