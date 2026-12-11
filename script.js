const perfumes = [
    { id: "black-friday", type: "sweet" }, { id: "element", type: "fresh" }, { id: "rose-quartz", type: "floral" }, { id: "cybele", type: "woody" },
    { id: "club-de-nuit", type: "floral" }, { id: "storm", type: "woody" }, { id: "olympea", type: "sweet" }, { id: "arabian-night", type: "woody" },
    { id: "zenith", type: "woody" }, { id: "sauvage-dior", type: "fresh" }, { id: "majestic", type: "woody" },
    { id: "french-essence", type: "floral" }, { id: "miss-dior", type: "floral" }, { id: "sunset-in-paris", type: "sweet" }, { id: "versace", type: "fresh" }, { id: "the-souq", type: "woody" },
    { id: "you", type: "sweet" }, { id: "creed", type: "woody" }, { id: "shakira", type: "fresh" }, { id: "midnight-dream", type: "sweet" }, { id: "eternity", type: "fresh" }
];

// Prices from my shop page (in GH₵). "box" is the full 100ml bottle, "decant" is the small 10ml one
const prices = {
    "black-friday": { box: 420, decant: 65 },
    "element": { box: 250, decant: null },          // Element only comes as a promo pack, so no decant for it
    "rose-quartz": { box: 310, decant: 50 },
    "cybele": { box: 290, decant: 50 },
    "club-de-nuit": { box: 450, decant: 70 },
    "storm": { box: 280, decant: 50 },
    "olympea": { box: 380, decant: 60 },
    "arabian-night": { box: 300, decant: 50 },
    "zenith": { box: 350, decant: 55 },
    "sauvage-dior": { box: 520, decant: 80 },
    "majestic": { box: 280, decant: 50 },
    "french-essence": { box: 330, decant: 55 },
    "miss-dior": { box: 480, decant: 75 },
    "sunset-in-paris": { box: 320, decant: 50 },
    "versace": { box: 400, decant: 65 },
    "the-souq": { box: 300, decant: 50 },
    "you": { box: 460, decant: 70 },
    "creed": { box: 550, decant: 85 },
    "shakira": { box: 260, decant: 45 },
    "midnight-dream": { box: 310, decant: 50 },
    "eternity": { box: 360, decant: 55 }
};

// Lia's WhatsApp number. No + or spaces, that's just how wa.me wants it
const LIA_WHATSAPP = "233532812409";

// Says good morning/afternoon/evening, and adds the visitor's name if we saved it before
function showGreeting() {
    const hour = new Date().getHours();
    let hello = "Good evening";
    if (hour < 12) { hello = "Good morning"; } else if (hour < 17) { hello = "Good afternoon"; }
    const name = localStorage.getItem("liaName");
    document.getElementById("greeting").textContent = hello + (name ? ", " + name : "") + "!";
}
// Checks the weather in Cape Coast and suggests a scent to match
async function showWeather() {
    const box = document.getElementById("weather-text");
    try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=5.1053&longitude=-1.2466&current_weather=true");
        const temp = (await response.json()).current_weather.temperature;
        const advice = temp >= 28 ? "It is hot, so go for something fresh and light." : "A warm vanilla or amber scent will feel cozy today.";
        box.textContent = "Cape Coast right now: " + temp + "°C. " + advice;
    } catch (error) {
        box.textContent = "Could not load the weather. Try again later!";
    }
}

// Profile page: save the visitor's name so the site remembers them next time
const nameForm = document.getElementById("name-form");
if (nameForm) {
    const input = document.getElementById("visitor-name");
    input.value = localStorage.getItem("liaName") || "";
    nameForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const ok = input.value.trim() !== "";
        if (ok) { localStorage.setItem("liaName", input.value.trim()); showGreeting(); }
        document.getElementById("profile-message").textContent = ok ? "Saved! We will remember you next time." : "Please type your name first.";
    });
}

