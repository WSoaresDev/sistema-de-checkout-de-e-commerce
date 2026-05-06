// ============================================================
// services/storage.js — LocalStorage Persistence Layer
// Wraps localStorage with error handling and JSON serialization.
// ============================================================

import { CART_STORAGE_KEY, COUPON_STORAGE_KEY } from '../config/constants.js';

/**
 * Saves cart array to localStorage.
 * @param {import('./cart.js').CartItem[]} cart
 */
export function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.warn('[ShopFlow] Failed to save cart to localStorage:', err);
  }
}

/**
 * Loads cart array from localStorage.
 * Returns empty array if nothing is stored or data is corrupted.
 * @returns {import('./cart.js').CartItem[]}
 */
export function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

/**
 * Saves active coupon code.
 * @param {string|null} code
 */
export function saveCoupon(code) {
  try {
    if (code) {
      localStorage.setItem(COUPON_STORAGE_KEY, code);
    } else {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  } catch (err) {
    console.warn('[ShopFlow] Failed to save coupon:', err);
  }
}

/**
 * Loads stored coupon code.
 * @returns {string|null}
 */
export function loadCoupon() {
  try {
    return localStorage.getItem(COUPON_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Clears all ShopFlow data from localStorage.
 */
export function clearStorage() {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
    localStorage.removeItem(COUPON_STORAGE_KEY);
  } catch (err) {
    console.warn('[ShopFlow] Failed to clear storage:', err);
  }
}
