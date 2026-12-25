# Matrix Calculator

[**Open the live demo**](https://oxana88.github.io/matrix-calculator/) · [View CI runs](https://github.com/Oxana88/matrix-calculator/actions/workflows/ci.yml)

[![Matrix CI](https://github.com/Oxana88/matrix-calculator/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Oxana88/matrix-calculator/actions/workflows/ci.yml)

A browser-based calculator for matrices up to **6 × 6**. Enter a matrix, choose an operation and expand **Посмотреть решение** (_Show solution_) to see how the result was calculated. The interface is in Russian.

The app uses vanilla JavaScript, HTML and CSS Grid. All calculations run locally with exact decimal arithmetic and no runtime dependencies.

## Try a matrix product

Enter the values shown below starting in the upper-left corner of each grid. Leave unused cells blank and enter zeros explicitly. Select **A × B**.

![Multiplying a 2 × 3 matrix by a 3 × 2 matrix gives rows 58, 64 and 139, 154](docs/media/matrix-product.png)

The top-left entry is the dot product of the first row of A and the first column of B.

    	C[1,1] = 1 × 7 + 2 × 9 + 3 × 11 = 58

## Inspect a determinant

Select **Очистить всё** (_Clear all_), enter the following matrix in A, then choose **Определитель A** (_Determinant of A_) and expand the solution.

    			[ 1  2  3 ]
    	A = [ 0  4  5 ]
    			[ 1  0  6 ]

The three first-row minors are 24, −5 and −4. Alternating the signs gives **1 × 24 − 2 × (−5) + 3 × (−4) = 22**.

![Worked expansion showing each submatrix and the signed terms 24, 10 and −12](docs/media/worked-determinant.png)

## Operations and input rules

| Operation             | Input                               | Output                                        |
| --------------------- | ----------------------------------- | --------------------------------------------- |
| Addition              | A and B of equal dimensions         | Element-wise sum                              |
| Matrix multiplication | A of size m × n and B of size n × p | Matrix of size m × p                          |
| Scalar multiplication | A and a number k                    | Each entry multiplied by k                    |
| Transpose             | Any matrix A                        | Rows and columns exchanged                    |
| Determinant           | Square A                            | Scalar                                        |
| Minor                 | Square A and one-based indices i, j | Determinant after removing row i and column j |
| Cofactor              | Same inputs as a minor              | Minor multiplied by (−1)^(i+j)                |

The calculator infers dimensions from the last occupied row and column. It flags gaps and clears stale results when an input changes. Each entry accepts up to 32 characters, including a sign and a decimal point or comma. Fractions such as `1/3` and scientific notation are unsupported.

## Implementation and trade-offs

- **Exact decimals.** The parser scales decimal strings to integers with a shared power-of-ten denominator. Arithmetic uses `BigInt`. For example, the sum of 0.1 and 0.2 is exactly 0.3. A product uses the square of the scale, and an order-n determinant uses its nth power.
- **Determinants.** Recursive cofactor expansion follows the first row. The UI shows the first expansion and each minor’s value. The algorithm takes O(n!) arithmetic operations, which makes it suitable for small matrices.
- **Testable logic.** The `calculate` function in [script.js](script.js) returns the result and explanation independently of the DOM. Node.js tests exercise the same function used by the browser.

## Run locally

Clone the repository and open `index.html` in a modern browser. On macOS, run the following commands.

```bash
git clone https://github.com/Oxana88/matrix-calculator.git
cd matrix-calculator
open index.html
```

GitHub Pages can serve the root of `main` directly. Keep `index.html`, `style.css` and `script.js` together.

## Automated tests and CI

Use Node.js 22 and npm for development. Run the following commands from the repository root.

```bash
npm ci
node --check script.js
npm test
npx playwright-core install --only-shell chromium
npm run test:e2e
```

| Suite                                      | Tests | Coverage                                                                                                             |
| ------------------------------------------ | ----: | -------------------------------------------------------------------------------------------------------------------- |
| [Node.js tests](tests/math.test.cjs)       |    29 | All seven operations, exact decimals, large integers, determinants up to order six and invalid inputs                |
| [Playwright tests](tests/browser.test.cjs) |     2 | Chromium at 1280 px and 375 px, including input, calculation, explanation, validation, reset and horizontal overflow |

The [Matrix CI workflow](.github/workflows/ci.yml) runs both suites and a syntax check on Ubuntu for pushes, pull requests and manual runs. The narrow viewport checks responsive layout in Chromium. Physical mobile devices and other browser engines are outside this suite.
