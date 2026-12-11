// North Star Bakery - Interactive Menu, Favorites Wishlist & Preorder Validation

// Data Array 1: Bakery Menu Catalog (Objects representing each product)
const BAKERY_PRODUCTS = [
  {
    id: "signature-loaf",
    name: "Signature Sourdough Loaf",
    category: "breads",
    categoryLabel: "Artisan Breads",
    price: 7.50,
    description: "24-hour naturally fermented country sourdough with a crisp golden crust and soft, open crumb."
  },
  {
    id: "rosemary-focaccia",
    name: "Rosemary Sea Salt Focaccia",
    category: "breads",
    categoryLabel: "Artisan Breads",
    price: 6.75,
    description: "Olive oil-rich hearth bread topped with fresh garden rosemary and flaky sea salt."
  },
  {
    id: "cardamom-knot",
    name: "Morning Cardamom Knot",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    price: 4.25,
    description: "Hand-twisted laminated brioche swirled with freshly ground cardamom and raw cane sugar."
  },
  {
    id: "apple-galette",
    name: "Honeycrisp Apple Galette",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    price: 5.00,
    description: "Flaky all-butter pastry crust folded around spiced local apples and apricot glaze."
  },
  {
    id: "lemon-elderflower-cake",
    name: "Lemon Elderflower Layer Cake",
    category: "cakes",
    categoryLabel: "Celebration Cakes",
    price: 34.00,
    description: "Three layers of tender lemon sponge with elderflower syrup and whipped mascarpone frosting."
  },
  {
    id: "chocolate-hazelnut-torte",
    name: "Dark Chocolate Hazelnut Torte",
    category: "cakes",
    categoryLabel: "Celebration Cakes",
    price: 38.00,
    description: "Rich roasted hazelnut and dark cocoa torte finished with silky ganache."
  }
];

// Data Object 2: Storage Keys and Validation Rules Configuration
const STORAGE_CONFIG = {
  favoritesKey: "northStarBakery_savedFavorites",
  categoryKey: "northStarBakery_selectedCategory",
  draftKey: "northStarBakery_preorderDraft"
};

// Retrieve saved favorite product IDs from localStorage
function getSavedFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG.favoritesKey);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

// Save updated favorite product IDs to localStorage
function saveFavorites(favoriteIds) {
  localStorage.setItem(STORAGE_CONFIG.favoritesKey, JSON.stringify(favoriteIds));
}

// Toggle a product in the user's saved pickup favorites list
function toggleFavoriteItem(productId) {
  const favorites = getSavedFavorites();
  const index = favorites.indexOf(productId);

  if (index === -1) {
    favorites.push(productId);
  } else {
    favorites.splice(index, 1);
  }

  saveFavorites(favorites);
  const activeCategory = localStorage.getItem(STORAGE_CONFIG.categoryKey) || "all";
  renderProductGrid(activeCategory);
  renderSavedWishlist();
}

// Render filtered product cards dynamically into #menu-grid
function renderProductGrid(category) {
  const grid = document.getElementById("menu-grid");
  const statusNote = document.getElementById("filter-status");
  if (!grid) return;

  const filtered = category === "all"
    ? BAKERY_PRODUCTS
    : BAKERY_PRODUCTS.filter((item) => item.category === category);

  const savedFavorites = getSavedFavorites();
  grid.innerHTML = "";

  filtered.forEach((product) => {
    const isSaved = savedFavorites.includes(product.id);
    const article = document.createElement("article");
    article.className = "product-card";
    article.innerHTML = `
      <div>
        <div class="product-card-top">
          <h3>${product.name}</h3>
          <span class="price-badge">$${product.price.toFixed(2)}</span>
        </div>
        <span class="category-tag">${product.categoryLabel}</span>
        <p>${product.description}</p>
      </div>
      <button type="button" class="save-fav-btn ${isSaved ? "saved" : ""}" data-id="${product.id}">
        ${isSaved ? "Saved in Pickup List" : "+ Save to Pickup List"}
      </button>
    `;
    grid.appendChild(article);
  });

  if (statusNote) {
    const label = category === "all" ? "all" : filtered[0]?.categoryLabel || category;
    statusNote.textContent = `Showing ${filtered.length} ${label} item${filtered.length === 1 ? "" : "s"}.`;
  }

  grid.querySelectorAll(".save-fav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleFavoriteItem(btn.getAttribute("data-id"));
    });
  });
}

