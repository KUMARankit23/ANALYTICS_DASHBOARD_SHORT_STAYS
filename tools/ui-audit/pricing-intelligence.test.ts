import assert from 'node:assert/strict';
import {
  derivePricingComparison,
  derivePricingIntelligenceRows
} from '../../dashboard/src/lib/metrics';
import type { PricingRecord } from '../../dashboard/src/types/pricing';

function record(overrides: Partial<PricingRecord>): PricingRecord {
  return {
    capturedAt: '2026-12-01T10:00:00.000Z',
    checkin: '2026-12-01',
    checkout: '2026-12-02',
    property: 'Housr Q City',
    city: 'Hyderabad',
    site: 'housr',
    soldOut: 'NO',
    ...overrides
  };
}

const websiteTooHigh = derivePricingIntelligenceRows(derivePricingComparison([
  record({ site: 'housr', final: 2050 }),
  record({ site: 'makemytrip', final: 1452, soldOut: 'NO' }),
  record({ site: 'goibibo', final: 1393, soldOut: 'NO' })
]))[0];

assert.equal(websiteTooHigh.lowestCompetitor?.site, 'goibibo');
assert.equal(websiteTooHigh.websiteTarget, 1253.7);
assert.equal(websiteTooHigh.priceCutNeeded, 796.3);
assert.ok(Math.abs((websiteTooHigh.websiteCheaperThanOTA ?? 0) - (-47.16439339554918)) < 0.000001);
assert.equal(websiteTooHigh.status, 'Website too high');

const soldOutWebsite = derivePricingIntelligenceRows(derivePricingComparison([
  record({ site: 'housr', soldOut: 'YES', listed: 1995 }),
  record({ site: 'makemytrip', soldOut: 'NO', final: 2942 })
]))[0];

assert.equal(soldOutWebsite.status, 'No website rate');
assert.equal(soldOutWebsite.websiteTarget, 2647.8);
assert.equal(soldOutWebsite.priceCutNeeded, null);
assert.ok(soldOutWebsite.remarks.some(remark => remark.site === 'housr' && remark.kind === 'sold_out'));

const targetMet = derivePricingIntelligenceRows(derivePricingComparison([
  record({ site: 'housr', final: 1000 }),
  record({ site: 'makemytrip', soldOut: 'NO', final: 1500 })
]))[0];

assert.equal(targetMet.status, 'Target met');
assert.equal(targetMet.priceCutNeeded, 0);

const noCompetitorRate = derivePricingIntelligenceRows(derivePricingComparison([
  record({ site: 'housr', final: 1000 }),
  record({ site: 'goibibo', soldOut: 'YES' })
]))[0];

assert.equal(noCompetitorRate.status, 'No competitor rate');
assert.equal(noCompetitorRate.lowestCompetitor, null);
assert.equal(noCompetitorRate.websiteTarget, null);

console.log('pricing intelligence rule tests passed');
