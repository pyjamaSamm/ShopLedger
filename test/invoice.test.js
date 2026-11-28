'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, sku, name, hsn, price, qty, gstRate) {
  return { id, sku, name, hsn, price, qty, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 mixed 18% and 5% slabs without coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        line(8, 'BEV-001', 'Assam CTC Masala Chai 250g', '0902', 140, 2, 18),
        line(2, 'GRN-002', 'Unpolished Toor Dal 1kg', '0713', 165, 2, 5)
      ]
    },
    expectedInvoice: {
      subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9,
      rows: [
        { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineTax: 50.4 },
        { name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 }
      ]
    },
    expectedPricing: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 }
  },
  {
    name: 'invoice matches checkout coupon and GST for #1002',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        line(1, 'GRN-001', 'Indrayani Basmati Rice 5kg', '1006', 640, 1, 5),
        line(4, 'OIL-001', 'Cold-Pressed Sunflower Oil 1L', '1512', 190, 2, 5)
      ]
    },
    expectedInvoice: {
      subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
      rows: [
        { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
        { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
      ]
    },
    expectedPricing: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  },
  {
    name: 'invoice matches capped SAVE10 checkout for #1004',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        line(5, 'OIL-002', 'Cold-Pressed Groundnut Oil 5L', '1508', 1120, 2, 5)
      ]
    },
    expectedInvoice: {
      subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
      rows: [
        { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
      ]
    },
    expectedPricing: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 all 18% slabs without coupon',
    order: {
      id: 1008,
      coupon: '',
      items: [
        line(8, 'BEV-001', 'Assam CTC Masala Chai 250g', '0902', 140, 1, 18),
        line(12, 'BEV-003', 'Kokum Sherbet Concentrate 750ml', '2106', 180, 2, 18)
      ]
    },
    expectedInvoice: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      rows: [
        { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
        { name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
      ]
    },
    expectedPricing: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 }
  }
];

test('invoice uses checkout tax and capped discount for #1004', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      line(5, 'OIL-002', 'Cold-Pressed Groundnut Oil 5L', '1508', 1120, 2, 5)
    ]
  };
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.equal(invoiceFigures.discount, checkoutFigures.discount);
  assert.equal(invoiceFigures.tax, checkoutFigures.tax);
  assert.equal(invoiceFigures.total, checkoutFigures.total);
  assert.equal(invoiceFigures.rows[0].gstPercent, checkoutFigures.lines[0].gstPercent);
  assert.equal(invoiceFigures.rows[0].lineTax, checkoutFigures.lines[0].tax);
});

for (const scenario of cases) {
  test(scenario.name, () => {
    // Compute both paths for the same item fields and coupon.
    const invoiceFigures = invoice.computeInvoiceFigures(scenario.order);
    const checkoutFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(invoiceFigures, scenario.expectedInvoice);
    assert.deepEqual({
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total
    }, scenario.expectedPricing);
  });
}
