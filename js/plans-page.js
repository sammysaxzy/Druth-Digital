import { broadbandPlans } from "../src/data/plans.js";

const ui = window.DruthSite || {};
const COMPANY_EMAIL = "druthdigital@gmail.com";
const PHONE_PATTERN = /^[+]?[0-9()\-\s]{7,20}$/;

let selectedPlan = null;
let lastFocusedButton = null;

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(value);
}

function getTotalCost(plan) {
  return plan.monthly + plan.installation;
}

function buildPlanLabel(plan) {
  return `${plan.category} - ${plan.name} (${plan.speed}, ${formatCurrency(plan.monthly)}/month)`;
}

function normalizeCategoryLabel(category) {
  return String(category || "").toLowerCase() === "sme" ? "SME" : "Residential";
}

function getSpeedNumber(plan) {
  const match = String(plan.speed).match(/\d+/);
  return match ? match[0] : plan.speed;
}

function createPlanCard(plan, category, isTop = false) {
  const totalCost = getTotalCost(plan);

  return `
    <article class="plan-card${isTop ? " plan-card--top" : ""}">
      <span class="plan-category">${category}</span>
      <h3 class="plan-title">${plan.name}</h3>
      <div class="plan-speed"><b>${getSpeedNumber(plan)}</b><span>Mbps max speed</span></div>
      <div class="plan-price">
        <strong>${formatCurrency(plan.monthly)}</strong>
        <span>/ month</span>
      </div>
      <ul class="check-list">
        <li><i class="fa-solid fa-check"></i> ${plan.data}</li>
        <li><i class="fa-solid fa-check"></i> Ideal for ${plan.devices}</li>
        <li><i class="fa-solid fa-check"></i> ${formatCurrency(plan.installation)} one-time installation</li>
        <li><i class="fa-solid fa-check"></i> 24/7 WhatsApp support</li>
      </ul>
      <div class="plan-total">
        <span>First payment</span>
        <strong>${formatCurrency(totalCost)}</strong>
      </div>
      <button
        class="btn-primary plan-select"
        type="button"
        data-plan="${plan.name}"
        data-category="${category}"
        data-speed="${plan.speed}"
        data-monthly="${plan.monthly}"
        data-installation="${plan.installation}"
        data-data="${plan.data}"
        data-devices="${plan.devices}"
        data-total="${totalCost}"
      >
        Get Started
      </button>
    </article>
  `;
}

function renderSummaryCards() {
  const summaryContainer = document.getElementById("broadband-summary");
  if (!summaryContainer) {
    return;
  }

  const categories = Object.values(broadbandPlans);
  summaryContainer.innerHTML = categories.map((category) => {
    const lowestMonthly = Math.min(...category.plans.map((plan) => plan.monthly));
    const installationFee = category.plans[0]?.installation || 0;
    const highestSpeed = category.plans.reduce((max, plan) => {
      const speedValue = Number.parseInt(plan.speed, 10);
      return speedValue > max ? speedValue : max;
    }, 0);
    return `
      <div class="info-panel">
        <strong>${category.label}</strong>
        <p>Starts from ${formatCurrency(lowestMonthly)} monthly with speeds up to ${highestSpeed} Mbps.</p>
        <p>Standard installation is ${formatCurrency(installationFee)}.</p>
      </div>
    `;
  }).join("");
}

function renderPlanPanels() {
  const panelsContainer = document.getElementById("broadband-plan-panels");
  if (!panelsContainer) {
    return;
  }

  panelsContainer.innerHTML = Object.entries(broadbandPlans)
    .map(([key, category]) => `
      <div class="plan-panel${key === "residential" ? " is-active" : ""}" id="${key}" role="tabpanel" aria-labelledby="tab-btn-${key}">
        <div class="plans-grid">
          ${category.plans.map((plan, index) => createPlanCard(plan, category.label, index === category.plans.length - 1)).join("")}
        </div>
      </div>
    `)
    .join("");
}

function renderCompareTable() {
  const body = document.querySelector("#plan-compare tbody");
  if (!body) {
    return;
  }

  body.innerHTML = Object.values(broadbandPlans)
    .map((category) => `
      <tr class="group-row"><td colspan="5">${category.label}</td></tr>
      ${category.plans.map((plan) => `
        <tr>
          <td>${plan.name}</td>
          <td>${plan.speed}</td>
          <td>${plan.devices}</td>
          <td>${formatCurrency(plan.monthly)}</td>
          <td>${formatCurrency(plan.installation)}</td>
        </tr>
      `).join("")}
    `)
    .join("");
}

function triggerRevealRefresh() {
  document.querySelectorAll(".plan-card[data-reveal]").forEach((card) => {
    card.classList.add("is-visible");
  });
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return PHONE_PATTERN.test(phone);
}

function getModalElements() {
  return {
    modal: document.getElementById("plan-request-modal"),
    form: document.getElementById("plan-request-form"),
    summary: document.getElementById("plan-request-summary"),
    planField: document.getElementById("plan-selected-name"),
    successBanner: document.getElementById("plan-request-success")
  };
}

