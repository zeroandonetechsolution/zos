import { describe, it, expect } from 'vitest';
import { assertAiActionAllowed, isAutonomyAllowed, requiresHumanApproval } from '../../src/lib/zos/ai-governance';

describe('AI governance', () => {
  it('allows L0/L1 by default ceiling', () => {
    expect(isAutonomyAllowed('L0', 'L1')).toBe(true);
    expect(isAutonomyAllowed('L1', 'L1')).toBe(true);
    expect(isAutonomyAllowed('L2', 'L1')).toBe(false);
  });

  it('requires approval for L2+', () => {
    expect(requiresHumanApproval('L1')).toBe(false);
    expect(requiresHumanApproval('L2')).toBe(true);
    expect(requiresHumanApproval('L4')).toBe(true);
  });

  it('blocks disallowed or unapproved actions', () => {
    expect(() => assertAiActionAllowed({ requested: 'L2', approvedMax: 'L1', humanApproved: true })).toThrow();
    expect(() => assertAiActionAllowed({ requested: 'L2', approvedMax: 'L2', humanApproved: false })).toThrow();
    expect(() => assertAiActionAllowed({ requested: 'L2', approvedMax: 'L2', humanApproved: true })).not.toThrow();
  });

  it('blocks on kill switch', () => {
    expect(() => assertAiActionAllowed({ requested: 'L0', killSwitchEnabled: true })).toThrow(/kill switch/);
  });
});
