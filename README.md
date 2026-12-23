# HMS Evolve: frontend

React, MUI and React Query, built with Vite. It needs `HMS-Backend` running.

1. `npm ci`
2. Copy `.env.example` to `.env`.
3. `npm run dev`

Every hospital has an address of its own, with its web page, sign-in and work: Star Hospital is at `http://star.localhost:5173`. Chrome, Edge and Firefox open such addresses by themselves. At `http://127.0.0.1:5173` all hospitals share one address instead.

`npm run lint` checks the code, and `npm test` the dates. `npm run build` makes the files for a real server, where the pages and the API share one address. To install it for a hospital, see `DEPLOY.md` in `HMS-Backend`.

Everyone chooses English or Nepali dates in the menu under their name. `src/utils/hospitalTime.js` writes them; the server only knows English ones. The Nepali calendar has no formula, it is a table in `src/utils/nepaliDate.js`, from April 1943 to April 2034. Before it ends, add the new years; days after it are shown in English.
