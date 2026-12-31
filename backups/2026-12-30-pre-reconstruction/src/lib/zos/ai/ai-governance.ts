export const AI_AUTONOMY_LEVELS = ['L0','L1','L2','L3','L4'] as const;
export type AiAutonomyLevel = typeof AI_AUTONOMY_LEVELS[number];

export const AI_LEVEL_DESCRIPTIONS: Record<AiAutonomyLevel, string> = {
  L0: 'Observe only. No mutations.',
  L1: 'Analyze and recommend. No mutations.',
  L2: 'Execute only after explicit human approval.',
  L3: 'Execute automatically within restricted, pre-approved policies.',
  L4: 'Coordinated multi-agent execution within explicitly approved policies.',
};

export const DEFAULT_AI_AUTONOMY_LEVEL: AiAutonomyLevel = 'L1';
export const MAX_AUTOMATIC_AI_AUTONOMY_LEVEL: AiAutonomyLevel = 'L1';

export function requiresHumanApproval(level: AiAutonomyLevel): boolean {
  return level === 'L2' || level === 'L3' || level === 'L4';
}

export function isAutonomyAllowed(requested: AiAutonomyLevel, approvedMax: AiAutonomyLevel): boolean {
  return AI_AUTONOMY_LEVELS.indexOf(requested) <= AI_AUTONOMY_LEVELS.indexOf(approvedMax);
}

export function assertAiActionAllowed(input: { requested: AiAutonomyLevel; approvedMax?: AiAutonomyLevel; humanApproved?: boolean; killSwitchEnabled?: boolean }) {
  const approvedMax = input.approvedMax ?? MAX_AUTOMATIC_AI_AUTONOMY_LEVEL;
  if (input.killSwitchEnabled) throw new Error('AI execution is disabled by emergency kill switch.');
  if (!isAutonomyAllowed(input.requested, approvedMax)) {
    throw new Error(`AI autonomy level ${input.requested} exceeds approved maximum ${approvedMax}.`);
  }
  if (requiresHumanApproval(input.requested) && !input.humanApproved) {
    throw new Error(`AI autonomy level ${input.requested} requires explicit human approval.`);
  }
}
