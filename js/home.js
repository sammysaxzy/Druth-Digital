import { broadbandPlans } from "../src/data/plans.js";

// Fills every [data-price-from="residential|sme"] with the cheapest monthly
// price from src/data/plans.js, so prices are only ever edited in one place.
const formatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
});

document.querySelectorAll("[data-price-from]").forEach((node) => {
  const category = broadbandPlans[node.dataset.priceFrom];
  if (!category?.plans?.length) {
    return;
  }

  const lowest = Math.min(...category.plans.map((plan) => plan.monthly));
  node.textContent = formatter.format(lowest);
});
