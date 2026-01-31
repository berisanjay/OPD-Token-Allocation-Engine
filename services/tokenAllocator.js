// ======================================================
// PRIORITY DEFINITIONS
// Higher number = higher importance
// These values NEVER change once assigned to a token
// ======================================================
const PRIORITY = {
  EMERGENCY: 5,   // Must be handled immediately
  PAID: 4,        // Paid priority patients
  FOLLOW_UP: 3,   // Doctor-requested follow-ups
  ONLINE: 2,      // Online booked patients
  WALK_IN: 1      // Normal walk-in patients
};

// ======================================================
// HELPER FUNCTION:
// Get all ACTIVE tokens of a slot
// and order them correctly
// ======================================================
function getTokensForSlot(tokens, slotId) {
  return tokens
    // Take only tokens of this slot and which are active
    .filter(t => t.slotId === slotId && t.status === "ACTIVE")

    // Sort tokens:
    // 1. Higher priority first
    // 2. If same priority → earlier position first (FIFO)
    .sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      return a.position - b.position;
    });
}

// ======================================================
// HELPER FUNCTION:
// Move a displaced token to the next available slot
// IMPORTANT RULE:
// Displaced tokens NEVER bump others
// They only look for free space
// ======================================================
function forwardDisplacedToken(tokens, token, currentSlot, slots) {

  // Find index of the current slot (time order)
  const currentIndex = slots.findIndex(
    s => s.slotId === currentSlot.slotId
  );

  // Try placing the token in future slots only
  for (let i = currentIndex + 1; i < slots.length; i++) {
    const nextSlot = slots[i];

    // Get current tokens of the next slot
    const slotTokens = getTokensForSlot(tokens, nextSlot.slotId);

    // If there is space in the slot, place token here
    if (slotTokens.length < nextSlot.capacity) {
      token.slotId = nextSlot.slotId;
      token.position = slotTokens.length + 1;
      return;
    }
  }

  // If no future slot has space
  // Token is delayed, not rejected
  token.status = "DELAYED";
}

// ======================================================
// CORE EMERGENCY HANDLING LOGIC
// This is where dynamic reallocation happens
// ======================================================
function insertWithReallocation(tokens, slot, newToken, slots) {

  // Step 1: Insert emergency token into the slot
  // position = 0 temporarily so it comes first
  newToken.slotId = slot.slotId;
  newToken.position = 0;
  tokens.push(newToken);

  // Step 2: Recalculate correct positions
  // after inserting emergency
  let slotTokens = getTokensForSlot(tokens, slot.slotId);
  slotTokens.forEach((t, i) => {
    t.position = i + 1;
  });

  // Step 3: Check if slot capacity is exceeded
  if (slotTokens.length > slot.capacity) {

    // The last token is:
    // lowest priority + last position
    const displaced = slotTokens[slotTokens.length - 1];

    // Remove displaced token from this slot
    displaced.slotId = null;
    displaced.position = null;

    // Forward displaced token to next slots
    forwardDisplacedToken(tokens, displaced, slot, slots);
  }
}

// ======================================================
// MAIN FUNCTION:
// Decides where a new token should go
// ======================================================
function allocateToken({ tokens, slots, newToken }) {

  // Go through slots in time order (per doctor)
  for (let slot of slots) {
    const slotTokens = getTokensForSlot(tokens, slot.slotId);

    // CASE 1: Slot has space → normal insertion
    if (slotTokens.length < slot.capacity) {
      newToken.slotId = slot.slotId;
      newToken.position = slotTokens.length + 1;
      tokens.push(newToken);
      return tokens;
    }

    // CASE 2: Slot is full AND token is emergency
    if (newToken.priority === PRIORITY.EMERGENCY) {
      insertWithReallocation(tokens, slot, newToken, slots);
      return tokens;
    }

    // CASE 3: Slot full and non-emergency
    // → try next slot
  }

  // CASE 4: No slot available at all
  newToken.status = "DELAYED";
  tokens.push(newToken);
  return tokens;
}

// ======================================================
// EXPORTS
// ======================================================
module.exports = {
  allocateToken,
  PRIORITY
};
