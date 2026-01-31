const { allocateToken, PRIORITY } = require("../services/tokenAllocator");

// --------------------
// SAMPLE SLOTS (1 Doctor, 3 Slots)
// --------------------
const slots = [
  {
    slotId: "D1_S1",
    doctorId: "D1",
    start: "09:00",
    end: "10:00",
    capacity: 3
  },
  {
    slotId: "D1_S2",
    doctorId: "D1",
    start: "10:00",
    end: "11:00",
    capacity: 3
  },
  {
    slotId: "D1_S3",
    doctorId: "D1",
    start: "11:00",
    end: "12:00",
    capacity: 3
  }
];

// --------------------
// TOKEN STORE (in-memory)
// --------------------
let tokens = [];

// Utility to print slot state
function printSlots() {
  console.log("\n--- SLOT STATUS ---");
  for (let slot of slots) {
    const slotTokens = tokens
      .filter(t => t.slotId === slot.slotId && t.status === "ACTIVE")
      .sort((a, b) => {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return a.position - b.position;
      });

    console.log(
      `${slot.slotId} (${slot.start}-${slot.end}):`,
      slotTokens.map(t => `${t.tokenId}[p${t.priority}]`).join(" -> ")
    );
  }
  console.log("-------------------\n");
}

// --------------------
// Helper to create token
// --------------------
let tokenCounter = 1;
function createToken(source, priority) {
  return {
    tokenId: `T${tokenCounter++}`,
    source,
    priority,
    status: "ACTIVE"
  };
}

// --------------------
// SIMULATION START
// --------------------

console.log("🚶 Adding walk-in patients");
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("WALK_IN", PRIORITY.WALK_IN)
});
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("WALK_IN", PRIORITY.WALK_IN)
});
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("WALK_IN", PRIORITY.WALK_IN)
});
printSlots();

console.log("🖥️ Adding online booking");
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("ONLINE", PRIORITY.ONLINE)
});
printSlots();

console.log("🚑 EMERGENCY arrives");
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("EMERGENCY", PRIORITY.EMERGENCY)
});
printSlots();

console.log("🚶 More walk-ins");
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("WALK_IN", PRIORITY.WALK_IN)
});
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("WALK_IN", PRIORITY.WALK_IN)
});
printSlots();

console.log("🚑 Another EMERGENCY");
tokens = allocateToken({
  tokens,
  slots,
  newToken: createToken("EMERGENCY", PRIORITY.EMERGENCY)
});
printSlots();

console.log("✅ Final token list:");
console.table(tokens);
