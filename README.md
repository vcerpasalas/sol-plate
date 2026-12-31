# SolPlate

**Eat well on the salary you have.**

SolPlate is a weekly meal planner that fits a food budget. It turns a balanced plate into a plan and a shopping list priced in Peruvian soles.

### [Open the live app](https://vcerpasalas.github.io/sol-plate/)

https://vcerpasalas.github.io/sol-plate/

By **Valeria Cerpa Salas**, Arequipa, Peru. Made for the Youth Economy Lab Winter Cohort 2026/27, Track F, Idea to Investor.

| Start with a budget | See today's plate | Plan the week |
|:---:|:---:|:---:|
| <img src="screenshots/start.png" width="250" alt="First screen with the weekly cost and a budget slider"> | <img src="screenshots/home.png" width="250" alt="Home screen with an illustrated plate and its shares"> | <img src="screenshots/plan.png" width="250" alt="Weekly plan with a day selector and a meal plate"> |
| **Swap a food** | **Shop with a list** | **Test a price rise** |
| <img src="screenshots/swap.png" width="250" alt="Swap options with the new weekly cost of each one"> | <img src="screenshots/shopping.png" width="250" alt="Shopping list with amounts, prices and check boxes"> | <img src="screenshots/prices.png" width="250" alt="Price rise test for chicken with a suggested swap"> |

## The problem

I left a visit to my nutritionist knowing what belonged on my plate, but not how to make my salary cover it. The gap is common. About 34% of people in Peru could not afford a healthy diet in 2022, according to a CGIAR nutrition profile.

## What it does

- **Budget check.** Compares the cost of a balanced week with the money available. If the budget is too low, it shows the gap and never suggests smaller portions or skipped meals.
- **Balanced plate.** Uses half vegetables, a quarter protein and a quarter carbohydrates, based on guidance from the Ministry of Health of Peru. The shares can be changed.
- **Weekly variety.** Aims for fish, beans or lentils and at least three vegetable colors a day, with limits on red meat and repeated proteins.
- **Swaps.** Shows the new weekly cost of each option before you choose.
- **Allergies and dislikes.** Excluded foods never appear in the plan or the swaps.
- **Shopping list.** Lists amounts and costs, with items you can check off.
- **Price rise test.** Shows what happens to the week when one food becomes more expensive.

## How the cost is calculated

```
grams to buy  = quarter-plate grams x (plate share / 25) / (1 - waste)
cost per meal = grams to buy x price per kg / 1000
```

The planner looks for the most varied week that fits the budget. If no week fits, it shows the lowest-cost one and the amount missing.

## Prices and how to update them

The starting prices are estimates chosen for the demo. They do not come from an official source or a specific market.

**You can already use your own prices.** Tap **Add my prices** on the first screen or open **Prices**, then change the price per kilo of any food. The plan and the shopping list are recalculated.

Planned improvements:

1. Add real prices from a market in Arequipa, with the date and place where they were collected
2. Show an "updated on" date next to each price
3. Read receipts, or use the prices published by Midagri (the Ministry of Agrarian Development and Irrigation of Peru) if they cover the user's city

## Privacy and limits

- There is no login or server. Data stays in your browser.
- The starting prices are estimates, not current market prices.
- Costs cover ingredients only. Oil, seasoning and cooking gas are not included.
- The app has not been tested in a pilot.
- SolPlate offers general guidance. It is not medical or financial advice and does not replace a nutrition professional.

## Next steps

- Bring in real and dated local prices, as described above
- Turn a nutritionist's notes into plan preferences
- Run a pilot in Arequipa with nutritionists and users

## Tech

React, Vite and plain CSS. The plate drawings are SVG made for this project. The site is served by GitHub Pages from `docs/`.

```bash
npm install
npm run dev      # start locally
npm test         # run the planner tests
npm run build    # write the site to docs/
```

| Path | Contents |
|---|---|
| `src/lib/calc.js` | Budget, costs, weekly planner and price test |
| `src/lib/meals.js` | Food swaps and meal titles |
| `src/lib/data.js` | Food list, sample prices and saved data |
| `src/components/MealPlate.jsx` | Illustrated plate |
| `tests/` | Planner tests |

## How it was built

I built the structure, screens, design and first calculations in **Fulminare**. The final corrections were made with **Claude**, including the budget fix, the meal variety rules and the plate drawings. The [original Fulminare version](https://fulmina.re/site/solplate-ayqd) is still online.