// Render the saved pickup favorites summary and running total
function renderSavedWishlist() {
  const listEl = document.getElementById("saved-items-list");
  const countEl = document.getElementById("saved-count");
  const emptyMsg = document.getElementById("wishlist-empty-msg");
  const actionsEl = document.getElementById("wishlist-actions");
  const totalEl = document.getElementById("saved-total");
  if (!listEl) return;

  const savedIds = getSavedFavorites();
  const savedProducts = BAKERY_PRODUCTS.filter((p) => savedIds.includes(p.id));

  listEl.innerHTML = "";
  if (countEl) countEl.textContent = String(savedProducts.length);

  if (savedProducts.length === 0) {
    if (emptyMsg) emptyMsg.hidden = false;
    if (actionsEl) actionsEl.hidden = true;
    return;
  }

  if (emptyMsg) emptyMsg.hidden = true;
  if (actionsEl) actionsEl.hidden = false;

  let total = 0;
  savedProducts.forEach((item) => {
    total += item.price;
    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${item.name}</strong> ($${item.price.toFixed(2)})</span>
      <button type="button" class="remove-item-btn" data-remove-id="${item.id}">Remove</button>
    `;
    listEl.appendChild(li);
  });

  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;

  listEl.querySelectorAll(".remove-item-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleFavoriteItem(btn.getAttribute("data-remove-id"));
    });
  });
}

// Initialize the Products page filter buttons and restore saved category/wishlist
function initProductsPage() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  if (filterButtons.length === 0) return;

  const savedCategory = localStorage.getItem(STORAGE_CONFIG.categoryKey) || "all";

  filterButtons.forEach((btn) => {
    const btnCat = btn.getAttribute("data-category");
    btn.classList.toggle("active", btnCat === savedCategory);

    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      localStorage.setItem(STORAGE_CONFIG.categoryKey, btnCat);
      renderProductGrid(btnCat);
    });
  });

  renderProductGrid(savedCategory);
  renderSavedWishlist();

  const clearBtn = document.getElementById("clear-saved-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      saveFavorites([]);
      const currentCategory = localStorage.getItem(STORAGE_CONFIG.categoryKey) || "all";
      renderProductGrid(currentCategory);
      renderSavedWishlist();
    });
  }
}

// Display or clear field-level validation error messages
function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add("input-error");
    inputEl.setAttribute("aria-invalid", "true");
  } else {
    inputEl.classList.remove("input-error");
    inputEl.removeAttribute("aria-invalid");
  }
}

// Validate the preorder form fields and return true only if all checks pass
function validatePreorderForm() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const daySelect = document.getElementById("pickup-day");
  const detailsInput = document.getElementById("order-details");

  const errorName = document.getElementById("error-name");
  const errorEmail = document.getElementById("error-email");
  const errorDay = document.getElementById("error-day");
  const errorDetails = document.getElementById("error-details");

  let isValid = true;

  // Check 1: Required full name (at least 2 characters)
  const nameVal = nameInput.value.trim();
  if (nameVal.length < 2) {
    setFieldError(nameInput, errorName, "Please enter your full name (at least 2 characters).");
    isValid = false;
  } else {
    setFieldError(nameInput, errorName, "");
  }

  // Check 2: Required valid email format
  const emailVal = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailVal) {
    setFieldError(emailInput, errorEmail, "Please enter your email address so we can confirm your pickup.");
    isValid = false;
  } else if (!emailPattern.test(emailVal)) {
    setFieldError(emailInput, errorEmail, "Please enter a valid email address (for example, name@example.com).");
    isValid = false;
  } else {
    setFieldError(emailInput, errorEmail, "");
  }

  // Check 3: Required pickup day selection
  if (!daySelect.value) {
    setFieldError(daySelect, errorDay, "Please choose a pickup day between Monday and Saturday.");
    isValid = false;
  } else {
    setFieldError(daySelect, errorDay, "");
  }

  // Check 4: Minimum length check on preorder details
  const detailsVal = detailsInput.value.trim();
  if (detailsVal.length < 10) {
    setFieldError(detailsInput, errorDetails, "Please describe your order in at least 10 characters.");
    isValid = false;
  } else {
    setFieldError(detailsInput, errorDetails, "");
  }

  return isValid;
}

// Save form draft fields to localStorage on input
function saveFormDraft() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const daySelect = document.getElementById("pickup-day");
  const detailsInput = document.getElementById("order-details");
  if (!nameInput) return;

  const draft = {
    customerName: nameInput.value,
    customerEmail: emailInput.value,
    pickupDay: daySelect.value,
    orderDetails: detailsInput.value
  };
  localStorage.setItem(STORAGE_CONFIG.draftKey, JSON.stringify(draft));
}

// Restore saved form draft and/or saved favorites from localStorage when contact.html opens
function restoreContactData() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const daySelect = document.getElementById("pickup-day");
  const detailsInput = document.getElementById("order-details");
  const banner = document.getElementById("storage-banner");
  if (!nameInput) return;

  let restoredMessages = [];

  try {
    const savedDraftRaw = localStorage.getItem(STORAGE_CONFIG.draftKey);
    if (savedDraftRaw) {
      const draft = JSON.parse(savedDraftRaw);
      if (draft.customerName) nameInput.value = draft.customerName;
      if (draft.customerEmail) emailInput.value = draft.customerEmail;
      if (draft.pickupDay) daySelect.value = draft.pickupDay;
      if (draft.orderDetails) detailsInput.value = draft.orderDetails;
      if (draft.customerName || draft.customerEmail || draft.pickupDay || draft.orderDetails) {
        restoredMessages.push("Restored your saved preorder draft from browser storage.");
      }
    }
  } catch (err) {
    // Ignore malformed storage
  }

  // Also pre-fill order details if the user saved favorites on products.html and orderDetails is empty
  const savedIds = getSavedFavorites();
  if (savedIds.length > 0 && !detailsInput.value.trim()) {
    const items = BAKERY_PRODUCTS.filter((p) => savedIds.includes(p.id))
      .map((p) => `${p.name} ($${p.price.toFixed(2)})`);
    if (items.length > 0) {
      detailsInput.value = `Saved Pickup Favorites: ${items.join(", ")}`;
      saveFormDraft();
      restoredMessages.push(`Pre-filled ${items.length} saved favorite item(s) from your Menu Wishlist.`);
    }
  }

  if (banner && restoredMessages.length > 0) {
    banner.textContent = restoredMessages.join(" ");
    banner.hidden = false;
  }
}

// Initialize the Contact & Preorders page validation and storage listeners
function initContactPage() {
  const form = document.getElementById("preorder-form");
  if (!form) return;

  restoreContactData();

  const inputs = form.querySelectorAll("input, select, textarea");
  inputs.forEach((field) => {
    field.addEventListener("input", () => {
      saveFormDraft();
      if (field.classList.contains("input-error")) {
        validatePreorderForm();
      }
    });
    field.addEventListener("change", saveFormDraft);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const feedback = document.getElementById("form-feedback");

    if (!validatePreorderForm()) {
      feedback.textContent = "Please fix the highlighted fields above before submitting your preorder.";
      feedback.className = "form-result error";
      feedback.hidden = false;
      return;
    }

    const customerName = document.getElementById("customer-name").value.trim();
    const pickupDay = document.getElementById("pickup-day").value;
    feedback.textContent = `Thank you, ${customerName}! Your preorder request for ${pickupDay} has been validated and recorded.`;
    feedback.className = "form-result success";
    feedback.hidden = false;
  });

  const resetBtn = document.getElementById("reset-draft-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_CONFIG.draftKey);
      form.reset();
      document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
      document.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));
      const banner = document.getElementById("storage-banner");
      const feedback = document.getElementById("form-feedback");
      if (banner) banner.hidden = true;
      if (feedback) feedback.hidden = true;
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initProductsPage();
  initContactPage();
});
