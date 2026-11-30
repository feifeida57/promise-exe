/** Every number the rules use. Requirement ids in comments. */
export const RULES = {
  nightMinutes: 60, // R4.1, R4.4
  maxDread: 100, // R4.1
  openMinutes: 2, // R2.2
  openMinutesPanic: 3, // R2.2
  panicDread: 85, // R2.2, R4.5
  pinMinutes: 1, // R3.2
  wrongPinMinutes: 3, // R3.3
  wrongPinDread: 12, // R3.3
  wrongPasswordMinutes: 1, // R2.5
  wrongPasswordDread: 5, // R2.5
  breatheMinutes: 4, // R4.2
  breatheRelief: 25, // R4.2
  maxBreaths: 3, // R4.2
  wrongCardDread: 15, // R5.3
} as const;
