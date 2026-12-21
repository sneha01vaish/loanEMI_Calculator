# loanEMI_Calculator
A React loan EMI calculator that shows the monthly EMI, total interest and total payment, with live input validation.

# Loan EMI Calculator

A small React component that calculates a loan's monthly EMI and total interest.


```bash
npm install
npm run dev     # open the URL Vite prints
npm test        # unit tests for the EMI maths and validation
npm run build   # production build
```

## What it does

- Inputs: loan amount, annual interest rate, tenure (years or months).
- Outputs: monthly EMI, total interest, total payment, and a principal vs interest bar.
- Results update live. Invalid input hides the results and shows an inline error under the field.

## The formula

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

`P` = principal, `r` = monthly rate (annual % ÷ 12 ÷ 100) and `n` = number of months.
Total payment is `EMI × n` and total interest is `total payment − P`.
At 0% interest the formula divides by zero, so the EMI is just `P / n`.

## Validation rules

| Field  | Rule |
| ------ | ---- |
| Amount | Required, numeric, ₹10,000 to ₹10 crore |
| Rate   | Required, numeric, 0% to 40% per year |
| Tenure | Required, numeric, 1 month to 30 years, must be a whole number of months |

Errors appear after a field is touched, so the form does not open covered in red.

## Structure

- `src/emi.js`: pure logic (formula, validation, formatting). No React, easy to test.
- `src/EmiCalculator.jsx`: the component. Takes an optional `defaults` prop.
- `src/EmiCalculator.css`: styles.
- `src/emi.test.js`: tests, run with plain Node (no test framework needed).

## Decisions and assumptions

- Text inputs with `inputMode="decimal"` instead of `type="number"`, so I control the error messages and avoid browser quirks (scroll-wheel changes, silent empty values).
- Amounts are shown in Indian format (₹ and lakh/crore grouping) using `Intl.NumberFormat`.
