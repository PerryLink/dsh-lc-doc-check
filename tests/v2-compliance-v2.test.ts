import { describe, it, expect } from 'vitest';
import { runLcDocCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-lc-doc-check v2 compliance', () => {
  it('blocks late shipment under UCP 600', () => {
    const res = runLcDocCheckV2(
      { docId: 'LC-9', text: 'Bill of Lading', fields: { onBoardDate: '2026-06-20', latestShipmentDate: '2026-06-15' } },
      undefined,
      { asOfDate: '2026-06-21' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
