// ============================================================
// ui/checkoutController.js — Checkout Form Logic
// Handles step navigation, input masks, card validation UI
// ============================================================

import {
  detectCardBrand,
  validateCardNumber,
  validateExpiry,
  validateCPF,
  validateEmail,
  formatCardNumber,
  formatCPF,
  formatPhone,
  formatCEP,
  formatExpiry,
} from '../services/payment.js';

import { setFieldError, clearFieldError, goToStep, showToast, simulatePayment, generateOrderNumber } from './utils.js';

// ── INIT ─────────────────────────────────────────────────────

/** @type {string|null} */
let currentPayMethod = 'credit';

/**
 * Initialises the checkout modal event listeners.
 * @param {Function} onSuccess - callback after successful order
 */
export function initCheckout(onSuccess) {
  initPaymentTabs();
  initCardInputs();
  initMaskInputs();
  initStepNavigation(onSuccess);
}

// ── PAYMENT METHOD TABS ───────────────────────────────────────

function initPaymentTabs() {
  const tabs = document.querySelectorAll('.pay-tab');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      currentPayMethod = tab.dataset.method;
      togglePaymentSections(currentPayMethod);
    });
  });
}

function togglePaymentSections(method) {
  const cardForm    = document.getElementById('cardForm');
  const pixSection  = document.getElementById('pixSection');
  const boletoSection = document.getElementById('boletoSection');
  const installments = document.getElementById('installmentsGroup');

  cardForm?.classList.toggle('hidden', !['credit', 'debit'].includes(method));
  pixSection?.classList.toggle('hidden', method !== 'pix');
  boletoSection?.classList.toggle('hidden', method !== 'boleto');
  if (installments) installments.style.display = method === 'credit' ? 'flex' : 'none';
}

// ── CARD INPUTS & REAL-TIME DETECTION ───────────────────────

function initCardInputs() {
  const numberInput  = document.getElementById('cardNumber');
  const holderInput  = document.getElementById('cardHolder');
  const expiryInput  = document.getElementById('cardExpiry');
  const cvvInput     = document.getElementById('cardCvv');

  let currentBrand = null;

  // --- Card Number ---
  numberInput?.addEventListener('input', (e) => {
    const raw    = e.target.value.replace(/\D/g, '').slice(0, 19);
    currentBrand = detectCardBrand(raw);

    const formatted  = formatCardNumber(raw, currentBrand);
    e.target.value   = formatted;

    // Update card preview
    document.getElementById('cardNumberDisplay').textContent =
      formatted.padEnd(19, '•').replace(/\S{4}/g, (m, i) => (i > 0 ? ' ' + m : m)).trim() || '•••• •••• •••• ••••';

    // Update flag badge
    const badge = document.getElementById('cardFlagBadge');
    if (badge) badge.textContent = currentBrand ? getBrandEmoji(currentBrand.name) : '';

    // Clear previous error if user is typing
    if (raw.length > 0) clearFieldError(numberInput, document.getElementById('cardNumberErr'));
  });

  // --- Card Holder ---
  holderInput?.addEventListener('input', (e) => {
    e.target.value = e.target.value.toUpperCase();
    const holderDisplay = document.getElementById('cardHolderDisplay');
    if (holderDisplay) holderDisplay.textContent = e.target.value || 'NOME DO TITULAR';
  });

  // --- Expiry ---
  expiryInput?.addEventListener('input', (e) => {
    const formatted = formatExpiry(e.target.value);
    e.target.value  = formatted;
    const expiryDisplay = document.getElementById('cardExpiryDisplay');
    if (expiryDisplay) expiryDisplay.textContent = formatted || 'MM/AA';
  });

  // --- CVV ---
  cvvInput?.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
  });
}

// ── MASK INPUTS ───────────────────────────────────────────────

function initMaskInputs() {
  const masks = [
    { id: 'cpf',   fn: formatCPF },
    { id: 'phone', fn: formatPhone },
    { id: 'cep',   fn: formatCEP },
  ];

  masks.forEach(({ id, fn }) => {
    const el = document.getElementById(id);
    el?.addEventListener('input', (e) => { e.target.value = fn(e.target.value); });
  });
}

// ── STEP NAVIGATION & VALIDATION ────────────────────────────

function initStepNavigation(onSuccess) {
  // Step 1 → 2
  document.getElementById('toStep2')?.addEventListener('click', () => {
    if (validateStep1()) goToStep(2);
  });

  // Step 2 → 1
  document.getElementById('toStep1Back')?.addEventListener('click', () => goToStep(1));

  // Step 2 → 3
  document.getElementById('toStep3')?.addEventListener('click', () => {
    if (validateStep2()) goToStep(3);
  });

  // Step 3 → 2
  document.getElementById('toStep2Back')?.addEventListener('click', () => goToStep(2));

  // Pay
  document.getElementById('payBtn')?.addEventListener('click', async () => {
    if (!validateStep3()) return;
    await processPayment(onSuccess);
  });
}

// ── STEP VALIDATORS ───────────────────────────────────────────

