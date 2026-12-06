const isValidPhoneNumber = (value) => {
  const phone = value.trim();
  const digitCount = phone.replace(/\D/g, "").length;
  return /^\+?[\d\s().-]+$/.test(phone) && digitCount >= 7 && digitCount <= 15;
};

const submitForm = async (form) => {
  const response = await fetch(form.action, {
    method: form.method,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(new FormData(form)).toString()
  });
  if (!response.ok) {
    throw new Error(`The form request failed with status ${response.status}.`);
  }
};

(function () {
  const storageKey = "island-style-cafe-theme";
  const root = document.body;

  const savedTheme = localStorage.getItem(storageKey);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const initialTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : systemTheme;

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    const button = document.querySelector(".theme-toggle");
    const indicator = document.querySelector(".theme-mode-indicator");
    if (!button) return;

    const isDark = theme === "dark";
    button.textContent = isDark ? "🌙" : "☀️";
    button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    button.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    if (indicator) {
      indicator.textContent = isDark ? "Dark mode" : "Light mode";
      indicator.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      indicator.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
  };

  applyTheme(initialTheme);

  const header = document.querySelector(".site-header");
  if (!header) return;

  let controls = header.querySelector(".theme-controls");
  if (!controls) {
    controls = document.createElement("div");
    controls.className = "theme-controls";
  }

  let button = header.querySelector(".theme-toggle");
  if (!button) {
    button = document.createElement("button");
    button.className = "theme-toggle";
    button.type = "button";
  }

  let indicator = header.querySelector(".theme-mode-indicator");
  if (!indicator) {
    indicator = document.createElement("button");
    indicator.className = "theme-mode-indicator";
    indicator.type = "button";
    indicator.setAttribute("aria-live", "polite");
    indicator.setAttribute("aria-atomic", "true");
  }

  controls.append(button, indicator);
  header.append(controls);
  applyTheme(root.dataset.theme);

  const toggleTheme = () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(storageKey, nextTheme);
    applyTheme(nextTheme);
  };
  button.addEventListener("click", toggleTheme);
  indicator.addEventListener("click", toggleTheme);
})();

(() => {
  const contactForm = document.querySelector("#contact-form");
  if (!contactForm) return;

  const status = document.querySelector("#contact-form-status");
  const successDialog = document.querySelector("#contact-success-dialog");
  const successCloseButton = document.querySelector("#contact-success-close");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const nameInput = contactForm.querySelector("#name");
  const emailInput = contactForm.querySelector("#email");
  const phoneInput = contactForm.querySelector("#phone");
  const messageInput = contactForm.querySelector("#message");
  const reasonSelect = contactForm.querySelector("#reason");
  const ratingFieldset = contactForm.querySelector("#review-rating");
  const ratingInputs = Array.from(contactForm.querySelectorAll('input[name="rating"]'));
  if (
    !status ||
    !successDialog ||
    !successCloseButton ||
    !submitButton ||
    !nameInput ||
    !emailInput ||
    !phoneInput ||
    !messageInput ||
    !reasonSelect ||
    !ratingFieldset ||
    ratingInputs.length !== 5
  ) {
    throw new Error("The contact form validation controls are incomplete.");
  }

  const validateName = () => {
    nameInput.setCustomValidity(nameInput.value.trim() ? "" : "Enter a name with at least one non-space character.");
  };
  const validatePhone = () => {
    const phone = phoneInput.value.trim();
    const isValid = phone === "" || isValidPhoneNumber(phone);
    phoneInput.setCustomValidity(isValid ? "" : "Enter a valid phone number with 7 to 15 digits, or leave this field blank.");
  };
  const validateMessage = () => {
    messageInput.setCustomValidity(messageInput.value.trim() ? "" : "Enter a message with at least one non-space character.");
  };

  nameInput.addEventListener("input", validateName);
  phoneInput.addEventListener("input", validatePhone);
  messageInput.addEventListener("input", validateMessage);
  validateName();
  validatePhone();
  validateMessage();

  if (emailInput.type !== "email") {
    throw new Error("The contact form email field must use email validation.");
  }

  const updateRatingVisibility = () => {
    const isReview = reasonSelect.value === "review";
    ratingFieldset.hidden = !isReview;
    for (const input of ratingInputs) {
      input.required = isReview;
      if (!isReview) input.checked = false;
    }
  };

  reasonSelect.addEventListener("change", updateRatingVisibility);
  updateRatingVisibility();

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.hidden = true;
    submitButton.disabled = true;
    try {
      await submitForm(contactForm);
      contactForm.reset();
      updateRatingVisibility();
      validateName();
      validatePhone();
      validateMessage();
      successDialog.showModal();
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "The message could not be submitted. Please try again.";
      status.hidden = false;
    } finally {
      submitButton.disabled = false;
    }
  });
  successCloseButton.addEventListener("click", () => successDialog.close());
})();

