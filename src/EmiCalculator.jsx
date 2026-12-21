import { useMemo, useState } from "react";
import {
  calculateEmi,
  formatINRWhole,
  parseTenureMonths,
  validateInputs,
} from "./emi.js";
import "./EmiCalculator.css";

const DEFAULTS = { amount: "", rate: "", tenure: "", unit: "years" };

const RADIUS = 78;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function Ring({ principalShare, emiText }) {
  const hasData = principalShare !== null;
  const p = hasData ? principalShare * CIRCUMFERENCE : 0;
  const i = hasData ? CIRCUMFERENCE - p : 0;

  return (
    <div className="ring">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <linearGradient id="gPrincipal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2ee6a0" />
            <stop offset="100%" stopColor="#1fa37a" />
          </linearGradient>
          <linearGradient id="gInterest" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38b6d8" />
            <stop offset="100%" stopColor="#4b7be5" />
          </linearGradient>
        </defs>
        <g transform="rotate(-90 100 100)" fill="none" strokeWidth="18">
          <circle cx="100" cy="100" r={RADIUS} stroke="#e6efe9" />
          {hasData && (
            <>
              <circle
                cx="100"
                cy="100"
                r={RADIUS}
                stroke="url(#gPrincipal)"
                strokeDasharray={`${p} ${CIRCUMFERENCE - p}`}
              />
              <circle
                cx="100"
                cy="100"
                r={RADIUS}
                stroke="url(#gInterest)"
                strokeDasharray={`${i} ${CIRCUMFERENCE - i}`}
                strokeDashoffset={-p}
              />
            </>
          )}
        </g>
      </svg>
      <div className="ring-center">
        <span className="ring-label">Monthly EMI</span>
        {emiText ? (
          <strong>
            {emiText}
            <small>/ month</small>
          </strong>
        ) : (
          <strong className="ring-empty">₹ --</strong>
        )}
      </div>
    </div>
  );
}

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
  const setUnit = (unit) => setValues((v) => ({ ...v, unit }));

  const showError = (field) => touched[field] && errors[field];

  const field = (name, label, { prefix, suffix, ...props } = {}) => (
    <div className={`field ${showError(name) ? "has-error" : ""}`}>
      <label htmlFor={name}>{label}</label>
      <div className="input-wrap">
        {prefix && <span className="adorn">{prefix}</span>}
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
        {suffix && <span className="adorn">{suffix}</span>}
      </div>
      {showError(name) && (
        <p id={`${name}-error`} className="error" role="alert">
          {errors[name]}
        </p>
      )}
    </div>
  );

  const principal = Number(values.amount);
  const principalShare = result ? principal / result.totalPayment : null;

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h2 id="emi-title">EMI Calculator</h2>

      <div className="summary" aria-live="polite">
        <Ring
          principalShare={principalShare}
          emiText={result ? formatINRWhole(result.emi) : null}
        />

        {result ? (
          <dl className="rows">
            <div className="row total">
              <dt>Total payable amount</dt>
              <dd>{formatINRWhole(result.totalPayment)}</dd>
            </div>
            <div className="row">
              <dt>
                <span className="dot principal" /> Principal amount
              </dt>
              <dd>{formatINRWhole(principal)}</dd>
            </div>
            <div className="row">
              <dt>
                <span className="dot interest" /> Total interest payable
              </dt>
              <dd>{formatINRWhole(result.totalInterest)}</dd>
            </div>
          </dl>
        ) : (
          <p className="placeholder">
            Enter loan amount, interest rate and tenure to see your EMI.
          </p>
        )}
      </div>

      <form
        className="inputs"
        onSubmit={(e) => e.preventDefault()}
        noValidate
        autoComplete="off"
      >
        {field("amount", "Loan amount", { prefix: "₹", placeholder: "e.g. 1000000" })}
        {field("rate", "Interest rate (per year)", { suffix: "%", placeholder: "e.g. 10" })}

        <div className="field">
          <span className="label" id="tenure-label">Loan tenure</span>
          <div className="tenure-row">
            <div className={`input-wrap ${showError("tenure") ? "has-error" : ""}`}>
              <input
                id="tenure"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="e.g. 5"
                value={values.tenure}
                onChange={onChange("tenure")}
                onBlur={onBlur("tenure")}
                aria-labelledby="tenure-label"
                aria-invalid={Boolean(showError("tenure"))}
                aria-describedby={showError("tenure") ? "tenure-error" : undefined}
              />
            </div>
            <div className="segmented" role="group" aria-label="Tenure unit">
              {["years", "months"].map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={values.unit === u}
                  className={values.unit === u ? "on" : ""}
                  onClick={() => setUnit(u)}
                >
                  {u === "years" ? "Years" : "Months"}
                </button>
              ))}
            </div>
          </div>
          {showError("tenure") && (
            <p id="tenure-error" className="error" role="alert">
              {errors.tenure}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
