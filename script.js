const perfumes = [
    ["black-friday", "Black Friday", "sweet", 420, 65], ["element", "Element", "fresh", 250, null], ["rose-quartz", "Rose Quartz", "floral", 310, 50], ["cybele", "Cybele Black Intense", "woody", 290, 50],
    ["club-de-nuit", "Club de Nuit Woman", "floral", 450, 70], ["storm", "Storm Elixir Tonight", "woody", 280, 50], ["olympea", "Olympea", "sweet", 380, 60], ["arabian-night", "Arabian Night", "woody", 300, 50],
    ["zenith", "Zenith", "woody", 350, 55], ["sauvage-dior", "Sauvage Dior", "fresh", 520, 80], ["majestic", "Majestic", "woody", 280, 50], ["french-essence", "French Essence", "floral", 330, 55],
    ["miss-dior", "Miss Dior", "floral", 480, 75], ["sunset-in-paris", "Sunset in Paris", "sweet", 320, 50], ["versace", "Versace", "fresh", 400, 65], ["the-souq", "The Souq", "woody", 300, 50],
    ["you", "You", "sweet", 460, 70], ["creed", "Creed", "woody", 550, 85], ["shakira", "Shakira", "fresh", 260, 45], ["midnight-dream", "Midnight Dream", "sweet", 310, 50], ["eternity", "Eternity", "fresh", 360, 55]
].map(([id, name, type, boxPrice, decantPrice]) => ({ id, name, type, boxPrice, decantPrice }));
const scentVibes = { vanilla: ["Sweet Vanilla & Caramel", "sweet"], oud: ["Rich Arabian Oud & Woods", "woody"], floral: ["Soft Rose & Floral", "floral"], citrus: ["Fresh Citrus & Clean", "fresh"] };
const LIA_WHATSAPP_NUMBER = "233532812409";
const SHOP = { open: 8, close: 20, cutoff: 15, refillDiscount: 0.15 };
const store = { get: (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }, set: (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { } } };
const toast = text => { const note = makeElement("div", text, { className: "toast", role: "status" }); document.body.append(note); setTimeout(() => note.classList.add("show"), 20); setTimeout(() => note.remove(), 3400); };
const byId = id => document.getElementById(id);
const countDigits = id => byId(id).value.replace(/\D/g, "").length;
const makeElement = (tag, text, extras) => Object.assign(document.createElement(tag), { textContent: text }, extras);
const getSavedProfile = () => { try { return JSON.parse(localStorage.getItem("liaProfile")); } catch (error) { return null; } };
const checkFields = checks => checks.map(([errorId, isValid, errorText]) => { byId(errorId).textContent = isValid ? "" : errorText; return isValid; }).every(Boolean);
const addList = (parent, rows) => parent.append(rows.reduce((list, row) => { const item = makeElement("li"); item.append(...row); list.append(item); return list; }, makeElement("ul")));

function showGreeting() {
    const hour = new Date().getHours(), savedName = localStorage.getItem("liaName");
    byId("greeting").textContent = (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening") + (savedName ? ", " + savedName : "") + "!";
}
function showWeather() {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=5.1053&longitude=-1.2466&current_weather=true").then(response => response.json()).then(data => {
        const temperature = data.current_weather.temperature;
        byId("weather-text").textContent = "Cape Coast right now: " + temperature + "°C. " + (temperature >= 28 ? "It is hot, so go for something fresh and light." : "A warm vanilla or amber scent will feel cozy today.");
    }).catch(() => { byId("weather-text").textContent = "Could not load the weather. Try again later!"; });
}
function showProfile(profile) {
    const profileCard = byId("profile-card"), picksBox = byId("recommendations"), picks = [];
    profileCard.textContent = profile ? "" : "Nothing saved yet. Fill in the form above and click Save My Profile.";
    picksBox.textContent = profile && profile.vibes.length ? "" : "Save your profile and tick a few scent vibes, and Lia's picks for you will show up here.";
    if (profile) { addList(profileCard, [["Name", profile.name], ["WhatsApp / Phone", profile.phone], ["Delivery area", profile.area], ["Scent vibes", profile.vibes.length ? profile.vibes.map(vibe => scentVibes[vibe][0]).join(", ") : "None picked yet"]].map(([label, value]) => [makeElement("strong", label + ": "), value])); }
    if (picksBox.textContent) { return; }
    for (const vibe of profile.vibes) { picks.push(...perfumes.filter(perfume => perfume.type === scentVibes[vibe][1] && !picks.includes(perfume)).slice(0, 3)); }
    picksBox.append(makeElement("p", "Based on the vibes you love, you might enjoy these:"));
    addList(picksBox, picks.slice(0, 8).map(perfume => [makeElement("a", perfume.name, { href: "products.html#" + perfume.id })]));
}

