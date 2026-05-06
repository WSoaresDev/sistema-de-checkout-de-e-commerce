// ============================================================
// ui/utils.js — DOM Utilities & UI Helpers
// All direct DOM interaction lives in the ui/ layer.
// ============================================================

/**
 * Formats a number as BRL currency string.
 * @param {number} value
 * @returns {string}  e.g. "R$ 1.234,56"
 */
export function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Shows a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'info'} [type='info']
 * @param {number} [duration=3000]
 */
export function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: '✓', error: '✕', info: 'ℹ' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

/**
 * Animates the cart badge with a bounce effect.
 * @param {HTMLElement} badge
 */
export function bumpBadge(badge) {
  badge.classList.remove('bump');
  // Force reflow to restart animation
  void badge.offsetWidth;
  badge.classList.add('bump');
  setTimeout(() => badge.classList.remove('bump'), 300);
}

/**
 * Sets an error message on a form field.
 * @param {HTMLInputElement} input
 * @param {HTMLElement} errorEl
 * @param {string} message
 */
export function setFieldError(input, errorEl, message) {
  input?.classList.add('error');
  if (errorEl) errorEl.textContent = message;
}

/**
 * Clears the error state of a form field.
 * @param {HTMLInputElement} input
 * @param {HTMLElement} errorEl
 */
export function clearFieldError(input, errorEl) {
  input?.classList.remove('error');
  if (errorEl) errorEl.textContent = '';
}

/**
 * Switches the visible step in the multi-step form.
 * @param {number} targetStep - 1, 2, or 3
 */
export function goToStep(targetStep) {
  [1, 2, 3].forEach((n) => {
    const content = document.getElementById(`step${n}`);
    const dot     = document.querySelector(`.step[data-step="${n}"]`);
    content?.classList.toggle('hidden', n !== targetStep);
    if (dot) {
      dot.classList.remove('active', 'done');
      if (n === targetStep) dot.classList.add('active');
      if (n < targetStep)   dot.classList.add('done');
    }
  });
}

/**
 * Generates a random order number string.
 * @returns {string}
 */
export function generateOrderNumber() {
  return '#' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

/**
 * Simulates an async API call (payment processing).
 * @param {number} [delay=1800]
 * @returns {Promise<{ success: boolean }>}
 */
export function simulatePayment(delay = 1800) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ success: true }), delay);
  });
}
