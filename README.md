# Gaurav Ingawale

This is my portfolio for operations and data analytics. It brings together my work on inventory tracking, data quality, dashboards, and business reporting.

[Live portfolio](https://ingwalegaurav7-ops.github.io/portfolio-website/)

## Projects

- **Data Analytics Hub** profiles and cleans CSV and Excel files, builds editable KPI dashboards, and produces forecasts and downloadable reports. [Project repository](https://github.com/ingwalegaurav7-ops/data-analytics-hub)
- **Stockroom** tracks inventory, orders, and restock requests. It flags low stock and lets users export filtered records. [Project repository](https://github.com/ingwalegaurav7-ops/stockroom)

## Run locally

Clone the published branch with Git:

```sh
git clone --branch gh-pages --single-branch https://github.com/ingwalegaurav7-ops/portfolio-website.git
cd portfolio-website
```

You can also extract the [source ZIP](https://github.com/ingwalegaurav7-ops/portfolio-website/archive/refs/heads/gh-pages.zip). Open the folder containing `index.html` in VS Code. With Live Server installed, right-click `index.html` and select **Open with Live Server**.

The portfolio uses HTML, CSS, and JavaScript. It has no package dependencies or build step.

## Where to edit

- `index.html` contains the portfolio content and links.
- `styles.css` controls the layout and appearance.
- `portfolio.js` handles navigation, project filters, and the screenshot gallery.
- `assets/` contains the images and downloadable résumé.

## Hosting

**GitHub Pages** serves this branch from the repository root.

To use **Render**, connect this repository as a **Static Site** with these settings:

| Setting | Value |
| --- | --- |
| Branch | `gh-pages` |
| Build Command | `echo "No build needed"` |
| Publish Directory | `.` |
