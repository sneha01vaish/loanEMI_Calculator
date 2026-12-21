import assert from "node:assert/strict";
import { calculateEmi, parseTenureMonths, validateInputs } from "./emi.js";

const ok = { amount: "1000000", rate: "10", tenure: "5", unit: "years" };

// Known value: Rs 10 lakh at 10% for 60 months -> EMI about Rs 21,247.04
const a = calculateEmi(1000000, 10, 60);
assert.equal(a.emi.toFixed(2), "21247.04");
assert.equal(a.totalInterest.toFixed(0), "274823");

// 0% interest: no division by zero, no interest
const b = calculateEmi(120000, 0, 12);
assert.equal(b.emi, 10000);
assert.equal(b.totalInterest, 0);

// Tenure unit conversion
assert.equal(parseTenureMonths("2", "years"), 24);
assert.equal(parseTenureMonths("18", "months"), 18);

// Validation
assert.deepEqual(validateInputs(ok), {});
assert.ok(validateInputs({ ...ok, amount: "" }).amount);
assert.ok(validateInputs({ ...ok, amount: "abc" }).amount);
assert.ok(validateInputs({ ...ok, amount: "500" }).amount);
assert.ok(validateInputs({ ...ok, rate: "-1" }).rate);
assert.ok(validateInputs({ ...ok, rate: "75" }).rate);
assert.ok(validateInputs({ ...ok, tenure: "31" }).tenure);
assert.ok(validateInputs({ ...ok, tenure: "0" }).tenure);
assert.ok(validateInputs({ ...ok, tenure: "7.5", unit: "months" }).tenure);
assert.deepEqual(validateInputs({ ...ok, rate: "0" }), {});
assert.deepEqual(validateInputs({ ...ok, tenure: "0.5" }), {}); // 6 months

console.log("All EMI tests passed");
