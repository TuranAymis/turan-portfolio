import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../data/content';
import { store } from '../../lab/store';
import { runStoreTests } from '../../lab/testRunner';
import { formatTestRun } from '../../utils/testRunReport';

const report = (lang: 'en' | 'tr') => formatTestRun(runStoreTests(store), CONTENT[lang].translations);

describe('run-tests report', () => {
  it('prints the real result in Turkish', () => {
    expect(report('tr').map((line) => line.message)).toEqual([
      'PASS  stoktaki ürün sepete eklenir',
      'PASS  kuponsuz toplam doğru',
      'PASS  geçerli kupon kabul edilir',
      'FAIL  tükenen ürün eklenemez',
      'FAIL  süresi dolan kupon reddedilir',
      'FAIL  500 TL altında kupon geçmez',
      '3 geçti, 3 kaldı',
      'Kapsam dışı: indirim hesabı',
    ]);
  });

  it('prints the same result in English', () => {
    expect(report('en').map((line) => line.message)).toEqual([
      'PASS  in-stock product is added to the cart',
      'PASS  total without a coupon is correct',
      'PASS  valid coupon is accepted',
      'FAIL  sold-out product cannot be added',
      'FAIL  expired coupon is rejected',
      'FAIL  coupon is rejected below 500 TL',
      '3 passed, 3 failed',
      'Out of scope: discount calculation',
    ]);
  });

  it('follows the store instead of printing fixed lines', () => {
    const closed = { ...store, addProduct: (items: never[]) => ({ accepted: false, items }) } as unknown as typeof store;
    const lines = formatTestRun(runStoreTests(closed), CONTENT.en.translations);
    expect(lines[0]).toEqual({ message: 'FAIL  in-stock product is added to the cart', level: 'ERROR' });
    expect(lines[3]).toEqual({ message: 'PASS  sold-out product cannot be added', level: 'SUCCESS' });
  });
});
