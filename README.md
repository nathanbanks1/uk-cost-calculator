# UK Construction Cost Calculator

Open-source calculators for UK quantity surveyors, estimators and construction students. Plain HTML, CSS and JavaScript: no build step, backend or dependencies.

## Run it locally
Download or clone the repository, then open `index.html` in a browser. Or serve it with `python -m http.server` and visit http://localhost:8000.

## Structure
    index.html          page shell
    css/styles.css      styling, light and dark
    js/calculators.js   formulas, fields, explanations, examples
    js/app.js           page building and validation
    .nojekyll           serve files as they are on GitHub Pages

## Methodology
| Calculator | Formula |
|---|---|
| Concrete (m³) | L × W × (thickness mm ÷ 1000) × (1 + wastage ÷ 100) |
| Earthworks (m³) | L × W × D; loose = bank × (1 + bulking ÷ 100) |
| Materials (£) | quantity × unit rate, excluding VAT |
| Tenders (%) | (bid − lowest) ÷ lowest × 100 |
| Inflation (£) | cost × (1 + rate ÷ 100)^years, or cost × target index ÷ base index |

Calculations use unrounded values; only the display is rounded (money to 2 decimal places, quantities to 3). Rectangular shapes are assumed. Results are estimating aids, not a substitute for measurement to NRM or professional judgement.

## Publish with GitHub Pages
1. Create a **public** repository on GitHub, for example `uk-cost-calculator`.
2. In this folder run:

       git init
       git add .
       git commit -m "Initial release"
       git branch -M main
       git remote add origin https://github.com/YOUR-USERNAME/uk-cost-calculator.git
       git push -u origin main

3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
5. After a few minutes the site is at `https://YOUR-USERNAME.github.io/uk-cost-calculator/`.

Later pushes to `main` update the site.

## Contributing and licence
See [CONTRIBUTING.md](CONTRIBUTING.md). Released under the [MIT Licence](LICENSE).