(() => {
  const menuTable = document.querySelector(".menu-table");
  if (!menuTable) return;

  const searchInput = document.querySelector("#menu-search-input");
  const noSearchResults = document.querySelector("#menu-search-empty");
  const cartItems = document.querySelector("#cart-items");
  const cartEmpty = document.querySelector("#cart-empty");
  const tipSelect = document.querySelector("#tip-percent");
  const customTipContainer = document.querySelector("#custom-tip-container");
  const customTipAmount = document.querySelector("#custom-tip-amount");
  const customTipError = document.querySelector("#custom-tip-error");
  const cartStatus = document.querySelector("#cart-status");
  const checkoutButton = document.querySelector(".checkout-button");
  const checkoutDialog = document.querySelector("#checkout-dialog");
  const checkoutOrderItems = document.querySelector("#checkout-order-items");
  const cartSubtotal = document.querySelector("#cart-subtotal");
  const cartTax = document.querySelector("#cart-tax");
  const cartTipTotal = document.querySelector("#cart-tip-total");
  const cartTotal = document.querySelector("#cart-total");
  const checkoutSubtotal = document.querySelector("#checkout-subtotal");
  const checkoutTax = document.querySelector("#checkout-tax");
  const checkoutTip = document.querySelector("#checkout-tip");
  const checkoutTotal = document.querySelector("#checkout-total");
  const checkoutForm = document.querySelector("#checkout-form");
  const checkoutConfirmation = document.querySelector("#checkout-confirmation");
  const checkoutBackButton = document.querySelector("#checkout-back");
  const checkoutDoneButton = document.querySelector("#checkout-done");
  const placeOrderButton = document.querySelector("#place-order-button");
  const orderSubmitError = document.querySelector("#order-submit-error");
  const orderDetailsInput = document.querySelector("#order-details");
  const orderSubtotalInput = document.querySelector("#order-subtotal");
  const orderTaxInput = document.querySelector("#order-tax");
  const orderTipInput = document.querySelector("#order-tip");
  const orderTotalInput = document.querySelector("#order-total");
  const orderNameInput = document.querySelector("#order-name");
  const orderPhoneInput = document.querySelector("#order-phone");
  const orderMessageInput = document.querySelector("#order-message");
  const fulfillmentSelect = document.querySelector("#order-fulfillment");
  const pickupTimeInput = document.querySelector("#pickup-time");

  if (
    !searchInput ||
    !noSearchResults ||
    !cartItems ||
    !cartEmpty ||
    !tipSelect ||
    !customTipContainer ||
    !customTipAmount ||
    !customTipError ||
    !cartStatus ||
    !checkoutButton ||
    !checkoutDialog ||
    !checkoutOrderItems ||
    !cartSubtotal ||
    !cartTax ||
    !cartTipTotal ||
    !cartTotal ||
    !checkoutSubtotal ||
    !checkoutTax ||
    !checkoutTip ||
    !checkoutTotal ||
    !checkoutForm ||
    !checkoutConfirmation ||
    !checkoutBackButton ||
    !checkoutDoneButton ||
    !placeOrderButton ||
    !orderSubmitError ||
    !orderDetailsInput ||
    !orderSubtotalInput ||
    !orderTaxInput ||
    !orderTipInput ||
    !orderTotalInput ||
    !orderNameInput ||
    !orderPhoneInput ||
    !orderMessageInput ||
    !fulfillmentSelect ||
    !pickupTimeInput
  ) {
    throw new Error("The menu cart interface is incomplete.");
  }

  const cart = new Map();
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  });
  const mixPlateSurchargeCents = 275;

  const formatMoney = (cents) => money.format(cents / 100);
  const calculateSubtotalCents = (updatedItem, updatedQuantity) =>
    Array.from(cart.values()).reduce(
      (subtotal, item) => subtotal + item.priceCents * (item === updatedItem ? updatedQuantity : item.quantity),
      0
    );
  const canSetCartQuantity = (item, quantity) =>
    Number.isSafeInteger(quantity) &&
    quantity >= 1 &&
    Number.isSafeInteger(item.priceCents * quantity) &&
    Number.isSafeInteger(calculateSubtotalCents(item, quantity));

  const parseMenuOptions = (row, itemName, pricesInCents) => {
    const priceOptionLabels = row.dataset.priceOptions?.split("|") || [];
    const choiceGroups = (row.dataset.options || "").split(";").filter(Boolean).map((group) => {
      const separator = group.indexOf(":");
      if (separator < 1) {
        throw new Error(`Invalid ingredient options for menu item: ${itemName}`);
      }

      return {
        label: group.slice(0, separator).trim(),
        choices: group.slice(separator + 1).split("|").map((choice) => choice.trim())
      };
    });
    if (pricesInCents.length > 1 && priceOptionLabels.length !== pricesInCents.length) {
      throw new Error(`Price options do not match the listed prices for menu item: ${itemName}`);
    }
    if (pricesInCents.length === 1 && priceOptionLabels.length > 0) {
      throw new Error(`Unexpected price options for menu item: ${itemName}`);
    }

    const rawPriceAdditions = row.dataset.optionPriceAdditions?.split(";") || [];
    if (rawPriceAdditions.length > 0 && rawPriceAdditions.length !== choiceGroups.length) {
      throw new Error(`Ingredient option prices do not match the option groups for menu item: ${itemName}`);
    }
    const pricedChoiceGroups = choiceGroups.map((group, index) => {
      const additions = rawPriceAdditions[index]?.split("|").map(Number) || group.choices.map(() => 0);
      if (additions.length !== group.choices.length || additions.some((amount) => !Number.isFinite(amount) || amount < 0)) {
        throw new Error(`Ingredient choice prices do not match their choices for menu item: ${itemName}`);
      }

      return {
        label: group.label,
        choices: group.choices.map((label, choiceIndex) => ({
          label,
          priceAdditionCents: Math.round(additions[choiceIndex] * 100)
        }))
      };
    });

    return { priceOptionLabels, pricedChoiceGroups };
  };

  const createSelectionControls = (itemName, selectionGroups, addControls) => {
    const selectionSelects = [];
    for (const group of selectionGroups) {
      const optionLabel = document.createElement("label");
      optionLabel.className = "menu-price-label";
      optionLabel.textContent = group.label;

      const selectionSelect = document.createElement("select");
      selectionSelect.className = "menu-price-choice";
      selectionSelect.setAttribute("aria-label", `${itemName}: ${group.label}`);
      selectionSelect.required = true;

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Select an option";
      placeholder.disabled = true;
      placeholder.selected = true;
      selectionSelect.append(placeholder);

      group.choices.forEach((choice, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.dataset.optionLabel = choice.label;
        if (group.isPriceSelection) {
          option.dataset.priceCents = String(choice.priceCents);
          option.textContent = `${choice.label} - ${formatMoney(choice.priceCents)}`;
        } else {
          option.dataset.priceAdditionCents = String(choice.priceAdditionCents);
          const addition = choice.priceAdditionCents > 0 ? ` (+${formatMoney(choice.priceAdditionCents)})` : "";
          option.textContent = `${choice.label}${addition}`;
        }
        selectionSelect.append(option);
      });

      selectionSelects.push(selectionSelect);
      optionLabel.append(selectionSelect);
      addControls.append(optionLabel);
    }

    return selectionSelects;
  };

  const updateTotals = () => {
    const subtotalCents = calculateSubtotalCents();
    const taxCents = Math.round(subtotalCents * 0.0775);
    checkoutButton.disabled = cart.size === 0;
    cartSubtotal.textContent = formatMoney(subtotalCents);
    cartTax.textContent = formatMoney(taxCents);
    checkoutSubtotal.textContent = cartSubtotal.textContent;
    checkoutTax.textContent = cartTax.textContent;
    let tipCents;
    if (tipSelect.value === "custom") {
      const enteredAmount = customTipAmount.value.trim() === "" ? 0 : customTipAmount.valueAsNumber;
      tipCents = Math.round(enteredAmount * 100);
      const isTipValid = customTipAmount.validity.valid && Number.isSafeInteger(tipCents) && tipCents >= 0;
      customTipError.hidden = isTipValid;
      if (!isTipValid) {
        cartTipTotal.textContent = "—";
        cartTotal.textContent = "—";
        checkoutTip.textContent = "—";
        checkoutTotal.textContent = "—";
        placeOrderButton.disabled = true;
        return;
      }
    } else {
      customTipError.hidden = true;
      tipCents = Math.round(subtotalCents * Number(tipSelect.value) / 100);
    }

    cartTipTotal.textContent = formatMoney(tipCents);
    cartTotal.textContent = formatMoney(subtotalCents + taxCents + tipCents);
    checkoutTip.textContent = cartTipTotal.textContent;
    checkoutTotal.textContent = cartTotal.textContent;
    placeOrderButton.disabled = cart.size === 0;
  };

  const validateOrderName = () => {
    orderNameInput.setCustomValidity(orderNameInput.value.trim() ? "" : "Enter a name with at least one non-space character.");
  };
  const validateOrderPhone = () => {
    orderPhoneInput.setCustomValidity(
      isValidPhoneNumber(orderPhoneInput.value) ? "" : "Enter a valid phone number with 7 to 15 digits."
    );
  };
  const updatePickupTimeMinimum = () => {
    const earliestTime = new Date(Math.ceil((Date.now() + 20 * 60_000) / 60_000) * 60_000);
    const minimum = `${String(earliestTime.getHours()).padStart(2, "0")}:${String(earliestTime.getMinutes()).padStart(2, "0")}`;
    pickupTimeInput.min = minimum;
    pickupTimeInput.setCustomValidity(
      pickupTimeInput.value && pickupTimeInput.value < minimum
        ? "Choose a pickup time at least 20 minutes from now."
        : ""
    );
    return minimum;
  };

  const showCheckoutDialog = () => {
    const minimumPickupTime = updatePickupTimeMinimum();
    if (!pickupTimeInput.value || pickupTimeInput.value < minimumPickupTime) {
      pickupTimeInput.value = minimumPickupTime;
      updatePickupTimeMinimum();
    }
    orderSubmitError.hidden = true;
    checkoutOrderItems.replaceChildren();

    for (const item of cart.values()) {
      const listItem = document.createElement("li");
      const details = document.createElement("div");
      const name = document.createElement("span");
      name.className = "checkout-item-name";
      name.textContent = item.name;

      const quantity = document.createElement("span");
      quantity.className = "checkout-item-quantity";
      quantity.textContent = `${item.quantity} × ${formatMoney(item.priceCents)} each`;

      const lineTotal = document.createElement("strong");
      lineTotal.textContent = formatMoney(item.priceCents * item.quantity);

      details.append(name, quantity);
      listItem.append(details, lineTotal);
      checkoutOrderItems.append(listItem);
    }

    checkoutDialog.showModal();
  };

  const prepareOrderSubmission = () => {
    const items = Array.from(
      cart.values(),
      (item) => `${item.quantity} × ${item.name} at ${formatMoney(item.priceCents)} each = ${formatMoney(item.priceCents * item.quantity)}`
    );
    orderDetailsInput.value = [`Pickup time: ${pickupTimeInput.value}`, ...items].join("\n");
    orderSubtotalInput.value = cartSubtotal.textContent;
    orderTaxInput.value = cartTax.textContent;
    orderTipInput.value = cartTipTotal.textContent;
    orderTotalInput.value = cartTotal.textContent;
  };
  const submitOrder = async (event) => {
    event.preventDefault();
    prepareOrderSubmission();
    orderSubmitError.hidden = true;
    placeOrderButton.disabled = true;
    try {
      await submitForm(checkoutForm);
      checkoutForm.hidden = true;
      checkoutConfirmation.hidden = false;
      cart.clear();
      renderCart();
    } catch (error) {
      orderSubmitError.textContent = error instanceof Error ? error.message : "The order request could not be submitted. Please try again.";
      orderSubmitError.hidden = false;
      updateTotals();
    }
  };

  orderNameInput.addEventListener("input", validateOrderName);
  orderPhoneInput.addEventListener("input", validateOrderPhone);
  pickupTimeInput.addEventListener("input", updatePickupTimeMinimum);
  placeOrderButton.addEventListener("click", updatePickupTimeMinimum);
  checkoutForm.addEventListener("submit", submitOrder);
  checkoutBackButton.addEventListener("click", () => checkoutDialog.close());
  checkoutButton.addEventListener("click", showCheckoutDialog);
  checkoutDialog.addEventListener("close", () => {
    if (checkoutConfirmation.hidden) return;

    checkoutForm.reset();
    checkoutForm.hidden = false;
    checkoutConfirmation.hidden = true;
    validateOrderName();
    validateOrderPhone();
    updatePickupTimeMinimum();
    updateTotals();
  });
  validateOrderName();
  validateOrderPhone();

  const renderCart = () => {
    cartItems.replaceChildren();
    cartEmpty.hidden = cart.size > 0;

    for (const [id, item] of cart) {
      const listItem = document.createElement("li");
      listItem.className = "cart-item";

      const name = document.createElement("span");
      name.className = "cart-item-name";
      name.textContent = item.name;

      const unitPrice = document.createElement("span");
      unitPrice.className = "cart-item-unit-price";
      unitPrice.textContent = `${formatMoney(item.priceCents)} each`;

      const controls = document.createElement("div");
      controls.className = "cart-item-controls";

      const quantityLabel = document.createElement("label");
      quantityLabel.className = "cart-quantity-label";
      quantityLabel.textContent = "Qty";

      const quantity = document.createElement("input");
      quantity.className = "cart-quantity";
      quantity.type = "number";
      quantity.min = "1";
      quantity.step = "1";
      quantity.value = String(item.quantity);
      quantity.setAttribute("aria-label", `Quantity of ${item.name}`);
      quantity.addEventListener("change", () => {
        const newQuantity = Number(quantity.value);
        if (!canSetCartQuantity(item, newQuantity)) {
          quantity.value = String(item.quantity);
          cartStatus.textContent = "Enter a valid quantity that keeps the order total within range.";
          return;
        }

        item.quantity = newQuantity;
        lineTotal.textContent = formatMoney(item.priceCents * newQuantity);
        updateTotals();
      });
      quantityLabel.append(quantity);

      const removeButton = document.createElement("button");
      removeButton.className = "cart-remove";
      removeButton.type = "button";
      removeButton.textContent = "Remove";
      removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);
      removeButton.addEventListener("click", () => {
        cart.delete(id);
        renderCart();
        cartStatus.textContent = `${item.name} removed from your cart.`;
      });

      controls.append(quantityLabel, removeButton);

      const lineTotal = document.createElement("span");
      lineTotal.className = "cart-item-unit-price";
      lineTotal.textContent = formatMoney(item.priceCents * item.quantity);

      listItem.append(name, unitPrice, controls, lineTotal);
      cartItems.append(listItem);
    }

    updateTotals();
  };

  const addItem = (name, priceCents) => {
    const id = `${name}:${priceCents}`;
    const existingItem = cart.get(id);
    if (existingItem) {
      const newQuantity = existingItem.quantity + 1;
      if (!canSetCartQuantity(existingItem, newQuantity)) {
        cartStatus.textContent = "This item would exceed the supported order total.";
        return;
      }
      existingItem.quantity = newQuantity;
    } else {
      cart.set(id, { name, priceCents, quantity: 1 });
    }

    renderCart();
    cartStatus.textContent = `${name} added to your cart.`;
  };

  const menuRows = Array.from(menuTable.querySelectorAll("tbody tr:not(.menu-category)"));
  const menuItemNames = new Map(menuRows.map((row) => [row, row.querySelector("td").textContent.trim()]));
  for (const row of menuRows) {
    const cells = row.querySelectorAll("td");
    if (cells.length !== 3) {
      throw new Error("Each menu item must have an item, ingredients, and price cell.");
    }

    const [itemCell, ingredientsCell, priceCell] = cells;
    const itemName = menuItemNames.get(row);
    const priceMatches = priceCell.textContent.match(/\d+(?:\.\d{1,2})?/g) || [];
    const pricesInCents = priceMatches.map((price) => Math.round(Number(price) * 100));
    if (pricesInCents.length === 0) {
      throw new Error(`No price found for menu item: ${itemName}`);
    }
    const { priceOptionLabels, pricedChoiceGroups } = parseMenuOptions(row, itemName, pricesInCents);

    row.dataset.searchText = `${itemName} ${ingredientsCell.textContent}`.toLocaleLowerCase();

    const addControls = document.createElement("div");
    addControls.className = "menu-add-controls";

    const selectionGroups = [];
    if (pricesInCents.length > 1) {
      selectionGroups.push({
        label: row.dataset.priceOptionLabel || "Choose option",
        isPriceSelection: true,
        choices: priceOptionLabels.map((label, index) => ({
          label,
          priceCents: pricesInCents[index]
        }))
      });
    }
    selectionGroups.push(...pricedChoiceGroups);

    const selectionSelects = createSelectionControls(itemName, selectionGroups, addControls);

    const hasMixPlateOption = row.parentElement.hasAttribute("data-mix-plate");
    let mixPlateSelect;
    let secondEntreeSelect;
    let mixPlateDetails;
    if (hasMixPlateOption) {
      const plateTypeLabel = document.createElement("label");
      plateTypeLabel.className = "menu-price-label";
      plateTypeLabel.textContent = "Plate type";

      mixPlateSelect = document.createElement("select");
      mixPlateSelect.className = "menu-price-choice";
      mixPlateSelect.setAttribute("aria-label", `${itemName}: plate type`);
      const platePlaceholder = document.createElement("option");
      platePlaceholder.value = "";
      platePlaceholder.textContent = "Select a plate type";
      platePlaceholder.disabled = true;
      platePlaceholder.selected = true;
      mixPlateSelect.append(platePlaceholder);
      for (const [value, label] of [["single", "Single entree"], ["mix", "Mix plate"]]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        mixPlateSelect.append(option);
      }
      plateTypeLabel.append(mixPlateSelect);
      addControls.append(plateTypeLabel);

      mixPlateDetails = document.createElement("div");
      mixPlateDetails.className = "mix-plate-extra";
      mixPlateDetails.hidden = true;

      const secondEntreeLabel = document.createElement("label");
      secondEntreeLabel.className = "menu-price-label";
      secondEntreeLabel.textContent = "Second entree";
      secondEntreeSelect = document.createElement("select");
      secondEntreeSelect.className = "menu-price-choice";
      secondEntreeSelect.setAttribute("aria-label", `${itemName}: second entree`);
      const entreePlaceholder = document.createElement("option");
      entreePlaceholder.value = "";
      entreePlaceholder.textContent = "Select a second entree";
      entreePlaceholder.disabled = true;
      entreePlaceholder.selected = true;
      secondEntreeSelect.append(entreePlaceholder);
      for (const candidate of menuRows) {
        if (candidate === row || candidate.parentElement !== row.parentElement) {
          continue;
        }
        const option = document.createElement("option");
        option.value = menuItemNames.get(candidate);
        option.textContent = menuItemNames.get(candidate);
        secondEntreeSelect.append(option);
      }
      secondEntreeLabel.append(secondEntreeSelect);

      const surchargeNote = document.createElement("p");
      surchargeNote.className = "mix-plate-surcharge";
      surchargeNote.textContent = `Mix-plate surcharge: ${formatMoney(mixPlateSurchargeCents)}`;
      mixPlateDetails.append(secondEntreeLabel, surchargeNote);
      addControls.append(mixPlateDetails);
    }

    const addButton = document.createElement("button");
    addButton.className = "menu-add-button";
    addButton.type = "button";
    addButton.textContent = "Add to cart";
    addButton.setAttribute("aria-label", `Add ${itemName} to cart`);

    const updateAddButtonState = () => {
      const ingredientChoicesComplete = selectionSelects.every((select) => select.value);
      const mixPlateComplete = !mixPlateSelect || (
        mixPlateSelect.value === "single" ||
        (mixPlateSelect.value === "mix" && secondEntreeSelect.value)
      );
      addButton.disabled = !ingredientChoicesComplete || !mixPlateComplete;
    };

    selectionSelects.forEach((select) => {
      select.addEventListener("change", updateAddButtonState);
    });
    if (mixPlateSelect) {
      mixPlateSelect.addEventListener("change", () => {
        const isMixPlate = mixPlateSelect.value === "mix";
        mixPlateDetails.hidden = !isMixPlate;
        if (!isMixPlate) {
          secondEntreeSelect.value = "";
        }
        updateAddButtonState();
      });
      secondEntreeSelect.addEventListener("change", updateAddButtonState);
    }

    addButton.addEventListener("click", () => {
      const selectedOptions = selectionSelects.map((select) => select.selectedOptions[0]);
      if (selectedOptions.some((option) => !option?.value)) {
        return;
      }

      const hasPriceSelection = selectionGroups.some((group) => group.isPriceSelection);
      let priceCents = (hasPriceSelection ? 0 : pricesInCents[0]) + selectedOptions.reduce(
        (total, option, index) => total + (
          selectionGroups[index].isPriceSelection
            ? Number(option.dataset.priceCents)
            : Number(option.dataset.priceAdditionCents)
        ),
        0
      );
      const selectedNames = selectedOptions.map((option) => option.dataset.optionLabel);
      if (mixPlateSelect?.value === "mix") {
        priceCents += mixPlateSurchargeCents;
        selectedNames.push(
          `Mix plate with ${secondEntreeSelect.value} (+${formatMoney(mixPlateSurchargeCents)} surcharge)`
        );
      } else if (mixPlateSelect) {
        selectedNames.push("Single entree");
      }
      const selectedName = selectedNames.length > 0
        ? `${itemName} (${selectedNames.join(", ")})`
        : itemName;
      addItem(selectedName, priceCents);
    });

    updateAddButtonState();
    addControls.append(addButton);
    itemCell.append(addControls);
  }

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLocaleLowerCase();
    let visibleItems = 0;

    for (const group of menuTable.tBodies) {
      let groupVisibleItems = 0;
      const rows = group.querySelectorAll("tr:not(.menu-category)");
      for (const row of rows) {
        const isVisible = row.dataset.searchText.includes(query);
        row.hidden = !isVisible;
        if (isVisible) {
          groupVisibleItems += 1;
          visibleItems += 1;
        }
      }

      const categoryRow = group.querySelector(".menu-category");
      if (categoryRow) {
        categoryRow.hidden = groupVisibleItems === 0;
      }
    }

    noSearchResults.hidden = visibleItems > 0;
  });

  tipSelect.addEventListener("change", () => {
    customTipContainer.hidden = tipSelect.value !== "custom";
    if (tipSelect.value === "custom") {
      customTipAmount.focus();
    }
    updateTotals();
  });
  customTipAmount.addEventListener("input", updateTotals);
  renderCart();
})();

(() => {
  const beforeButton = document.querySelector("#before-btn");
  const afterButton = document.querySelector("#after-btn");
  if (!beforeButton && !afterButton) return;

  const beforeList = document.querySelector("#before");
  const afterList = document.querySelector("#after");
  if (!beforeButton || !afterButton || !beforeList || !afterList) {
    throw new Error("The overview comparison controls are incomplete.");
  }

  const showList = (showBefore) => {
    beforeList.hidden = !showBefore;
    afterList.hidden = showBefore;
    beforeButton.classList.toggle("active", showBefore);
    afterButton.classList.toggle("active", !showBefore);
  };

  beforeButton.addEventListener("click", () => showList(true));
  afterButton.addEventListener("click", () => showList(false));
  showList(true);
})();