function validateStep1() {
  let valid = true;

  // Full Name
  const name    = document.getElementById('fullName');
  const nameErr = document.getElementById('fullNameErr');
  if (!name.value.trim() || name.value.trim().split(' ').length < 2) {
    setFieldError(name, nameErr, 'Informe seu nome completo.');
    valid = false;
  } else clearFieldError(name, nameErr);

  // CPF
  const cpf    = document.getElementById('cpf');
  const cpfErr = document.getElementById('cpfErr');
  if (!validateCPF(cpf.value)) {
    setFieldError(cpf, cpfErr, 'CPF inválido.');
    valid = false;
  } else clearFieldError(cpf, cpfErr);

  // Email
  const email    = document.getElementById('email');
  const emailErr = document.getElementById('emailErr');
  if (!validateEmail(email.value)) {
    setFieldError(email, emailErr, 'E-mail inválido.');
    valid = false;
  } else clearFieldError(email, emailErr);

  // Phone
  const phone    = document.getElementById('phone');
  const phoneErr = document.getElementById('phoneErr');
  const rawPhone = phone.value.replace(/\D/g, '');
  if (rawPhone.length < 10) {
    setFieldError(phone, phoneErr, 'Telefone inválido.');
    valid = false;
  } else clearFieldError(phone, phoneErr);

  return valid;
}

function validateStep2() {
  let valid = true;

  const required = [
    { id: 'cep',          errId: 'cepErr',          msg: 'CEP obrigatório.',    minLen: 9 },
    { id: 'street',       errId: 'streetErr',        msg: 'Rua obrigatória.' },
    { id: 'number',       errId: 'numberErr',        msg: 'Número obrigatório.' },
    { id: 'neighborhood', errId: 'neighborhoodErr',  msg: 'Bairro obrigatório.' },
    { id: 'city',         errId: 'cityErr',          msg: 'Cidade obrigatória.' },
  ];

  required.forEach(({ id, errId, msg, minLen }) => {
    const input = document.getElementById(id);
    const errEl = document.getElementById(errId);
    const val   = input?.value.trim() ?? '';
    if (!val || (minLen && val.length < minLen)) {
      setFieldError(input, errEl, msg);
      valid = false;
    } else clearFieldError(input, errEl);
  });

  // State
  const state    = document.getElementById('state');
  const stateErr = document.getElementById('stateErr');
  if (!state?.value) {
    setFieldError(state, stateErr, 'Selecione o estado.');
    valid = false;
  } else clearFieldError(state, stateErr);

  return valid;
}

function validateStep3() {
  if (!['credit', 'debit'].includes(currentPayMethod)) return true; // PIX/Boleto need no card validation

  let valid = true;

  // Card number
  const numInput  = document.getElementById('cardNumber');
  const numErr    = document.getElementById('cardNumberErr');
  const rawDigits = numInput?.value.replace(/\D/g, '') ?? '';
  const numResult = validateCardNumber(rawDigits);
  if (!numResult.valid) {
    setFieldError(numInput, numErr, numResult.message);
    valid = false;
  } else clearFieldError(numInput, numErr);

  // Holder
  const holder    = document.getElementById('cardHolder');
  const holderErr = document.getElementById('cardHolderErr');
  if (!holder?.value.trim() || holder.value.trim().split(' ').length < 2) {
    setFieldError(holder, holderErr, 'Informe o nome completo do titular.');
    valid = false;
  } else clearFieldError(holder, holderErr);

  // Expiry
  const expiry    = document.getElementById('cardExpiry');
  const expiryErr = document.getElementById('cardExpiryErr');
  const expResult = validateExpiry(expiry?.value ?? '');
  if (!expResult.valid) {
    setFieldError(expiry, expiryErr, expResult.message);
    valid = false;
  } else clearFieldError(expiry, expiryErr);

  // CVV
  const cvv    = document.getElementById('cardCvv');
  const cvvErr = document.getElementById('cardCvvErr');
  if (!cvv?.value || cvv.value.length < 3) {
    setFieldError(cvv, cvvErr, 'CVV inválido.');
    valid = false;
  } else clearFieldError(cvv, cvvErr);

  return valid;
}

// ── PAYMENT PROCESSING ────────────────────────────────────────

async function processPayment(onSuccess) {
  const payBtn = document.getElementById('payBtn');
  if (payBtn) {
    payBtn.disabled     = true;
    payBtn.textContent  = 'Processando...';
  }

  try {
    const result = await simulatePayment();
    if (result.success) {
      const orderNum = generateOrderNumber();
      onSuccess(orderNum);
    } else {
      showToast('Falha no pagamento. Tente novamente.', 'error');
    }
  } catch {
    showToast('Erro de conexão. Verifique sua internet.', 'error');
  } finally {
    if (payBtn) {
      payBtn.disabled    = false;
      payBtn.textContent = 'Finalizar Pedido';
    }
  }
}

// ── HELPERS ───────────────────────────────────────────────────

function getBrandEmoji(name) {
  const map = {
    Visa: '🔵', Mastercard: '🔴', Elo: '🟡', Amex: '🟢', Hipercard: '🔴', Diners: '⚪',
  };
  return map[name] ?? '💳';
}