function refreshProfile(profile) {
    showProfile(profile);
    const saved = store.get("liaFavorites", []).filter(id => perfumes.some(perfume => perfume.id === id));
    if (saved.length) { byId("profile-card").append(makeElement("p", "♥ Your saved perfumes:")); addList(byId("profile-card"), saved.map(id => [makeElement("a", perfumes.find(perfume => perfume.id === id).name, { href: "products.html#" + id })])); }
}

if (byId("profile-form")) {
    const profileForm = byId("profile-form"), statusMessage = byId("profile-message"), savedProfile = getSavedProfile(), vibeBoxes = profileForm.querySelectorAll('input[name="vibes"]'), profileFields = ["name", "phone", "area"];
    if (savedProfile) { profileFields.forEach(field => { byId("profile-" + field).value = savedProfile[field]; }); vibeBoxes.forEach(checkbox => { checkbox.checked = savedProfile.vibes.includes(checkbox.value); }); }
    refreshProfile(savedProfile);
    profileForm.addEventListener("submit", event => {
        event.preventDefault();
        const [name, phone, area] = profileFields.map(field => byId("profile-" + field).value.trim()), firstName = name.split(" ")[0];
        const allGood = checkFields([["profile-name-error", name.length >= 3, "Please enter your full name."], ["profile-phone-error", countDigits("profile-phone") >= 10, "Please enter a valid phone number."], ["profile-area-error", area !== "", "Please tell us your hall, hostel or area."]]);
        if (!allGood) { statusMessage.textContent = "Please fix the highlighted fields and try again."; return; }
        const profile = { name, phone, area, vibes: [...vibeBoxes].filter(checkbox => checkbox.checked).map(checkbox => checkbox.value) };
        localStorage.setItem("liaProfile", JSON.stringify(profile)); localStorage.setItem("liaName", firstName);
        showGreeting(); refreshProfile(profile); statusMessage.textContent = "Saved, " + firstName + "! We'll remember you next time, and your details will be ready on the order form.";
    });
    byId("clear-profile").addEventListener("click", () => {
        localStorage.removeItem("liaProfile"); localStorage.removeItem("liaName"); profileForm.reset();
        checkFields(profileFields.map(field => ["profile-" + field + "-error", true, ""])); showGreeting(); refreshProfile(null); statusMessage.textContent = "Your profile has been cleared.";
    });
}

