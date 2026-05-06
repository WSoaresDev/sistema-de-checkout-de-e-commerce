// ============================================================
// ui/cartRenderer.js — Cart DOM Rendering
// Responsible ONLY for updating the cart sidebar UI.
// ============================================================

import { formatBRL } from './utils.js';

/**
 * Renders the list of cart items in the sidebar.
 * @param {import('../services/cart.js').CartItem[]} cart
 * @param {{ onRemove: Function, onIncrement: Function, onDecrement: Function }} callbacks
 */
export function renderCartItems(cart, { onRemove, onIncrement, onDecrement }) {
  const container = document.getElementById('cartItems');
  const emptyEl   = document.getElementById('cartEmpty');
  if (!container) return;

  // Clear existing items (keep the empty state element)
  Array.from(container.children).forEach((child) => {
    if (!child.id || child.id !== 'cartEmpty') child.remove();
  });

  if (cart.length === 0) {
    emptyEl?.style.removeProperty('display');
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';

  const fragment = document.createDocumentFragment();

  cart.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.dataset.id = item.id;
    el.innerHTML = `
      <div class="cart-item__icon">${item.emoji}</div>
      <div class="cart-item__info">
        <div class="cart-item__name">${escapeHTML(item.name)}</div>
        <div class="cart-item__price">${formatBRL(item.price * item.quantity)}</div>
      </div>
      <div class="cart-item__controls">
        <div class="qty-control">
          <button class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Diminuir quantidade">−</button>
          <span class="qty-display">${item.quantity}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Aumentar quantidade">+</button>
        </div>
        <button class="remove-btn" data-action="remove" data-id="${item.id}" aria-label="Remover item">✕ remover</button>
      </div>
    `;

    // Attach events
    el.querySelector('[data-action="dec"]').addEventListener('click', () => onDecrement(item.id));
    el.querySelector('[data-action="inc"]').addEventListener('click', () => onIncrement(item.id));
    el.querySelector('[data-action="remove"]').addEventListener('click', () => onRemove(item.id));

    fragment.appendChild(el);
  });

  container.appendChild(fragment);
}

/**
 * Updates the order summary section values.
 * @param {import('../services/cart.js').CartSummary} summary
 */
export function renderSummary(summary) {
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set('subtotalVal', formatBRL(summary.subtotal));
  set('taxVal',      formatBRL(summary.tax));
  set('totalVal',    formatBRL(summary.total));
  set('recapTotal',  formatBRL(summary.total));

  // Shipping
  const shippingEl = document.getElementById('shippingVal');
  const shippingInfo = document.getElementById('shippingInfo');
  if (shippingEl) {
    shippingEl.textContent = summary.shipping > 0 ? formatBRL(summary.shipping) : 'Calculando...';
  }
  if (shippingInfo) {
    shippingInfo.textContent = summary.shippingZone || '';
  }

  // Discount
  const discountRow   = document.getElementById('discountRow');
  const discountVal   = document.getElementById('discountVal');
  const discountLabel = document.getElementById('discountLabel');

  if (discountRow) {
    if (summary.discount > 0) {
      discountRow.style.display = 'flex';
      if (discountVal)   discountVal.textContent   = `— ${formatBRL(summary.discount)}`;
      if (discountLabel) discountLabel.textContent = `(${summary.discountPercent}%)`;
    } else {
      discountRow.style.display = 'none';
    }
  }

  // Checkout button
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.disabled = summary.subtotal === 0;
  }
}

/**
 * Updates the cart badge count in the header.
 * @param {number} count
 */
export function renderBadge(count) {
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = count;
}

/**
 * Updates product card button state (in cart / add to cart).
 * @param {string} productId
 * @param {boolean} inCart
 */
export function updateProductCardBtn(productId, inCart) {
  const btn = document.querySelector(`[data-product-btn="${productId}"]`);
  if (!btn) return;
  btn.classList.toggle('in-cart', inCart);
  btn.textContent = inCart ? '✓ No carrinho' : '+ Adicionar';
}

// ── HELPERS ──────────────────────────────────────────────────

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
