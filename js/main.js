// ============================================================
// main.js — Application Entry Point
// Orchestrates state, services, and UI modules.
// No direct DOM manipulation here — delegates to ui/ layer.
// ============================================================

import { PRODUCTS } from './data/products.js';

import {
  addItem, removeItem, updateQuantity, clearCart,
  calcCartSummary, cartItemCount, isInCart, validateCoupon,
} from './services/cart.js';

import { saveCart, loadCart, saveCoupon, loadCoupon, clearStorage } from './services/storage.js';

import { renderCatalog }              from './ui/catalogRenderer.js';
import { renderCartItems, renderSummary, renderBadge, updateProductCardBtn } from './ui/cartRenderer.js';
import { showToast, bumpBadge, goToStep }   from './ui/utils.js';
import { initCheckout }               from './ui/checkoutController.js';

// ── APPLICATION STATE ─────────────────────────────────────────

/** @type {import('./services/cart.js').CartItem[]} */
let cart = loadCart();

/** @type {string|null} */
let activeCoupon = loadCoupon();

// ── PURE HELPERS ──────────────────────────────────────────────

const getCartIds = () => cart.map((i) => i.id);

// ── STATE → UI SYNC (single source of truth) ──────────────────

function syncUI() {
  const summary = calcCartSummary(cart, activeCoupon);

  renderCartItems(cart, {
    onRemove:    handleRemove,
    onIncrement: handleIncrement,
    onDecrement: handleDecrement,
  });

  renderSummary(summary);
  renderBadge(cartItemCount(cart));

  // Update all product buttons
  PRODUCTS.forEach((p) => updateProductCardBtn(p.id, isInCart(cart, p.id)));
}

function persistAndSync() {
  saveCart(cart);
  saveCoupon(activeCoupon);
  syncUI();
}

// ── CART EVENT HANDLERS ───────────────────────────────────────

function handleAddToCart(product) {
  cart = addItem(cart, product);
  persistAndSync();
  showToast(`${product.emoji} "${product.name}" adicionado!`, 'success');
  bumpBadge(document.getElementById('cartBadge'));
}

function handleRemove(itemId) {
  const item = cart.find((i) => i.id === itemId);
  cart = removeItem(cart, itemId);
  persistAndSync();
  if (item) showToast(`"${item.name}" removido.`, 'info');
}

function handleIncrement(itemId) {
  const item = cart.find((i) => i.id === itemId);
  if (item) {
    cart = updateQuantity(cart, itemId, item.quantity + 1);
    persistAndSync();
  }
}

function handleDecrement(itemId) {
  const item = cart.find((i) => i.id === itemId);
  if (item) {
    cart = updateQuantity(cart, itemId, item.quantity - 1);
    persistAndSync();
    if (item.quantity === 1) showToast(`"${item.name}" removido.`, 'info');
  }
}

function handleClearCart() {
  if (cart.length === 0) return;
  cart         = clearCart();
  activeCoupon = null;
  persistAndSync();
  document.getElementById('couponInput').value = '';
  document.getElementById('couponMsg').textContent = '';
  document.getElementById('couponMsg').className = 'coupon-msg';
  showToast('Carrinho esvaziado.', 'info');
}

function handleApplyCoupon() {
  const input   = document.getElementById('couponInput');
  const msgEl   = document.getElementById('couponMsg');
  const code    = input?.value.trim() ?? '';
  const result  = validateCoupon(code);

  if (msgEl) {
    msgEl.textContent = result.message;
    msgEl.className   = `coupon-msg ${result.valid ? 'success' : 'error'}`;
  }

  if (result.valid) {
    activeCoupon = code;
    persistAndSync();
  }
}

// ── CHECKOUT MODAL ────────────────────────────────────────────

function openCheckout() {
  goToStep(1);
  document.getElementById('checkoutModal')?.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  document.getElementById('checkoutModal')?.classList.add('hidden');
  document.body.style.overflow = '';
}

function handleOrderSuccess(orderNumber) {
  closeCheckout();

  const numEl = document.getElementById('orderNumber');
  if (numEl) numEl.textContent = orderNumber;
  document.getElementById('successModal')?.classList.remove('hidden');

  // Clear cart state
  cart         = clearCart();
  activeCoupon = null;
  clearStorage();
  syncUI();
}

// ── BOOTSTRAP ─────────────────────────────────────────────────

function init() {
  // Render product catalog
  renderCatalog(getCartIds(), handleAddToCart);

  // Initial cart state from localStorage
  syncUI();

  // Wire up checkout controller
  initCheckout(handleOrderSuccess);

  // Header cart button (mobile sidebar toggle already handled via CSS sticky)
  document.getElementById('cartToggleBtn')?.addEventListener('click', () => {
    document.getElementById('cartSidebar')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Clear cart button
  document.getElementById('clearCartBtn')?.addEventListener('click', handleClearCart);

  // Coupon
  document.getElementById('applyCouponBtn')?.addEventListener('click', handleApplyCoupon);
  document.getElementById('couponInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleApplyCoupon();
  });

  // Checkout modal open / close
  document.getElementById('checkoutBtn')?.addEventListener('click', openCheckout);
  document.getElementById('modalClose')?.addEventListener('click', closeCheckout);
  document.getElementById('checkoutModal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeCheckout();
  });

  // Success modal — new order
  document.getElementById('newOrderBtn')?.addEventListener('click', () => {
    document.getElementById('successModal')?.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ESC to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCheckout();
  });
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
