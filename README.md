# Birthday Grand Prix — Interactive F1 Scrapbook Greeting

An interactive five-page Formula 1 × vintage stationery birthday greetings experience.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Customizing Content & Photographs

- **Text, titles, captions, and personal messages:** edit `src/config/content.js`.
- **Photographs:** add or replace image files inside the numbered folders — they are detected automatically without modifying components:
  - `public/assets/1/` → Page 1 (The Special Delivery)
  - `public/assets/2/` → Page 2 (The Birthday Letter)
  - `public/assets/3/` → Page 3 (The Memory Race Track checkpoints)
  - `public/assets/4/` → Page 4 (The Pit Stop / Personal Message)
  - `public/assets/5/` → Page 5 (The Finish Line)
- **F1 Car sprite:** `public/assets/f1-car.png` (loaded from `/assets/f1-car.png`).
