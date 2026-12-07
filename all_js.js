
/* =====================================================
   LEMON GROVE CAFE - WEBSITE REDESIGN
   Shared JavaScript File
   Academic Website Redesign Project
   ===================================================== */


// Initialize JavaScript when the HTML finishes loading

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    setupBackToTop();
    setupGallery();
    setupMenu();
    setupHours();
    setupRequestForms();
    addDisclaimer();
});


/* =====================================================
   1. RESPONSIVE NAVIGATION
   Mobile menu and active page highlighting
   ===================================================== */

function setupNavigation() {

    const nav = document.querySelector("header nav");

    if (!nav) return;

    // Identify the current page
    const current = location.pathname.split("/").pop() || "index.html";

    // Highlight the current navigation link
    nav.querySelectorAll(".nav-btn").forEach(link => {

        const active = link.getAttribute("href") === current;

        link.classList.toggle("disable", active);

        if (active) {
            link.setAttribute("aria-current", "page");
            link.style.textDecoration = "underline";
        } else {
            link.removeAttribute("aria-current");
        }
    });

    // Create mobile navigation button
    nav.id = nav.id || "main-navigation";

    const toggle = document.createElement("button");

    toggle.type = "button";
    toggle.textContent = "☰ Menu";

    toggle.setAttribute("aria-controls", nav.id);

    nav.before(toggle);

    // Detect mobile screen size
    const mobile = window.matchMedia("(max-width: 700px)");

    const originalDisplay = nav.style.display;

    let expanded = false;

    function update() {

        toggle.hidden = !mobile.matches;

        toggle.setAttribute(
            "aria-expanded",
            String(!mobile.matches || expanded)
        );

        nav.style.display = mobile.matches
            ? (expanded ? "flex" : "none")
            : originalDisplay;

        nav.style.flexDirection = mobile.matches
            ? "column"
            : "";
    }

    // Open or close the mobile menu
    toggle.addEventListener("click", () => {

        expanded = !expanded;

        update();
    });

    // Reset navigation when screen size changes
    mobile.addEventListener("change", () => {

        expanded = false;

        update();
    });

    update();
}


/* =====================================================
   2. BACK-TO-TOP BUTTON
   Allows customers to return to the top of a page
   ===================================================== */

function setupBackToTop() {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = "↑ Top";

    button.setAttribute("aria-label", "Back to top");

    // Style the button
    Object.assign(button.style, {

        position: "fixed",
        bottom: "20px",
        right: "20px",
        zIndex: "10",
        background: "#285b36",
        color: "white",
        padding: "12px",
        border: "0",
        borderRadius: "8px",
        cursor: "pointer"
    });

    document.body.append(button);

    // Display button after scrolling 300 pixels
    function update() {

        button.hidden = window.scrollY < 300;
    }

    window.addEventListener("scroll", update, {
        passive: true
    });

    // Return to the top when clicked
    button.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? "instant" : "smooth"
        });
    });

    update();
}


/* =====================================================
   3. INTERACTIVE PHOTO GALLERY
   Image enlargement and gallery navigation
   ===================================================== */

function setupGallery() {

    const images = [
        ...document.querySelectorAll(
            "#photo-gallery .photo-card img"
        )
    ];

    // Only run on pages containing gallery images
    if (!images.length) return;

    // Create the image lightbox
    const dialog = document.createElement("dialog");

    dialog.setAttribute(
        "aria-label",
        "Photo gallery viewer"
    );

    Object.assign(dialog.style, {

        maxWidth: "90vw",
        maxHeight: "90vh",
        textAlign: "center",
        borderRadius: "12px"
    });

    // Create lightbox HTML elements
    dialog.innerHTML = `
        <button type="button" data-close autofocus>
            Close ×
        </button>

        <figure style="margin: 12px 0;">

            <img
                style="
                    max-width: 100%;
                    max-height: 65vh;
                    object-fit: contain;
                "
                alt=""
            >

            <figcaption></figcaption>

        </figure>

        <button type="button" data-prev>
            ← Previous
        </button>

        <button type="button" data-next>
            Next →
        </button>
    `;

    document.body.append(dialog);

    const preview = dialog.querySelector("img");

    const caption = dialog.querySelector("figcaption");

    let index = 0;

    let trigger;

    // Display the selected image
    function showPhoto(next) {

        // Allow gallery to loop continuously
        index = (next + images.length) % images.length;

        const image = images[index];

        const title = image
            .closest(".photo-card")
            .querySelector("h3")
            .textContent;

        preview.src = image.src;

        preview.alt = title;

        caption.textContent =
            `${title} (${index + 1} of ${images.length})`;
    }

    // Make each gallery image clickable
    images.forEach((image, i) => {

        const button = document.createElement("button");

        button.type = "button";

        button.setAttribute(
            "aria-label",
            "Enlarge " +
            image.closest(".photo-card")
                .querySelector("h3").textContent
        );

        Object.assign(button.style, {

            border: "0",
            padding: "0",
            background: "transparent",
            width: "100%",
            cursor: "zoom-in"
        });

        image.before(button);

        button.append(image);

        button.addEventListener("click", () => {

            trigger = button;

            showPhoto(i);

            dialog.showModal();
        });
    });

    // Close gallery
    dialog.querySelector("[data-close]")
        .addEventListener("click", () => {

            dialog.close();
        });

    // Previous image
    dialog.querySelector("[data-prev]")
        .addEventListener("click", () => {

            showPhoto(index - 1);
        });

    // Next image
    dialog.querySelector("[data-next]")
        .addEventListener("click", () => {

            showPhoto(index + 1);
        });

    // Keyboard navigation
    dialog.addEventListener("keydown", event => {

        if (
            event.key === "ArrowLeft" ||
            event.key === "ArrowRight"
        ) {

            event.preventDefault();

            showPhoto(
                index + (event.key === "ArrowLeft" ? -1 : 1)
            );
        }
    });

    // Return keyboard focus after closing gallery
    dialog.addEventListener("close", () => {

        trigger?.focus();
    });
}


