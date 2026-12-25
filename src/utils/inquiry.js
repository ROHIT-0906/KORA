import { INQUIRY_SECTION_DATA } from '../data/brand.js';
import { RESIDENCE_FORM_OPTIONS } from '../data/residences.js';

const PLACEHOLDER_PATTERNS = [/x/i, /^0+$/, /placeholder/i, /your/i];

/**
 * Validates and extracts E.164 WhatsApp recipient digits from env.
 * Rejects missing values, placeholders, or malformed phone strings.
 */
export function parseWhatsAppRecipient(rawNumber) {
  if (typeof rawNumber !== 'string') {
    return { isValid: false, digits: '' };
  }

  const trimmed = rawNumber.trim();
  if (!trimmed || PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return { isValid: false, digits: '' };
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15 || /^0+$/.test(digits)) {
    return { isValid: false, digits: '' };
  }

  return { isValid: true, digits };
}

export function validateInquiryForm(values) {
  const errors = {};
  const name = typeof values.fullName === 'string' ? values.fullName.trim() : '';
  const mobile = typeof values.mobile === 'string' ? values.mobile.trim() : '';
  const mobileDigits = mobile.replace(/\D/g, '');

  if (name.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!RESIDENCE_FORM_OPTIONS.includes(values.residence)) {
    errors.residence = 'Please select a residence typology.';
  }

  if (!INQUIRY_SECTION_DATA.horizons.includes(values.horizon)) {
    errors.horizon = 'Please select your acquisition horizon.';
  }

  if (!INQUIRY_SECTION_DATA.nextSteps.includes(values.nextStep)) {
    errors.nextStep = 'Please choose your preferred next step.';
  }

  if (mobileDigits.length < 10 || mobileDigits.length > 15) {
    errors.mobile = 'Please enter a valid 10–15 digit mobile or WhatsApp number.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatWhatsAppMessage(values) {
  const residence = (values.residence || '').trim();
  const horizon = (values.horizon || '').trim();
  const nextStep = (values.nextStep || '').trim();
  const fullName = (values.fullName || '').trim();
  const mobile = (values.mobile || '').trim();

  return `Confidential Dossier Request — Kora Alibaug | Residence: ${residence} | Timeline: ${horizon} | Mode: ${nextStep} | Name: ${fullName} | Mobile: ${mobile}`;
}

export function buildWhatsAppDispatch(values, rawRecipient = import.meta.env.VITE_WHATSAPP_NUMBER) {
  const message = formatWhatsAppMessage(values);
  const recipient = parseWhatsAppRecipient(rawRecipient);

  if (!recipient.isValid) {
    return {
      isConfigured: false,
      message,
      url: null,
    };
  }

  return {
    isConfigured: true,
    message,
    url: `https://wa.me/${recipient.digits}?text=${encodeURIComponent(message)}`,
  };
}
