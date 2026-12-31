# SolPlate

**Eat well on the salary you have.** SolPlate turns a balanced plate into a weekly plan and a shopping list that fit a food budget in Peruvian soles.

**Live app:** https://vcerpasalas.github.io/sol-plate/

Original Fulminare version: https://fulmina.re/site/solplate-ayqd

## What it does

- Compares the cost of a balanced week with your weekly food budget
- Plans meals with half vegetables, a quarter protein and a quarter carbohydrates, based on guidance from Peru's Ministry of Health
- Aims for variety, with fish, beans or lentils and several vegetable colors
- Lets you tap a food to swap it and see the new weekly cost
- Builds a shopping list you can check off
- Shows what happens when the price of one food rises
- Shows the gap when a budget is too low, without suggesting smaller portions or skipped meals

Prices are sample values that you can replace. All data stays in your browser.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

`npm run build` writes the site to `docs/`.

## Publish with GitHub Pages

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then select `main` and `/docs`.

## How it was built

Valeria Cerpa created SolPlate for Track F of the YEL Winter Cohort 2026/27. The structure, screens, design and first calculations were built in Fulminare. The final corrections were made with Claude, including the budget fix, the meal variety rules and the plate drawings.

SolPlate offers general guidance. It is not medical or financial advice and does not replace a nutrition professional.