// =====================================================
// 4. MENU SEARCH AND CATEGORY FILTERING
// =====================================================

function setupMenu() {

    const menu = document.querySelector(".full-menu .menu-grid");

    // Only run on the menu page
    if (!menu) return;

    const sections = [
        ...menu.querySelectorAll(".menu-section")
    ];

    // Automatically retrieve all menu categories
    const categories = [
        ...new Set(
            sections.map(section => section.dataset.category)
        )
    ];

    // Create search and filtering controls
    const controls = document.createElement("div");

    controls.className = "menu-controls";

    controls.innerHTML = `
        <label>
            Search menu
            <input
                type="search"
                placeholder="e.g. Chorizo or Gyro"
            >
        </label>

        <label>
            Category
            <select>
                <option value="all">All categories</option>
            </select>
        </label>

        <button type="button">
            Reset filters
        </button>

        <p role="status"></p>
    `;

    menu.before(controls);

    const search = controls.querySelector("input");

    const category = controls.querySelector("select");

    const reset = controls.querySelector("button");

    const status = controls.querySelector('[role="status"]');

    // Automatically populate category dropdown
    categories.forEach(name => {

        const option = document.createElement("option");

        option.value = name;

        option.textContent = name;

        category.append(option);
    });

    // Filter individual menu items
    function filterMenu() {

        const query = search.value.trim().toLowerCase();

        let count = 0;

        sections.forEach(section => {

            // Check selected category
            const matchesCategory =
                category.value === "all" ||
                section.dataset.category === category.value;

            const heading = section
                .querySelector("h2")
                .textContent
                .toLowerCase();

            let visibleItems = 0;

            section.querySelectorAll(".menu-item")
                .forEach(item => {

                    // Search names, prices and descriptions
                    const matchesSearch =
                        item.textContent
                            .toLowerCase()
                            .includes(query) ||
                        heading.includes(query);

                    const visible =
                        matchesCategory && matchesSearch;

                    // Hide items that do not match
                    item.hidden = !visible;

                    if (visible) {
                        visibleItems++;
                    }
                });

            // Hide sections with no matching dishes
            section.hidden = visibleItems === 0;

            count += visibleItems;
        });

        // Display number of matching dishes
        status.textContent = count
            ? `${count} menu items found.`
            : "No matching dishes. Try another search.";
    }

    // Search as the customer types
    search.addEventListener("input", filterMenu);

    // Filter when the category changes
    category.addEventListener("change", filterMenu);

    // Reset all search filters
    reset.addEventListener("click", () => {

        search.value = "";

        category.value = "all";

        filterMenu();
    });

    filterMenu();
}


/* =====================================================
   5. RESTAURANT HOURS INDICATOR
   Displays open or closed based on Pacific Time
   ===================================================== */