function updateModalSummary(plan) {
  const { summary, planField } = getModalElements();
  if (!summary || !planField) {
    return;
  }

  planField.value = buildPlanLabel(plan);
  summary.innerHTML = `
    <strong>${plan.name}</strong>
    <p>${plan.category} plan with ${plan.speed}, ${plan.data} data, and support for ${plan.devices}.</p>
    <p>Monthly subscription: ${formatCurrency(plan.monthly)} | Standard installation: ${formatCurrency(plan.installation)} | First payment: ${formatCurrency(plan.total)}</p>
  `;
}

function openModal(plan, triggerButton) {
  const { modal, form, successBanner } = getModalElements();
  if (!modal || !form) {
    return;
  }

  selectedPlan = plan;
  lastFocusedButton = triggerButton || document.activeElement;
  updateModalSummary(plan);

  if (successBanner) {
    successBanner.hidden = true;
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  window.setTimeout(() => {
    form.querySelector("#plan-full-name")?.focus();
  }, 60);
}

function closeModal() {
  const { modal, form, successBanner } = getModalElements();
  if (!modal) {
    return;
  }

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  if (form) {
    form.reset();
  }

  if (successBanner) {
    successBanner.hidden = true;
  }

  if (lastFocusedButton instanceof HTMLElement) {
    lastFocusedButton.focus();
  }
}

function buildFallbackMailto(payload) {
  const lines = [
    "New internet plan request",
    "",
    `Full Name: ${payload.name}`,
    `Phone Number: ${payload.phone}`,
    `Email: ${payload.email}`,
    `Installation Address: ${payload.address}`,
    `Selected Plan: ${payload.plan}`,
    `Additional Notes: ${payload.notes || "None"}`
  ];

  return `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent("New Internet Plan Request")}&body=${encodeURIComponent(lines.join("\n"))}`;
}

async function submitPlanRequest(form, payload) {
  const response = await fetch(form.action, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(payload)
  });

  let result = {};
  try {
    result = await response.json();
  } catch (error) {
    result = {};
  }

  if (!response.ok) {
    throw new Error(result.message || "Unable to send your request right now.");
  }

  return result;
}

function attachSelectionHandlers() {
  document.querySelectorAll(".plan-select").forEach((button) => {
    button.addEventListener("click", () => {
      openModal({
        name: button.dataset.plan || "",
        category: normalizeCategoryLabel(button.dataset.category || ""),
        speed: button.dataset.speed || "",
        monthly: Number(button.dataset.monthly || 0),
        installation: Number(button.dataset.installation || 0),
        data: button.dataset.data || "Unlimited",
        devices: button.dataset.devices || "",
        total: Number(button.dataset.total || 0)
      }, button);
    });
  });
}

function attachModalHandlers() {
  const { modal, form, successBanner } = getModalElements();
  if (!modal || !form) {
    return;
  }

  modal.querySelectorAll("[data-modal-close]").forEach((element) => {
    element.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!selectedPlan) {
      ui.showToast?.("Plan required", "Please select an internet plan first.", "error");
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const payload = {
      fullName: form.querySelector("#plan-full-name")?.value.trim() || "",
      phoneNumber: form.querySelector("#plan-phone-number")?.value.trim() || "",
      emailAddress: form.querySelector("#plan-email-address")?.value.trim() || "",
      homeAddress: form.querySelector("#plan-installation-address")?.value.trim() || "",
      selectedPlan: {
        planName: selectedPlan.name,
        category: selectedPlan.category
      },
      additionalMessage: form.querySelector("#plan-additional-notes")?.value.trim() || "",
      company: form.querySelector("#plan-company")?.value.trim() || ""
    };

    if (!payload.fullName || !payload.phoneNumber || !payload.emailAddress || !payload.homeAddress || !payload.selectedPlan.planName) {
      ui.showToast?.("Missing details", "Please complete all required fields before submitting.", "error");
      return;
    }

    if (!validateEmail(payload.emailAddress)) {
      ui.showToast?.("Invalid email", "Please enter a valid email address.", "error");
      return;
    }

    if (!validatePhone(payload.phoneNumber)) {
      ui.showToast?.("Invalid phone", "Please enter a valid phone number.", "error");
      return;
    }

    ui.setButtonLoading?.(submitButton, true, "Submitting...");

    try {
      const result = await submitPlanRequest(form, payload);
      ui.showToast?.("Request sent", result.message || "Your request has been received. We will contact you shortly.", "success");
      closeModal();
    } catch (error) {
      ui.showToast?.("Submission failed", error.message || "Your email app will open so you can still send the request to Druth directly.", "error");
      window.setTimeout(() => {
        window.location.href = buildFallbackMailto({
          name: payload.fullName,
          phone: payload.phoneNumber,
          email: payload.emailAddress,
          address: payload.homeAddress,
          plan: `${payload.selectedPlan.category} - ${payload.selectedPlan.planName}`,
          notes: payload.additionalMessage
        });
      }, 500);
    } finally {
      ui.setButtonLoading?.(submitButton, false);
    }
  });
}

renderSummaryCards();
renderPlanPanels();
renderCompareTable();

// Panels are rendered after script.js has run, so honour #sme / #residential here.
const initialTab = window.location.hash.replace("#", "");
if (initialTab && broadbandPlans[initialTab]) {
  ui.activatePlanTab?.(initialTab, false);
  document.getElementById("plans")?.scrollIntoView({ block: "start" });
}
attachSelectionHandlers();
attachModalHandlers();
triggerRevealRefresh();
