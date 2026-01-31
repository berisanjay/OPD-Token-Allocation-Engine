const express = require("express");
const bodyParser = require("body-parser");

const tokenRoutes = require("./routes/tokens");
const slots = require("./data/slots.json");
const tokens = require("./data/tokens.json");

const app = express();
app.use(bodyParser.json());

// Register routes
app.use("/tokens", tokenRoutes);

// ---------------------------
// View Slot Status
// ---------------------------
app.get("/slots/:doctorId", (req, res) => {
  const doctorSlots = slots.filter(
    s => s.doctorId === req.params.doctorId
  );

  const result = doctorSlots.map(slot => {
    const slotTokens = tokens
      .filter(t => t.slotId === slot.slotId && t.status === "ACTIVE")
      .sort((a, b) => {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return a.position - b.position;
      });

    return {
      slotId: slot.slotId,
      time: `${slot.start}-${slot.end}`,
      capacity: slot.capacity,
      tokens: slotTokens
    };
  });

  res.json(result);
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`OPD Token API running at http://localhost:${PORT}`);
});
