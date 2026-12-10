const perfumes = [
    { id: "black-friday", type: "sweet" }, { id: "element", type: "fresh" }, { id: "rose-quartz", type: "floral" }, { id: "cybele", type: "woody" },
    { id: "club-de-nuit", type: "floral" }, { id: "storm", type: "woody" }, { id: "olympea", type: "sweet" }, { id: "arabian-night", type: "woody" },
    { id: "zenith", type: "woody" }, { id: "sauvage-dior", type: "fresh" }, { id: "majestic", type: "woody" }
];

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
const orderForm = document.getElementById("order-form");
if (orderForm) {
    document.getElementById("budget").addEventListener("input", function () { document.getElementById("budget-output").textContent = "GH₵ " + this.value; });
    orderForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const checks = [
            { error: "name-error", ok: document.getElementById("name").value.trim().length >= 3, text: "Please enter your full name." },
            { error: "number-error", ok: document.getElementById("number").value.replace(/\D/g, "").length >= 10, text: "Please enter a valid phone number." },
            { error: "email-error", ok: document.getElementById("email").value.includes("@"), text: "Please enter a valid email address." },
            { error: "residency-error", ok: document.getElementById("residency").value.trim() !== "", text: "Please tell us where to deliver." },
            { error: "bottlesize-error", ok: document.getElementById("bottlesize").value !== "", text: "Please pick a bottle size." },
            { error: "target-error", ok: orderForm.querySelector('input[name="target"]:checked') !== null, text: "Please choose who the scent is for." }
        ];
        let allGood = true;
        for (const check of checks) {
            document.getElementById(check.error).textContent = check.ok ? "" : check.text;
            if (!check.ok) { allGood = false; }
        }
        const firstName = document.getElementById("name").value.trim().split(" ")[0];
        if (allGood) { localStorage.setItem("liaName", firstName); showGreeting(); orderForm.reset(); }
        document.getElementById("order-message").textContent = allGood ? "Thank you, " + firstName + "! Lia will message you on WhatsApp to confirm your order." : "";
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