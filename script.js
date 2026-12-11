const perfumes = [
    { id: "black-friday", type: "sweet" }, { id: "element", type: "fresh" }, { id: "rose-quartz", type: "floral" }, { id: "cybele", type: "woody" },
    { id: "club-de-nuit", type: "floral" }, { id: "storm", type: "woody" }, { id: "olympea", type: "sweet" }, { id: "arabian-night", type: "woody" },
    { id: "zenith", type: "woody" }, { id: "sauvage-dior", type: "fresh" }, { id: "majestic", type: "woody" },
    { id: "french-essence", type: "floral" }, { id: "miss-dior", type: "floral" }, { id: "sunset-in-paris", type: "sweet" }, { id: "versace", type: "fresh" }, { id: "the-souq", type: "woody" },
    { id: "you", type: "sweet" }, { id: "creed", type: "woody" }, { id: "shakira", type: "fresh" }, { id: "midnight-dream", type: "sweet" }, { id: "eternity", type: "fresh" }
];
const prices = {
    "black-friday": { box: 420, decant: 65 },
    "element": { box: 250, decant: null },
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
const LIA_WHATSAPP = "233532812409";
function showGreeting() {
    const hour = new Date().getHours();
    let hello = "Good evening";
    if (hour < 12) { hello = "Good morning"; } else if (hour < 17) { hello = "Good afternoon"; }
    const name = localStorage.getItem("liaName");
    document.getElementById("greeting").textContent = hello + (name ? ", " + name : "") + "!";
}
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
const perfumeNames = {
    "black-friday": "Black Friday", "element": "Element", "rose-quartz": "Rose Quartz", "cybele": "Cybele Black Intense",
    "club-de-nuit": "Club de Nuit Woman", "storm": "Storm Elixir Tonight", "olympea": "Olympea", "arabian-night": "Arabian Night",
    "zenith": "Zenith", "sauvage-dior": "Sauvage Dior", "majestic": "Majestic", "french-essence": "French Essence",
    "miss-dior": "Miss Dior", "sunset-in-paris": "Sunset in Paris", "versace": "Versace", "the-souq": "The Souq",
    "you": "You", "creed": "Creed", "shakira": "Shakira", "midnight-dream": "Midnight Dream", "eternity": "Eternity"
};

const vibeInfo = {
    vanilla: { label: "Sweet Vanilla & Caramel", type: "sweet" },
    oud: { label: "Rich Arabian Oud & Woods", type: "woody" },
    floral: { label: "Soft Rose & Floral", type: "floral" },
    citrus: { label: "Fresh Citrus & Clean", type: "fresh" }
};

function loadProfile() {
    try {
        return JSON.parse(localStorage.getItem("liaProfile"));
    } catch (error) {
        return null;
    }
}

function fillOrderFormFromProfile() {
    const profile = loadProfile();
    if (!profile) { return; }
    document.getElementById("name").value = profile.name || "";
    document.getElementById("number").value = profile.phone || "";
    document.getElementById("residency").value = profile.area || "";
    for (const vibe of profile.vibes || []) {
        const box = document.getElementById(vibe);
        if (box) { box.checked = true; }
    }
}

function renderProfileCard(profile) {
    const card = document.getElementById("profile-card");
    card.textContent = "";
    if (!profile) {
        card.textContent = "Nothing saved yet. Fill in the form above and click Save My Profile.";
        return;
    }
    const list = document.createElement("ul");
    const rows = [
        ["Name", profile.name],
        ["WhatsApp / Phone", profile.phone],
        ["Delivery area", profile.area],
        ["Scent vibes", profile.vibes.length ? profile.vibes.map(v => vibeInfo[v].label).join(", ") : "None picked yet"]
    ];
    for (const row of rows) {
        const item = document.createElement("li");
        const label = document.createElement("strong");
        label.textContent = row[0] + ": ";
        item.append(label, row[1]);
        list.append(item);
    }
    card.append(list);
}

function renderRecommendations(profile) {
    const box = document.getElementById("recommendations");
    box.textContent = "";
    if (!profile || profile.vibes.length === 0) {
        box.textContent = "Save your profile and tick a few scent vibes, and Lia's picks for you will show up here.";
        return;
    }
    const picks = [];
    for (const vibe of profile.vibes) {
        const matches = perfumes.filter(p => p.type === vibeInfo[vibe].type && !picks.includes(p.id));
        picks.push(...matches.slice(0, 3).map(p => p.id));
    }
    const intro = document.createElement("p");
    intro.textContent = "Based on the vibes you love, you might enjoy these:";
    const list = document.createElement("ul");
    for (const id of picks.slice(0, 8)) {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = "products.html#" + id;
        link.textContent = perfumeNames[id];
        item.append(link);
        list.append(item);
    }
    box.append(intro, list);
}

const profileForm = document.getElementById("profile-form");
if (profileForm) {
    const message = document.getElementById("profile-message");
    const saved = loadProfile();

    if (saved) {
        document.getElementById("profile-name").value = saved.name;
        document.getElementById("profile-phone").value = saved.phone;
        document.getElementById("profile-area").value = saved.area;
        for (const box of profileForm.querySelectorAll('input[name="vibes"]')) {
            box.checked = saved.vibes.includes(box.value);
        }
    }
    renderProfileCard(saved);
    renderRecommendations(saved);

    profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("profile-name").value.trim();
        const phone = document.getElementById("profile-phone").value.trim();
        const area = document.getElementById("profile-area").value.trim();
        const checks = [
            { error: "profile-name-error", ok: name.length >= 3, text: "Please enter your full name." },
            { error: "profile-phone-error", ok: phone.replace(/\D/g, "").length >= 10, text: "Please enter a valid phone number." },
            { error: "profile-area-error", ok: area !== "", text: "Please tell us your hall, hostel or area." }
        ];
        let allGood = true;
        for (const check of checks) {
            document.getElementById(check.error).textContent = check.ok ? "" : check.text;
            if (!check.ok) { allGood = false; }
        }
        if (!allGood) {
            message.textContent = "Please fix the highlighted fields and try again.";
            return;
        }
        const vibes = [...profileForm.querySelectorAll('input[name="vibes"]:checked')].map(box => box.value);
        const profile = { name: name, phone: phone, area: area, vibes: vibes };
        localStorage.setItem("liaProfile", JSON.stringify(profile));
        localStorage.setItem("liaName", name.split(" ")[0]);
        showGreeting();
        renderProfileCard(profile);
        renderRecommendations(profile);
        message.textContent = "Saved, " + name.split(" ")[0] + "! We'll remember you next time, and your details will be ready on the order form.";
    });

    document.getElementById("clear-profile").addEventListener("click", function () {
        localStorage.removeItem("liaProfile");
        localStorage.removeItem("liaName");
        profileForm.reset();
        for (const id of ["profile-name-error", "profile-phone-error", "profile-area-error"]) {
            document.getElementById(id).textContent = "";
        }
        showGreeting();
        renderProfileCard(null);
        renderRecommendations(null);
        message.textContent = "Your profile has been cleared.";
    });
}

const orderForm = document.getElementById("order-form");
if (orderForm) {
    fillOrderFormFromProfile();
    const perfumeSelect = document.getElementById("perfume");
    const sizeSelect = document.getElementById("bottlesize");
    const estimate = document.getElementById("estimate");
    const summary = document.getElementById("order-summary");
    const defaultEstimate = "Pick a perfume and a bottle size to see an estimated price.";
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
        const opened = window.open(url, "_blank");
        if (!opened) { window.location.href = url; }
    });
}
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
showGreeting();
if (document.getElementById("weather-text")) { showWeather(); }