if (byId("order-form")) {
    const orderForm = byId("order-form"), perfumeSelect = byId("perfume"), sizeSelect = byId("bottlesize"), orderStatus = byId("order-summary"), savedProfile = getSavedProfile();
    const defaultEstimate = "Pick a perfume and a bottle size to see an estimated price.", valueOf = id => byId(id).value.trim();
    const draftFields = ["name", "number", "email", "residency", "date", "ordernote"], draft = store.get("liaDraft", {});
    draftFields.forEach(id => { byId(id).value = draft[id] || ""; });
    if (savedProfile) { byId("name").value ||= savedProfile.name; byId("number").value ||= savedProfile.phone; byId("residency").value ||= savedProfile.area; savedProfile.vibes.forEach(vibe => { byId(vibe).checked = true; }); }
    orderForm.addEventListener("input", () => store.set("liaDraft", Object.fromEntries(draftFields.map(id => [id, byId(id).value]))));
    const workOutPrice = () => {
        const chosen = perfumes.find(perfume => perfume.id === perfumeSelect.value), size = sizeSelect.value, price = chosen && (size === "10ml-decant" ? chosen.decantPrice : size === "100ml-edp" ? chosen.boxPrice : null);
        if (!chosen || !size) { return { text: defaultEstimate }; }
        if (size === "10ml-oil") { return { text: "10ml pure oil roll-ons start from about GH₵ 65.00. Lia will confirm the exact price." }; }
        if (size === "10ml-decant" && chosen.decantPrice === null) { return { text: "This perfume is sold as a full promo pack only (GH₵ " + chosen.boxPrice + ".00)." }; }
        return price ? { text: "Estimated price: GH₵ " + price + ".00", price } : { text: "Lia will confirm the price for this size on WhatsApp." };
    };
    const updatePriceEstimate = () => { byId("estimate").textContent = workOutPrice().text; }; [perfumeSelect, sizeSelect].forEach(select => select.addEventListener("change", updatePriceEstimate));
    byId("budget").addEventListener("input", event => { byId("budget-output").textContent = "GH₵ " + event.target.value; });
    const cart = [], cartBox = makeElement("div", "", { id: "cart" }), refill = makeElement("input", "", { type: "checkbox", id: "refill" });
    const refillLabel = makeElement("label", " I'm bringing an empty Lia's bottle (15% off)", { htmlFor: "refill", className: "refill" }), addButton = makeElement("button", "+ Add this perfume to my order", { type: "button", className: "add-btn" });
    refillLabel.prepend(refill); byId("estimate").after(addButton, cartBox, refillLabel);
    const currentItem = () => { const chosen = perfumes.find(perfume => perfume.id === perfumeSelect.value); return chosen && sizeSelect.value ? { name: chosen.name, size: sizeSelect.options[sizeSelect.selectedIndex].text, price: workOutPrice().price ?? null } : null; };
    const totals = items => { const subtotal = items.reduce((sum, item) => sum + (item.price ?? 0), 0); return { subtotal, due: refill.checked ? subtotal * (1 - SHOP.refillDiscount) : subtotal }; };
    const renderCart = () => {
        const rows = cart.map((item, index) => { const row = makeElement("div", "", { className: "cart-item" }); row.append(makeElement("span", item.name + " · " + item.size + (item.price ? " · GH₵ " + item.price + ".00" : " · price on request")), makeElement("button", "✕", { type: "button", ariaLabel: "Remove " + item.name, onclick: () => { cart.splice(index, 1); renderCart(); } })); return row; });
        const { subtotal, due } = totals(cart);
        cartBox.replaceChildren(...rows, ...(subtotal ? [makeElement("p", "Total: GH₵ " + due.toFixed(2) + (refill.checked ? " (15% refill discount applied)" : ""), { className: "cart-total" })] : []));
    };
    refill.addEventListener("change", renderCart);
    addButton.addEventListener("click", () => {
        const item = currentItem();
        if (!item) { toast("Pick a perfume and a bottle size first."); return; }
        cart.push(item); renderCart(); toast(item.name + " added to your order."); perfumeSelect.value = sizeSelect.value = ""; updatePriceEstimate();
    });
    orderForm.addEventListener("submit", event => {
        event.preventDefault();
        const items = [...cart, ...(currentItem() ? [currentItem()] : [])], scentFor = orderForm.querySelector('input[name="target"]:checked');
        const allGood = checkFields([["name-error", valueOf("name").length >= 3, "Please enter your full name."], ["number-error", countDigits("number") >= 10, "Please enter a valid phone number."],
            ["email-error", valueOf("email").includes("@"), "Please enter a valid email address."], ["residency-error", valueOf("residency") !== "", "Please tell us where to deliver."],
            ["perfume-error", items.length > 0 || perfumeSelect.value !== "", "Please pick a perfume."], ["bottlesize-error", items.length > 0 || sizeSelect.value !== "", "Please pick a bottle size."], ["target-error", scentFor !== null, "Please choose who the scent is for."]]);
        if (!allGood || !items.length) { orderStatus.textContent = "Please fix the highlighted fields and try again."; return; }
        const firstName = valueOf("name").split(" ")[0], { subtotal, due } = totals(items), chosenVibes = [...orderForm.querySelectorAll('input[name="notes"]:checked')].map(checkbox => checkbox.value).join(", ") || "none";
        const orderMessage = "Hi Lia, I'd like to place an order!\n\nName: " + valueOf("name") + "\nPhone: " + valueOf("number") + "\nEmail: " + valueOf("email") + "\nDelivery: " + valueOf("residency") + "\nDelivery date: " + (valueOf("date") || "not specified") +
            "\n\nItems:\n" + items.map((item, index) => (index + 1) + ". " + item.name + " - " + item.size + (item.price ? " - GH₵ " + item.price + ".00" : "")).join("\n") + (subtotal ? "\nEstimated total: GH₵ " + due.toFixed(2) + (refill.checked ? " (15% refill discount)" : "") : "") +
            "\n\nFor: " + scentFor.value + "\nScent vibes: " + chosenVibes + "\nBudget: GH₵ " + valueOf("budget") + "\nNote: " + (valueOf("ordernote") || "none");
        const whatsappLink = "https://wa.me/" + LIA_WHATSAPP_NUMBER + "?text=" + encodeURIComponent(orderMessage); localStorage.setItem("liaName", firstName); store.set("liaDraft", {}); showGreeting();
        orderStatus.textContent = "Thank you, " + firstName + "! Opening WhatsApp so you can send your order to Lia...";
        orderForm.reset(); cart.length = 0; renderCart(); byId("budget-output").textContent = "GH₵ 250"; updatePriceEstimate();
        if (!window.open(whatsappLink, "_blank")) { navigator.clipboard?.writeText(orderMessage).then(() => toast("Order copied. Paste it into WhatsApp."), () => { }); window.location.href = whatsappLink; }
    });
}

