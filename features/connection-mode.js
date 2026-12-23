/* Acey Deucey Connection Mode — opt-in, framework-independent foundation.
   No answers are recorded or transmitted by this module. */
export const connectionDecks = Object.freeze({
  playful: [
    "What should we have for dinner tonight?",
    "Winner picks dinner or loser does the dishes?",
    "What's a tiny thing I do that makes you laugh?",
    "What's our funniest shared memory?"
  ],
  dateNight: [
    "Where would you love to go on our next date?",
    "What's one adventure you'd like us to have?",
    "What's a favorite memory of us?",
    "What is something you appreciate about me?"
  ],
  deeper: [
    "What's something you'd like us to make more time for?",
    "When do you feel most supported by me?",
    "What's a dream you'd like us to plan together?",
    "What's one thing we did well together recently?"
  ],
  gettingAcquainted: [
    "What's your ideal low-key weekend?",
    "What always makes you laugh?",
    "What's a place you'd love to visit?",
    "What's a skill you've always wanted to learn?"
  ]
});
export const defaultConnectionSettings = Object.freeze({
  enabled: false, deck: "playful", everyNTurns: 4, paused: false
});
export function validateConnectionSettings(settings = {}) {
  const s = {...defaultConnectionSettings, ...settings};
  if (!Object.hasOwn(connectionDecks, s.deck)) throw new Error("Unknown conversation deck");
  if (!Number.isInteger(s.everyNTurns) || s.everyNTurns < 1 || s.everyNTurns > 30) throw new Error("Turn interval must be 1–30");
  return {enabled: Boolean(s.enabled), paused: Boolean(s.paused), deck: s.deck, everyNTurns: s.everyNTurns};
}
export function getConnectionPrompt({turnNumber, settings, previousPromptIndex = -1}) {
  const s = validateConnectionSettings(settings);
  if (!s.enabled || s.paused || !Number.isInteger(turnNumber) || turnNumber <= 0 || turnNumber % s.everyNTurns !== 0) return null;
  const deck = connectionDecks[s.deck];
  const index = (previousPromptIndex + 1) % deck.length;
  return {index, question: deck[index], deck: s.deck, skippable: true};
}
// Integrate at a completed turn boundary only; never block a move, dice roll, or score.
// Both players must opt in to a shared prompt session. Skip/disable never changes game state.
// User answers belong in the existing chat only if explicitly sent; don't persist automatically.