function setupHours() {

    const info = document.querySelector("#contact-info");

    // Only run on the contact page
    if (!info) return;

    const status = document.createElement("p");

    status.style.fontWeight = "bold";

    // Locate the Hours heading
    const hoursHeading = [
        ...info.querySelectorAll("h3")
    ].find(h => h.textContent.trim() === "Hours");

    if (!hoursHeading) return;

    hoursHeading.after(status);

    function updateHours() {

        // Obtain current time in San Diego
        const parts = new Intl.DateTimeFormat("en-US", {

            timeZone: "America/Los_Angeles",
            weekday: "short",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"

        }).formatToParts(new Date());

        const get = type =>
            parts.find(part => part.type === type).value;

        // Convert current time into minutes
        const minutes =
            Number(get("hour")) * 60 +
            Number(get("minute"));

        /*
            Restaurant's listed hours:

            Monday - Saturday: 7 AM - 2 PM
            Sunday: Closed

            7 AM = 420 minutes
            2 PM = 840 minutes
        */

        const open =
            get("weekday") !== "Sun" &&
            minutes >= 420 &&
            minutes < 840;

        // Display restaurant status
        status.textContent =
            (open ? "Open" : "Closed") +
            " — based on demo hours; call to confirm.";

        // Green when open, red when closed
        status.style.color = open
            ? "#246b35"
            : "#a12626";
    }

    // Display status immediately
    updateHours();

    // Refresh status every 60 seconds
    setInterval(updateHours, 60000);
}


/* =====================================================
   6. RESERVATION AND PICKUP REQUESTS
   Prepare a text message for the restaurant to confirm
   ===================================================== */

function setupRequestForms() {

    const forms = document.querySelectorAll("[data-request-form]");

    if (!forms.length) return;

    const pickupCart = setupPickupMenu();

    // Prevent selecting a date or time in the past.
    const now = new Date();
    const localNow = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

    forms.forEach(form => {

        const dateTime = form.querySelector('[name="datetime"]');

        if (dateTime) dateTime.min = localNow;

        form.addEventListener("submit", event => {

            event.preventDefault();

            if (!form.reportValidity()) return;

            const values = new FormData(form);
            const type = form.dataset.requestForm;
            const scheduled = new Date(values.get("datetime"));
            const when = new Intl.DateTimeFormat("en-US", {
                dateStyle: "medium",
                timeStyle: "short"
            }).format(scheduled);

            let message;

            if (type === "reservation") {
                message = [
                    "Hi Lemon Grove Cafe, I'd like to request a reservation.",
                    `Seating: ${values.get("seating")}`,
                    `Party size: ${values.get("partySize")}`,
                    `Date and time: ${when}`,
                    values.get("occasion")
                        ? `Special occasion: ${values.get("occasion")}`
                        : ""
                ].filter(Boolean).join("\n");
            } else {
                message = [
                    "Hi Lemon Grove Cafe, I'd like to request a pickup order.",
                    `Name: ${values.get("customerName")}`,
                    `Pickup date and time: ${when}`,
                    "Order:",
                    ...pickupCart.map(item => `${item.quantity} x ${item.name}`)
                ].join("\n");

                if (!pickupCart.length) {
                    const status = form.querySelector(".form-status");
                    if (status) status.textContent = "Add at least one dish to your order before sending.";
                    form.querySelector('[name="menuSearch"]')?.focus();
                    return;
                }
            }

            const status = form.querySelector(".form-status");

            if (status) {
                status.textContent =
                    "Opening a text message to the cafe. Please send it, then wait for confirmation.";
            }

            // No booking or checkout backend is connected; the customer
            // reviews and sends this request from their messaging app.
            window.location.href =
                `sms:+16196441031?body=${encodeURIComponent(message)}`;
        });
    });
}