if (byId("search")) {
    let activeType = "all", maxPrice = Infinity;
    const favorites = new Set(store.get("liaFavorites", [])), tools = byId("shelf-tools"), buttons = byId("filter-buttons");
    const filterShelf = () => {
        for (const perfume of perfumes) {
            const matches = byId(perfume.id).textContent.toLowerCase().includes(byId("search").value.trim().toLowerCase()), typeOk = activeType === "all" || (activeType === "saved" ? favorites.has(perfume.id) : perfume.type === activeType);
            byId(perfume.id).hidden = !(matches && typeOk && perfume.boxPrice <= maxPrice);
        }
        byId("no-results").hidden = document.querySelectorAll("article:not([hidden])").length > 0;
    };
    buttons.append(makeElement("button", "♥ Saved", { type: "button", className: "filter-btn" }));
    buttons.lastElementChild.dataset.type = "saved";
    const sorter = makeElement("select", "", { id: "sort", ariaLabel: "Sort perfumes" }), budgetFilter = makeElement("select", "", { id: "price-filter", ariaLabel: "Filter by price" });
    [["default", "Sort: Featured"], ["low", "Price: low to high"], ["high", "Price: high to low"]].forEach(([value, label]) => sorter.append(new Option(label, value)));
    [[Infinity, "Any price"], [300, "Under GH₵ 300"], [400, "Under GH₵ 400"], [500, "Under GH₵ 500"]].forEach(([value, label]) => budgetFilter.append(new Option(label, value)));
    sorter.addEventListener("change", () => [...perfumes].sort((a, b) => sorter.value === "default" ? perfumes.indexOf(a) - perfumes.indexOf(b) : sorter.value === "low" ? a.boxPrice - b.boxPrice : b.boxPrice - a.boxPrice).forEach(perfume => byId("catalog").append(byId(perfume.id))));
    budgetFilter.addEventListener("change", () => { maxPrice = Number(budgetFilter.value); filterShelf(); });
    tools.append(makeElement("div", "", { className: "shelf-controls" })); tools.lastElementChild.append(sorter, budgetFilter);
    perfumes.forEach(perfume => {
        const heart = makeElement("button", "", { type: "button", className: "heart", ariaLabel: "Save " + perfume.name }), paint = () => { heart.textContent = favorites.has(perfume.id) ? "♥" : "♡"; heart.setAttribute("aria-pressed", favorites.has(perfume.id)); };
        heart.addEventListener("click", () => { favorites.has(perfume.id) ? favorites.delete(perfume.id) : favorites.add(perfume.id); store.set("liaFavorites", [...favorites]); paint(); toast(favorites.has(perfume.id) ? perfume.name + " saved to your favourites." : perfume.name + " removed."); filterShelf(); });
        paint(); byId(perfume.id).querySelector("figure").append(heart);
    });
    byId("search").addEventListener("input", filterShelf);
    document.querySelectorAll(".filter-btn").forEach(button => button.addEventListener("click", () => {
        activeType = button.dataset.type; document.querySelector(".filter-btn.active").classList.remove("active"); button.classList.add("active"); filterShelf();
    }));
}

const banner = document.querySelector(".announcement");
if (banner) {
    const timer = makeElement("span", "", { className: "countdown" }); banner.append(timer);
    const tick = () => { const now = new Date(), left = new Date(now).setHours(SHOP.cutoff, 0, 0, 0) - now; timer.textContent = left > 0 ? "⏳ " + Math.floor(left / 3600000) + "h " + Math.floor(left % 3600000 / 60000) + "m left for same-day delivery" : "Orders placed now go out tomorrow"; };
    tick(); setInterval(tick, 30000);
}
const isOpen = new Date().getHours() >= SHOP.open && new Date().getHours() < SHOP.close;
byId("greeting").after(makeElement("span", isOpen ? "● Open now" : "● Closed, we'll reply in the morning", { className: "status-badge " + (isOpen ? "open" : "closed") }));
const toTop = makeElement("button", "↑", { type: "button", className: "to-top", ariaLabel: "Back to top", onclick: () => scrollTo({ top: 0, behavior: "smooth" }) });
document.body.append(toTop); addEventListener("scroll", () => toTop.classList.toggle("visible", scrollY > 500));

showGreeting(); if (byId("weather-text")) { showWeather(); }