// Order form (home page)
const orderForm = document.getElementById("order-form");
if (orderForm) {
    const perfumeSelect = document.getElementById("perfume");
    const sizeSelect = document.getElementById("bottlesize");
    const estimate = document.getElementById("estimate");
    const summary = document.getElementById("order-summary");
    const defaultEstimate = "Pick a perfume and a bottle size to see an estimated price.";

    // Figures out the price from the perfume and size they picked.
    // If we don't have an exact price, it just says Lia will confirm
    function getPrice() {
        const p = prices[perfumeSelect.value];
        const size = sizeSelect.value;
        if (!p || !size) { return { text: defaultEstimate, amount: null }; }
        if (size === "10ml-oil") {
            return { text: "10ml pure oil roll-ons start from about GH₵ 65.00. Lia will confirm the exact price.", amount: null };
        }
        if (size === "10ml-decant") {
            if (p.decant === null) { return { text: "This perfume is sold as a full promo pack only (GH₵ " + p.box + ".00).", amount: null }; }
            return { text: "Estimated price: GH₵ " + p.decant + ".00", amount: p.decant };
        }
        if (size === "100ml-edp") {
            return { text: "Estimated price: GH₵ " + p.box + ".00", amount: p.box };
        }
        return { text: "Lia will confirm the price for this size on WhatsApp.", amount: null };
    }
    function updateEstimate() { estimate.textContent = getPrice().text; }
    perfumeSelect.addEventListener("change", updateEstimate);
    sizeSelect.addEventListener("change", updateEstimate);

    document.getElementById("budget").addEventListener("input", function () { document.getElementById("budget-output").textContent = "GH₵ " + this.value; });

    orderForm.addEventListener("submit", function (event) {
        event.preventDefault();
        // Check every field, and show a friendly error under the ones that are wrong
        const checks = [
            { error: "name-error", ok: document.getElementById("name").value.trim().length >= 3, text: "Please enter your full name." },
            { error: "number-error", ok: document.getElementById("number").value.replace(/\D/g, "").length >= 10, text: "Please enter a valid phone number." },
            { error: "email-error", ok: document.getElementById("email").value.includes("@"), text: "Please enter a valid email address." },
            { error: "residency-error", ok: document.getElementById("residency").value.trim() !== "", text: "Please tell us where to deliver." },
            { error: "perfume-error", ok: perfumeSelect.value !== "", text: "Please pick a perfume." },
            { error: "bottlesize-error", ok: sizeSelect.value !== "", text: "Please pick a bottle size." },
            { error: "target-error", ok: orderForm.querySelector('input[name="target"]:checked') !== null, text: "Please choose who the scent is for." }
        ];
        let allGood = true;
        for (const check of checks) {
            document.getElementById(check.error).textContent = check.ok ? "" : check.text;
            if (!check.ok) { allGood = false; }
        }

        if (!allGood) {
            summary.textContent = "Please fix the highlighted fields and try again.";
            return;
        }

        const get = id => document.getElementById(id).value.trim();
        const firstName = get("name").split(" ")[0];
        const target = orderForm.querySelector('input[name="target"]:checked').value;
        const vibes = [...orderForm.querySelectorAll('input[name="notes"]:checked')].map(c => c.value).join(", ") || "none";
        const price = getPrice();

        const message =
            "Hi Lia, I'd like to place an order!\n\n" +
            "Name: " + get("name") + "\n" +
            "Phone: " + get("number") + "\n" +
            "Email: " + get("email") + "\n" +
            "Delivery: " + get("residency") + "\n" +
            "Delivery date: " + (get("date") || "not specified") + "\n\n" +
            "Perfume: " + perfumeSelect.options[perfumeSelect.selectedIndex].text + "\n" +
            "Size: " + sizeSelect.options[sizeSelect.selectedIndex].text + "\n" +
            (price.amount ? "Estimated price: GH₵ " + price.amount + ".00\n" : "") +
            "For: " + target + "\n" +
            "Scent vibes: " + vibes + "\n" +
            "Budget: GH₵ " + get("budget") + "\n" +
            "Note: " + (get("ordernote") || "none");

        const url = "https://wa.me/" + LIA_WHATSAPP + "?text=" + encodeURIComponent(message);

        localStorage.setItem("liaName", firstName);
        showGreeting();
        summary.textContent = "Thank you, " + firstName + "! Opening WhatsApp so you can send your order to Lia...";
        orderForm.reset();
        document.getElementById("budget-output").textContent = "GH₵ 250";
        estimate.textContent = defaultEstimate;

        // Open WhatsApp in a new tab. Some phones block that, so if it fails we just use the same tab
        const opened = window.open(url, "_blank");
        if (!opened) { window.location.href = url; }
    });
}

// Shop page: search box and scent filter buttons
const search = document.getElementById("search");
let activeType = "all";
function filterShelf() {
    for (const perfume of perfumes) {
        const matches = document.getElementById(perfume.id).textContent.toLowerCase().includes(search.value.trim().toLowerCase());
        document.getElementById(perfume.id).hidden = !(matches && (activeType === "all" || perfume.type === activeType));
    }
    document.getElementById("no-results").hidden = document.querySelectorAll("article:not([hidden])").length > 0;
}
if (search) {
    search.addEventListener("input", filterShelf);
    for (const button of document.querySelectorAll(".filter-btn")) {
        button.addEventListener("click", function () {
            activeType = button.dataset.type;
            document.querySelector(".filter-btn.active").classList.remove("active");
            button.classList.add("active");
            filterShelf();
        });
    }
}

// Run these as soon as the page loads
showGreeting();
if (document.getElementById("weather-text")) { showWeather(); }
