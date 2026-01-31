const express = require("express");
const router = express.Router();

const { allocateToken, PRIORITY } = require("../services/tokenAllocator");

const doctors = require("../data/doctors.json");
const slots = require("../data/slots.json");
let tokens = require("../data/tokens.json");

// Map source to priority
function getPriority(source) {
  return PRIORITY[source] || PRIORITY.WALK_IN;
}

// ---------------------------
// Create Token
// ---------------------------
router.post("/", (req, res) => {
  const { patientName, doctorId, source } = req.body;

  if (!patientName || !doctorId || !source) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const newToken = {
    tokenId: `T${tokens.length + 1}`,
    patientName,
    doctorId,
    source,
    priority: getPriority(source),
    status: "ACTIVE"
  };

  tokens = allocateToken({
    tokens,
    slots: slots.filter(s => s.doctorId === doctorId),
    newToken
  });

  res.json({ message: "Token created", token: newToken });
});

// ---------------------------
// Cancel Token
// ---------------------------
router.post("/:tokenId/cancel", (req, res) => {
  const token = tokens.find(t => t.tokenId === req.params.tokenId);

  if (!token) {
    return res.status(404).json({ error: "Token not found" });
  }

  token.status = "CANCELLED";
  token.slotId = null;
  token.position = null;

  res.json({ message: "Token cancelled", token });
});

// ---------------------------
// List All Tokens
// ---------------------------
router.get("/", (req, res) => {
  res.json(tokens);
});

module.exports = router;
