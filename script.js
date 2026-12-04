"use strict";

const productCatalog = [
  { id: "signature-loaf", name: "Signature Loaf" },
  { id: "daily-breads", name: "Daily breads" },
  { id: "morning-pastries", name: "Morning pastries" },
  { id: "celebration-cakes", name: "Celebration cakes" }
];

const storageKeys = {
  favorites: "northStarBakeryFavorites"
};

const favoriteIds = loadFavorites();

function loadFavorites() {
  try {
    const storedValue = JSON.parse(localStorage.getItem(storageKeys.favorites) || "[]");
    if (!Array.isArray(storedValue)) return [];
    return storedValue.filter((id) => productCatalog.some((product) => product.id === id));
  } catch (error) {
    return [];
  }
}

function saveFavorites() {
  localStorage.setItem(storageKeys.favorites, JSON.stringify(favoriteIds));
}

function renderFavorites() {
  const list = document.querySelector("#favorites-list");
  if (!list) return;

  const summary = document.querySelector("#favorites-summary");
  const selectedProducts = productCatalog.filter((product) => favoriteIds.includes(product.id));
  list.replaceChildren();

  if (selectedProducts.length === 0) {
    summary.textContent = "You have not saved any items yet.";
    return;
  }

  summary.textContent = `You have saved ${selectedProducts.length} ${selectedProducts.length === 1 ? "item" : "items"}.`;
  selectedProducts.forEach((product) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const removeButton = document.createElement("button");

    name.textContent = product.name;
    removeButton.type = "button";
    removeButton.className = "remove-favorite";
    removeButton.dataset.removeFavorite = product.id;
    removeButton.textContent = "Remove";
    item.append(name, removeButton);
    list.append(item);
  });
}

function updateFavoriteButtons() {
  document.querySelectorAll("[data-favorite-button]").forEach((button) => {
    const productId = button.dataset.favoriteButton;
    const product = productCatalog.find((entry) => entry.id === productId);
    const isSaved = favoriteIds.includes(productId);
    button.setAttribute("aria-pressed", String(isSaved));
    button.textContent = `${isSaved ? "Remove" : "Save"} ${product.name}`;
  });
}

function toggleFavorite(productId) {
  const existingIndex = favoriteIds.indexOf(productId);
  if (existingIndex === -1) {
    favoriteIds.push(productId);
  } else {
    favoriteIds.splice(existingIndex, 1);
  }
  saveFavorites();
  updateFavoriteButtons();
  renderFavorites();
}

function getSavedItemsText() {
  return productCatalog
    .filter((product) => favoriteIds.includes(product.id))
    .map((product) => product.name)
    .join(", ");
}

function setupFavorites() {
  updateFavoriteButtons();
  renderFavorites();
  document.addEventListener("click", (event) => {
    const favoriteButton = event.target.closest("[data-favorite-button]");
    const removeButton = event.target.closest("[data-remove-favorite]");
    if (favoriteButton) toggleFavorite(favoriteButton.dataset.favoriteButton);
    if (removeButton) toggleFavorite(removeButton.dataset.removeFavorite);
  });
}

const validationRules = [
  {
    field: "#customer-name",
    error: "#name-error",
    validate: (value) => value.trim().length >= 2,
    message: "Enter your name using at least 2 characters."
  },
  {
    field: "#customer-email",
    error: "#email-error",
    validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
    message: "Enter a valid email address, such as name@example.com."
  },
  {
    field: "#pickup-date",
    error: "#date-error",
    validate: (value) => value !== "" && value >= getLocalDateString(),
    message: "Choose today or a future pickup date."
  },
  {
    field: "#item-details",
    error: "#details-error",
    validate: (value) => value.trim().length >= 5 && value.trim().length <= 500,
    message: "Enter at least 5 characters and no more than 500 characters."
  },
  {
    field: "#allergy-notes",
    error: "#allergy-error",
    validate: (value) => value.length <= 500,
    message: "Keep allergy notes within 500 characters."
  }
];

function getLocalDateString() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function showFieldError(field, errorElement, message) {
  errorElement.textContent = message;
  field.setAttribute("aria-invalid", "true");
}

function clearFieldError(field, errorElement) {
  errorElement.textContent = "";
  field.removeAttribute("aria-invalid");
}

function validateForm(form) {
  const invalidFields = [];

  validationRules.forEach((rule) => {
    const field = form.querySelector(rule.field);
    const errorElement = form.querySelector(rule.error);
    const isValid = rule.validate(field.value);
    if (isValid) {
      clearFieldError(field, errorElement);
    } else {
      showFieldError(field, errorElement, rule.message);
      invalidFields.push(field);
    }
  });

  const requestType = form.querySelector('input[name="request-type"]:checked');
  const requestTypeError = form.querySelector("#request-type-error");
  const requestTypeGroup = form.querySelector("#request-type-group");
  if (!requestType) {
    requestTypeError.textContent = "Choose a pre-order request or a general question.";
    requestTypeGroup.setAttribute("aria-invalid", "true");
    invalidFields.push(form.querySelector('input[name="request-type"]'));
  } else {
    requestTypeError.textContent = "";
    requestTypeGroup.removeAttribute("aria-invalid");
  }

  return invalidFields;
}

function setupForm() {
  const form = document.querySelector("#request-form");
  if (!form) return;

  const details = form.querySelector("#item-details");
  const savedItems = getSavedItemsText();
  if (details.value.trim() === "" && savedItems !== "") {
    details.value = `I am interested in: ${savedItems}. `;
  }

  form.addEventListener("input", () => {
    document.querySelector("#form-status").textContent = "";
  });
  form.addEventListener("change", () => {
    document.querySelector("#form-status").textContent = "";
    const requestTypeError = form.querySelector("#request-type-error");
    if (form.querySelector('input[name="request-type"]:checked')) {
      requestTypeError.textContent = "";
      form.querySelector("#request-type-group").removeAttribute("aria-invalid");
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalidFields = validateForm(form);
    const status = form.querySelector("#form-status");

    if (invalidFields.length > 0) {
      status.textContent = "Please correct the highlighted fields and try again.";
      invalidFields[0].focus();
      return;
    }

    status.textContent = "Your form passed the checks. This practice website does not send requests; please call the bakery to confirm your order.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupFavorites();
  setupForm();
});
