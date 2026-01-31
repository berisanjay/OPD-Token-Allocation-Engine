OPD Token Allocation Engine

Backend Intern Assignment – Medoc Health

1. Overview

This project implements a backend OPD token allocation system for a hospital.
It models how patients are queued across fixed doctor time slots while handling real-world scenarios such as emergencies, delays, and limited capacity.

The focus is on backend logic, correctness, and explainability, not UI or database complexity.

2. Problem Statement

Doctors work in fixed time slots (e.g., 9–10, 10–11)

Each slot has a maximum patient capacity

Patients arrive from multiple sources:

Walk-in

Online booking

Follow-up

Paid priority

Emergency

Emergencies must never be rejected

Normal patients should be delayed fairly without chaos

The system must decide who is seen now, who waits, and how to safely rearrange tokens when emergencies occur.

3. Core Design Principles

Tokens are advisory, not guaranteed appointments
(Final calling is controlled by OPD staff.)

Priority is fixed at token creation and never changes.

Slots are time-ordered per doctor, forming a timeline.

Only emergencies can cause displacement.

Displaced tokens move forward only and do not re-bump others.

4. Priority Model
Patient Type	Priority
Emergency	5
Paid Priority	4
Follow-up	3
Online Booking	2
Walk-in	1

Higher priority patients are handled first.

5. Slot & Token Model
Slot
Doctor D1:
  09:00–10:00 (capacity: 3)
  10:00–11:00 (capacity: 3)
  11:00–12:00 (capacity: 3)


Slots are evaluated in chronological order.

Token
{
  tokenId,
  patientName,
  priority,
  slotId,
  position,
  status
}


priority → importance of patient

position → FIFO order within same priority

status → ACTIVE / DELAYED / CANCELLED

6. Allocation & Emergency Handling Logic
Normal Case

If a slot has capacity, the token is added directly.

Emergency Case

When an emergency arrives and the slot is full:

Emergency token is inserted into the slot.

Slot temporarily exceeds capacity.

The lowest-priority, last-position token is displaced.

Displaced token is forwarded to the next slot.

Displaced tokens do not cause further bumping.

If no future slot has space, the token is marked DELAYED.

This ensures local disruption with global stability.

7. API Endpoints
Create Token
POST /tokens

{
  "patientName": "Ramesh",
  "doctorId": "D1",
  "source": "WALK_IN"
}

View Slot Status
GET /slots/:doctorId

Cancel Token
POST /tokens/:tokenId/cancel

List All Tokens (Debug)
GET /tokens

8. Simulation

A simulation script demonstrates:

Walk-ins

Online bookings

Emergency arrivals

Controlled displacement across slots

Run:

node simulation/simulateDay.js

9. Project Structure
opd-token-allocation-engine/
├── services/
│   └── tokenAllocator.js   # Core logic
├── simulation/
│   └── simulateDay.js      # OPD day simulation
├── server.js               # Express API
├── package.json
└── README.md

10. Tech Stack & Assumptions

Tech Stack

Node.js

Express.js

JavaScript (ES6)

In-memory data store (assignment-focused)

Assumptions

One doctor’s slots are evaluated at a time.

Emergencies always override normal scheduling.

OPD timings are approximate.

Hospital staff control final patient calling.

11. Summary

This OPD Token Allocation Engine uses a priority-aware, time-ordered approach to model realistic hospital workflows.
It balances patient safety, fairness, and operational simplicity while handling real-world edge cases such as emergencies and delays.