
const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");

const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");

const result = document.getElementById("result");
const rateText = document.getElementById("rate");
const statusText = document.getElementById("status");

const API = "https://api.frankfurter.dev/v1";

// Country flags and names for popular currencies
const countryInfo = {
    USD: ["🇺🇸", "United States"],
    INR: ["🇮🇳", "India"],
    EUR: ["🇪🇺", "Eurozone"],
    GBP: ["🇬🇧", "United Kingdom"],
    AED: ["🇦🇪", "United Arab Emirates"],
    JPY: ["🇯🇵", "Japan"],
    CNY: ["🇨🇳", "China"],
    CAD: ["🇨🇦", "Canada"],
    AUD: ["🇦🇺", "Australia"],
    CHF: ["🇨🇭", "Switzerland"],
    SGD: ["🇸🇬", "Singapore"],
    NZD: ["🇳🇿", "New Zealand"],
    KRW: ["🇰🇷", "South Korea"],
    BRL: ["🇧🇷", "Brazil"],
    RUB: ["🇷🇺", "Russia"],
    ZAR: ["🇿🇦", "South Africa"],
    SAR: ["🇸🇦", "Saudi Arabia"],
    THB: ["🇹🇭", "Thailand"],
    MYR: ["🇲🇾", "Malaysia"],
    IDR: ["🇮🇩", "Indonesia"],
    TRY: ["🇹🇷", "Turkey"],
    MXN: ["🇲🇽", "Mexico"],
    HKD: ["🇭🇰", "Hong Kong"],
    SEK: ["🇸🇪", "Sweden"],
    NOK: ["🇳🇴", "Norway"],
    DKK: ["🇩🇰", "Denmark"],
    PKR: ["🇵🇰", "Pakistan"],
    BDT: ["🇧🇩", "Bangladesh"],
    LKR: ["🇱🇰", "Sri Lanka"],
    NPR: ["🇳🇵", "Nepal"],
    EGP: ["🇪🇬", "Egypt"],
    NGN: ["🇳🇬", "Nigeria"],
    PHP: ["🇵🇭", "Philippines"],
    VND: ["🇻🇳", "Vietnam"],
    PLN: ["🇵🇱", "Poland"],
    CZK: ["🇨🇿", "Czech Republic"],
    HUF: ["🇭🇺", "Hungary"],
    ILS: ["🇮🇱", "Israel"],
    KWD: ["🇰🇼", "Kuwait"],
    QAR: ["🇶🇦", "Qatar"],
    OMR: ["🇴🇲", "Oman"],
    ARS: ["🇦🇷", "Argentina"],
    CLP: ["🇨🇱", "Chile"],
    COP: ["🇨🇴", "Colombia"],
    ISK: ["🇮🇸", "Iceland"],
    RON: ["🇷🇴", "Romania"],
    BGN: ["🇧🇬", "Bulgaria"],
    UAH: ["🇺🇦", "Ukraine"],
    GEL: ["🇬🇪", "Georgia"],
    MAD: ["🇲🇦", "Morocco"],
    TND: ["🇹🇳", "Tunisia"]
};

// Return country details
function getCountry(code) {
    return countryInfo[code] || ["🌐", "Other / Multiple countries"];
}

// Update country information
function updateCountryLabels() {

    const from = fromCurrency.value;
    const to = toCurrency.value;

    const fromInfo = getCountry(from);
    const toInfo = getCountry(to);

    document.getElementById("fromCountry").textContent =
        `${fromInfo[0]} ${fromInfo[1]} · ${from}`;

    document.getElementById("toCountry").textContent =
        `${toInfo[0]} ${toInfo[1]} · ${to}`;
}

// Load supported currencies
async function loadCurrencies() {

    try {

        statusText.textContent = "✦ Loading global currencies...";

        const response = await fetch(`${API}/currencies`);

        if (!response.ok) {
            throw new Error("Currency loading failed");
        }

        const currencies = await response.json();

        fromCurrency.innerHTML = "";
        toCurrency.innerHTML = "";

        Object.entries(currencies).forEach(([code, name]) => {

            const info = getCountry(code);

            const label = `${info[0]} ${code} - ${name}`;

            fromCurrency.add(
                new Option(label, code)
            );

            toCurrency.add(
                new Option(label, code)
            );

        });

        fromCurrency.value = "USD";
        toCurrency.value = "INR";

        updateCountryLabels();

        statusText.textContent = "✦ Global currencies loaded!";

        convertCurrency();

    } catch (error) {

        statusText.textContent =
            "Unable to load currencies. Check your internet.";

    }
}

// Currency conversion
async function convertCurrency() {

    const amount = Number(amountInput.value);

    const from = fromCurrency.value;
    const to = toCurrency.value;

    if (!Number.isFinite(amount) || amount <= 0) {

        result.textContent = "Invalid Amount";
        rateText.textContent = "";
        statusText.textContent = "Enter a valid amount.";

        return;
    }

    if (!from || !to) return;

    convertBtn.disabled = true;
    convertBtn.textContent = "CONVERTING...";

    statusText.textContent = "✦ Checking exchange rates...";

    try {

        let exchangeRate = 1;

        if (from !== to) {

            const response = await fetch(
                `${API}/latest?base=${from}&symbols=${to}`
            );

            if (!response.ok) {
                throw new Error("Exchange rate unavailable");
            }

            const data = await response.json();

            exchangeRate = data.rates[to];

            if (!Number.isFinite(exchangeRate)) {
                throw new Error("Invalid exchange rate");
            }

        }

        const convertedAmount = amount * exchangeRate;

        const formattedAmount = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: to,
            maximumFractionDigits: 4
        }).format(convertedAmount);

        result.textContent = formattedAmount;

        rateText.textContent =
            `1 ${from} = ${exchangeRate.toFixed(5)} ${to}`;

        statusText.textContent =
            `✦ Last checked: ${new Date().toLocaleTimeString()}`;

    } catch (error) {

        result.textContent = "Unavailable";

        rateText.textContent =
            "Exchange rate could not be retrieved.";

        statusText.textContent =
            "✦ Please check your internet and try again.";

    } finally {

        convertBtn.disabled = false;
        convertBtn.textContent = "CONVERT CURRENCY ✦";

    }
}

// Swap currencies
swapBtn.addEventListener("click", () => {

    const temp = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;

    updateCountryLabels();

    convertCurrency();

});

// Update country labels when dropdown changes
fromCurrency.addEventListener("change", updateCountryLabels);
toCurrency.addEventListener("change", updateCountryLabels);

// Convert button
convertBtn.addEventListener("click", convertCurrency);

// Enter key conversion
amountInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        convertCurrency();
    }

});

// Start website
loadCurrencies();
