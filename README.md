# SolPlate

**Eat well on the salary you have.**

SolPlate is a weekly meal planner that starts from your salary. It turns a balanced plate into a plan and a shopping list you can pay for, in English or Spanish and in Peruvian soles or US dollars.

**Live app:** https://vcerpasalas.github.io/sol-plate/

By **Valeria Cerpa Salas**. Made for the Youth Economy Lab Winter Cohort 2026/27, Track F, Idea to Investor.

| Start with your salary | See where the money goes | Plan the week |
|:---:|:---:|:---:|
| <img src="screenshots/start.png" width="250" alt="First screen with the salary, the food share and the weekly cost"> | <img src="screenshots/summary.png" width="250" alt="Summary with the cost of vegetables, protein and carbohydrates"> | <img src="screenshots/plan.png" width="250" alt="Weekly plan with a day selector and a meal plate"> |
| **Split your salary** | **Shop with a list** | **Use it in Spanish** |
| <img src="screenshots/salary.png" width="250" alt="Salary split between meals, housing, transport and savings"> | <img src="screenshots/shopping.png" width="250" alt="Shopping list with amounts, prices and check boxes"> | <img src="screenshots/spanish.png" width="250" alt="The summary screen in Spanish"> |

## The problem

In 2026 I visited my nutritionist and left knowing what belonged on my plate, but not how to make my salary cover it. Knowing what to eat is one step. Turning it into a week of meals with local prices, on a salary that also has to pay for rent and transport, is another. SolPlate was built to connect those two steps.

The gap is common. About 34% of people in Peru could not afford a healthy diet in 2022, according to a [CGIAR nutrition profile](https://cgspace.cgiar.org/server/api/core/bitstreams/a8347313-2d1e-4b3e-9d0c-946b91d6ff61/content).

## How to use it

1. Type your monthly salary and choose how much goes to main meals.
2. See right away if a balanced week fits. If it does not, SolPlate shows the gap and the share of your salary that would cover it.
3. Tap **Plan my week**. A six-step tour shows you around the first time, and you can skip it.
4. Swap what you do not like, take the shopping list with you and return to the summary to see how much of your salary goes to food.
5. The app remembers your answers in your browser. Tap **Start over** in the summary to clear them.

## What it does

- **Salary first.** Shows the food budget by month and by week, and lets you split the rest between housing, transport and savings.
- **Balanced plate.** Uses half vegetables, a quarter protein and a quarter carbohydrates, based on [guidance from the Ministry of Health of Peru](https://www.gob.pe/institucion/minsa/noticias/1265287-minsa-impulsa-y-promueve-una-alimentacion-saludable-para-prevenir-enfermedades). The shares can be changed.
- **Where the money goes.** Compares what each part of the plate costs with the space it takes, so you know where a swap helps most.
- **Weekly variety.** Aims for fish, beans or lentils and at least three vegetable colors a day, with limits on red meat and repeated proteins.
- **Swaps, allergies and dislikes.** Shows the new weekly cost before you choose. Foods you leave out never appear.
- **Realistic shopping list.** Rounds to amounts shops sell, such as ¼ kg, 6 eggs or 2 cans.
- **Price rise test.** Shows what happens to the week when one food becomes more expensive.
- **Two languages and two countries.** English or Spanish, with soles and kilos for Peru or dollars and pounds for the United States.

## How the cost is calculated

```
weekly budget = salary x food share / 4.33
grams needed  = quarter-plate grams x (plate share / 25) / (1 - waste)
weekly cost   = amounts to buy, rounded to what is sold, x price
```

The planner looks for the most varied week that fits the budget and keeps the list short. If no week fits, it shows the lowest-cost one and the amount missing. It never suggests smaller portions or skipped meals.

## Prices and how to update them

The starting prices for both countries are estimates chosen for the demo. They do not come from an official source or a specific market.

**You can already use your own prices.** Open **Prices** and change the price of any food. The plan and the shopping list are recalculated.

Planned improvements:

1. Add real prices from a market in Arequipa, with the date and place where they were collected
2. Show an "updated on" date next to each price
3. Read receipts, or use the prices published by Midagri (the Ministry of Agrarian Development and Irrigation of Peru) if they cover the user's city

## Privacy and limits

- There is no login or server. Data stays in your browser.
- Portions are starting estimates. The next step is to review them with a nutrition professional.
- Costs cover ingredients only. Oil, seasoning and cooking gas are not included.
- The app has not been tested in a pilot.
- SolPlate offers general guidance. It is not medical or financial advice and does not replace a nutrition professional.

## Next steps

- Review portions with a nutrition professional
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
| `src/lib/calc.js` | Budget, costs, weekly planner, shopping list and price test |
| `src/lib/meals.js` | Food swaps |
| `src/lib/data.js` | Food list, estimated prices by country and saved data |
| `src/lib/i18n.js` | English and Spanish texts, money and amounts |
| `src/components/MealPlate.jsx` | Illustrated plate |
| `src/components/Tour.jsx` | Guided tour |
| `tests/` | Planner tests |

## How it was built

I built SolPlate in **Fulminare**, including its structure, screens, design and first calculations. Final corrections were made afterward, including the budget fix, the meal variety rules and the plate drawings. The [original Fulminare version](https://fulmina.re/site/solplate-ayqd) is still online.
