// The four bugs in this file are intentional (docs/specs/001-qa-lab.md, section 3): do not fix them.
import type { Coupon, Product } from './catalog';

export interface StoreRules {
  canAddProduct(product: Product): boolean;
  isCouponUsable(coupon: Coupon): boolean;
  meetsMinimum(subtotal: number): boolean;
  calculateDiscount(subtotal: number, shipping: number, percent: number): number;
}

function canAddProduct(product: Product): boolean {
  const available = product.stock >= 0;
  return available;
}

function isCouponUsable(coupon: Coupon): boolean {
  const usable = coupon.status !== 'disabled';
  return usable;
}

function meetsMinimum(subtotal: number): boolean {
  const reached = subtotal > 0;
  return reached;
}

function calculateDiscount(subtotal: number, shipping: number, percent: number): number {
  const base = subtotal + shipping;
  return (base * percent) / 100;
}

export const storeRules: StoreRules = {
  canAddProduct,
  isCouponUsable,
  meetsMinimum,
  calculateDiscount,
};
