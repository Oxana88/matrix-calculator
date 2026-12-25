# Matrix Calculator

A standalone matrix calculator with a Russian interface and worked solutions. Open **index.html** in a modern browser. No server, build step or runtime dependencies are required.

## Working with matrices

Fill a rectangle starting in the top-left corner of A. Enter zero explicitly. Leave unused rows and columns blank. The calculator accepts matrices from 1 × 1 to 6 × 6 and decimal values up to 32 characters with a comma or a period. Scientific notation and fractions such as 1/3 are unsupported.

| Action | Required input |
| --- | --- |
| A + B | Same dimensions |
| A × B | Columns of A equal rows of B |
| A × k | A and a scalar, including zero |
| Transpose | Any A |
| Determinant | Square A |
| Minor and cofactor | Square A and one-based row and column indices |

For example, enter [1, 2] and [3, 4] as the two rows of A. Select **Определитель A** to obtain −2. Expand **Посмотреть решение** to inspect the calculation.

## Implementation

- HTML, CSS Grid and vanilla JavaScript. The three runtime files use relative paths and work under a GitHub Pages project URL.
- The input parser infers dimensions and rejects missing values inside a rectangle.
- Decimal strings are converted to scaled BigInt values. Products and determinants are rescaled according to the degree of the operation.
- Determinants use first-row cofactor expansion. The worked solution shows the first expansion and the values of its minors. The empty determinant is 1.
- Editing an input clears the previous result. All calculations run locally.

## Automated checks

Use Node.js 22 with npm. Run each command from the repository root.

```sh
npm ci
node --check script.js
npm test
npx playwright-core install --only-shell chromium
npm run test:e2e
```

The 29 Node.js tests cover exact decimal arithmetic, rectangular matrices, determinants up to order six, signs and invalid inputs. The two Playwright scenarios exercise all operations, explanations, error recovery and reset in Chromium at 1280 and 375 pixels. The narrow viewport simulates screen size only.

GitHub Actions runs these checks on pushes, pull requests and manual dispatch. See **Actions → Matrix CI**. The workflow has read-only repository access and does not deploy the site.

## Publishing

In GitHub Pages settings choose the main branch and the root directory. Keep index.html, script.js and style.css together. No generated dist directory is needed.