function setupPickupMenu() {

    const form = document.querySelector('[data-request-form="pickup"]');

    if (!form) return [];

    const categorySelect = form.querySelector('[name="menuCategory"]');
    const searchInput = form.querySelector('[name="menuSearch"]');
    const results = form.querySelector(".dish-results");
    const resultsStatus = form.querySelector(".dish-results-status");
    const cartList = form.querySelector(".pickup-cart-items");
    const cart = [];

    // Used if the site is opened directly from disk and the browser blocks fetch.
    const fallbackDishes = [
        ["Breakfast", "Chorizo Omelette", "$16.95"],
        ["Breakfast", "Greek Omelette", "$16.95"],
        ["Breakfast", "Huevos Rancheros", "$13.25"],
        ["Breakfast", "Breakfast Burrito", "$9.95"],
        ["Breakfast", "Waffle Special", "$14.95"],
        ["Appetizers", "Beef Nachos Supreme", "$9.95"],
        ["Appetizers", "Greek Combo Appetizer", "$13.25"],
        ["Appetizers", "Hummus and Pita", "$10.95"],
        ["Soups & Salads", "Greek Salad", "$15.75"],
        ["Soups & Salads", "Chicken Caesar Salad", "$16.75"],
        ["Greek Delights", "Chicken Souvlaki", "$17.95"],
        ["Greek Delights", "Gyro Plate", "$17.25"],
        ["Greek Delights", "Falafel Plate", "$16.25"],
        ["Mexican Food", "Carne Asada Tacos (3)", "$11.25"],
        ["Mexican Food", "Carne Asada Burrito", "$11.95"],
        ["Mexican Food", "Chicken Fajitas Plate", "$17.95"],
        ["American Food", "Country Fried Steak Entree", "$17.95"],
        ["American Food", "The Ultimate Club Sandwich", "$10.75"],
        ["American Food", "1/3 Bacon Cheese Burger", "$9.95"],
        ["Children's Menu", "Chicken Tender with Fries", "$9.95"],
        ["Children's Menu", "Grilled Cheese with Fries", "$9.25"],
        ["Senior Menu", "Sr. Dos - Eggs Combo", "$13.95"],
        ["Side Orders", "French Fries", "$4.25"],
        ["Desserts", "Cheese Cake", "$4.25"],
        ["Beverages", "Regular Coffee", "$3.50"]
    ].map(([category, name, price]) => ({ category, name, price }));

    let dishes = fallbackDishes;

    function renderCategories() {

        const selected = categorySelect.value;
        const categories = [...new Set(dishes.map(dish => dish.category))];

        categorySelect.replaceChildren(
            new Option("All categories", "all"),
            ...categories.map(name => new Option(name, name))
        );

        categorySelect.value = categories.includes(selected)
            ? selected
            : "all";
    }

    function renderResults() {

        const query = searchInput.value.trim().toLowerCase();
        const category = categorySelect.value;
        const matches = dishes.filter(dish =>
            (category === "all" || dish.category === category) &&
            `${dish.name} ${dish.category}`.toLowerCase().includes(query)
        ).slice(0, 40);

        results.replaceChildren();

        matches.forEach(dish => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "dish-result";

            const name = document.createElement("span");
            name.textContent = dish.name;

            const details = document.createElement("small");
            details.textContent = `${dish.category} · ${dish.price}`;

            button.append(name, details);
            button.addEventListener("click", () => addDish(dish));
            results.append(button);
        });

        resultsStatus.textContent = matches.length
            ? `${matches.length} dish${matches.length === 1 ? "" : "es"} available. Select a dish to add it.`
            : "No matching dishes. Try another search or category.";
    }

    function renderCart() {

        cartList.replaceChildren();

        cart.forEach((item, index) => {
            const row = document.createElement("li");
            const label = document.createElement("span");
            label.textContent = `${item.quantity} × ${item.name}`;

            const controls = document.createElement("div");
            controls.className = "cart-controls";

            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.textContent = "+";
            addButton.setAttribute("aria-label", `Add one ${item.name}`);
            addButton.addEventListener("click", () => {
                item.quantity++;
                renderCart();
            });

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "−";
            removeButton.setAttribute("aria-label", `Remove one ${item.name}`);
            removeButton.addEventListener("click", () => {
                item.quantity--;
                if (item.quantity <= 0) cart.splice(index, 1);
                renderCart();
            });

            controls.append(addButton, removeButton);
            row.append(label, controls);
            cartList.append(row);
        });
    }

    function addDish(dish) {

        const existing = cart.find(item => item.name === dish.name);

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ ...dish, quantity: 1 });
        }

        renderCart();
    }

    categorySelect.addEventListener("change", renderResults);
    searchInput.addEventListener("input", renderResults);
    renderCategories();
    renderResults();

    // Reuse menu.html as the source of truth for all dish names and categories.
    fetch("menu.html")
        .then(response => {
            if (!response.ok) throw new Error("Menu could not be loaded");
            return response.text();
        })
        .then(markup => {
            const menuDocument = new DOMParser().parseFromString(markup, "text/html");
            const menuSections = [...menuDocument.querySelectorAll(".menu-section")];
            const menuDishes = menuSections.flatMap(section =>
                [...section.querySelectorAll(".menu-item")].map(item => ({
                    category: section.dataset.category || "Menu",
                    name: item.querySelector(".menu-line span")?.textContent.trim(),
                    price: item.querySelector(".menu-line strong")?.textContent.trim() || ""
                })).filter(dish => dish.name)
            );

            if (menuDishes.length) dishes = menuDishes;
            renderCategories();
            renderResults();
        })
        .catch(() => {
            resultsStatus.textContent =
                "Showing popular dishes. Browse the full menu for all options.";
        });

    return cart;
}


/* =====================================================
   7. ACADEMIC PROJECT DISCLAIMER
   Clarifies that this is an unofficial website
   ===================================================== */

function addDisclaimer() {

    let footer = document.querySelector("footer");

    // Create a footer if the page does not have one
    if (!footer) {

        footer = document.createElement("footer");

        document.body.append(footer);
    }

    // Create disclaimer paragraph
    const note = document.createElement("p");

    // note.textContent =
    //     "Academic website redesign project — " +
    //     "not the official Lemon Grove Cafe website.";

    note.style.cssText = `
        text-align: center;
        padding: 12px;
        font-size: 0.9rem;
    `;

    footer.append(note);
}


/* =====================================================
   END OF JAVASCRIPT FILE
   ===================================================== */
