# Amer Karim — Limits and Asymptotes

The limits chapter as a working page: the limit of a rational function at a point, told apart as a plain
value, a hole left by a cancelled factor, or a pole; the limit at infinity worked out from the degrees of the
two polynomials; and the vertical asymptotes, separated from the holes that look like them.

Live page: <https://amerkarim2.github.io/Amer-Karim-Limits-and-Asymptotes/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The limit at a point**, with the numerator and denominator shown at that point so the student sees why the
  case is what it is: a plain value when the denominator is not zero, a pole when only the denominator
  vanishes, and a hole when both do, where the shared factor is cancelled once and the limit comes out of the
  derivatives.
- **The limit at infinity** from the two degrees: zero when the numerator is lower, the ratio of the leading
  coefficients when they match, an oblique line when the numerator is one degree higher, and no asymptote when
  it is more than that.
- **The vertical asymptotes**: the roots of the denominator, each classified as an asymptote or a hole with the
  value the hole would have.
- Refusals: a denominator that is zero everywhere, a point that is not a number, a denominator above the second
  degree where the roots are no longer a quadratic, a slash typed into one of the polynomial boxes, and an
  empty polynomial.

## Worked cases

- (x² − 1)/(x − 1) at x = 1 is a hole with the value 2.
- 1/(x² − 1) has vertical asymptotes at x = −1 and x = 1.
- (2x² + 3)/(x² − 1) has a horizontal asymptote at y = 2, and (x² + 1)/(x + 1) has an oblique one of slope 1.

## What it does not do

Rational functions only, with whole-number powers. No trigonometric, exponential or logarithmic limits, no
L'Hôpital beyond the single cancellation the hole case needs, and no oblique intercept (the slope is printed, the
whole line is not).

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks plain values, two
holes with their values, two poles, all four cases at infinity with the oblique slope, the asymptotes of
1/(x² − 1) and the hole of (x² − 1)/(x − 1) at the same root, a denominator with no real roots, the degrees,
every refusal, and that the file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, notation isolated left to right.
- `test/limits.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.