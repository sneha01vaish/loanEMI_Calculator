// Pure logic only (no React), so it is easy to test and reuse.

export const LIMITS = {
  amount: { min: 10000, max: 100000000 }, // Rs 10,000 to Rs 10 crore
  rate: { min: 0, max: 40 }, // % per year
  months: { min: 1, max: 360 }, // up to 30 years
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export const formatINR = (n) => inr.format(n);

export function parseTenureMonths(tenure, unit) {
  const n = Number(tenure);
  return unit === "years" ? n * 12 : n;
}

/**
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   P = principal, r = monthly rate (annual % / 12 / 100), n = months
 * With 0% interest the formula divides by zero, so EMI is simply P / n.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 12 / 100;
  let emi;
  if (r === 0) {
    emi = principal / months;
  } else {
    const growth = Math.pow(1 + r, months);
    emi = (principal * r * growth) / (growth - 1);
  }
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

// Returns an object of { field: "message" }. Empty object means valid.
export function validateInputs({ amount, rate, tenure, unit }) {
  const errors = {};

  const toNumber = (raw) => {
    if (String(raw).trim() === "") return { error: "This field is required" };
    const n = Number(raw);
    if (!Number.isFinite(n)) return { error: "Enter a valid number" };
    return { n };
  };

  const a = toNumber(amount);
  if (a.error) errors.amount = a.error;
  else if (a.n < LIMITS.amount.min || a.n > LIMITS.amount.max)
    errors.amount = `Amount must be between ${formatINR(LIMITS.amount.min)} and ${formatINR(LIMITS.amount.max)}`;

  const r = toNumber(rate);
  if (r.error) errors.rate = r.error;
  else if (r.n < LIMITS.rate.min || r.n > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%`;

  const t = toNumber(tenure);
  if (t.error) errors.tenure = t.error;
  else {
    const months = parseTenureMonths(t.n, unit);
    if (months < LIMITS.months.min || months > LIMITS.months.max)
      errors.tenure = "Tenure must be between 1 month and 30 years";
    else if (Math.abs(months - Math.round(months)) > 1e-9)
      errors.tenure = "Tenure must work out to a whole number of months";
  }

  return errors;
}
