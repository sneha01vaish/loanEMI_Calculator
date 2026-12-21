import { useMemo, useState } from "react";
import {
  calculateEmi,
  formatINR,
  parseTenureMonths,
  validateInputs,
} from "./emi.js";
import "./EmiCalculator.css";

const DEFAULTS = { amount: "1000000", rate: "10", tenure: "5", unit: "years" };

export default function EmiCalculator({ defaults = {} }) {
  const [values, setValues] = useState({ ...DEFAULTS, ...defaults });
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validateInputs(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!isValid) return null;
    return calculateEmi(
      Number(values.amount),
      Number(values.rate),
      Math.round(parseTenureMonths(values.tenure, values.unit))
    );
  }, [values, isValid]);

  const onChange = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setTouched((t) => ({ ...t, [field]: true }));
  };
  const onBlur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const showError = (field) => touched[field] && errors[field];

  const field = (name, label, props = {}) => (
    <div className={`field ${showError(name) ? "has-error" : ""}`}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={values[name]}
        onChange={onChange(name)}
        onBlur={onBlur(name)}
        aria-invalid={Boolean(showError(name))}
        aria-describedby={showError(name) ? `${name}-error` : undefined}
        {...props}
      />
      {showError(name) && (
        <p id={`${name}-error`} className="error" role="alert">
          {errors[name]}
        </p>
      )}
    </div>
  );

  const principalPct = result
    ? Math.round((Number(values.amount) / result.totalPayment) * 100)
    : 0;

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h2 id="emi-title">Loan EMI Calculator</h2>

      <form onSubmit={(e) => e.preventDefault()} noValidate>
        {field("amount", "Loan amount (₹)")}
        {field("rate", "Interest rate (% per year)")}

        <div className="tenure-row">
          {field("tenure", "Tenure")}
          <div className="field">
            <label htmlFor="unit">Unit</label>
            <select id="unit" value={values.unit} onChange={onChange("unit")}>
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </div>
      </form>

      <div className="results" aria-live="polite">
        {result ? (
          <>
            <div className="result-main">
              <span>Monthly EMI</span>
              <strong>{formatINR(result.emi)}</strong>
            </div>
            <dl className="result-grid">
              <div>
                <dt>Total interest</dt>
                <dd>{formatINR(result.totalInterest)}</dd>
              </div>
              <div>
                <dt>Total payment</dt>
                <dd>{formatINR(result.totalPayment)}</dd>
              </div>
            </dl>
            <div
              className="bar"
              role="img"
              aria-label={`Principal ${principalPct}%, interest ${100 - principalPct}%`}
            >
              <span className="bar-principal" style={{ width: `${principalPct}%` }} />
            </div>
            <p className="legend">
              <span className="dot principal" /> Principal {principalPct}%
              <span className="dot interest" /> Interest {100 - principalPct}%
            </p>
          </>
        ) : (
          <p className="placeholder">Fix the highlighted fields to see your EMI.</p>
        )}
      </div>
    </section>
  );
}
