const demoFiscalData = {
  2025: {
    personalIncome: 48500,
    businessIncome: 36000,
    investmentIncome: 7200,
    realEstate: 420000,
    financialAssets: 85000,
    businessValue: 190000,
    otherAssets: 24000,
    debts: 65000,
    companyName: "Atelier ND",
    companyDescription: "Activité de conseil et services professionnels.",
    placementLabel: "PEA & assurance-vie",
    placementValue: 62000,
    placementPerformance: 8.4,
    history: [520000, 565000, 610000, 665000, 719000]
  },
  2024: {
    personalIncome: 46000,
    businessIncome: 32000,
    investmentIncome: 5800,
    realEstate: 410000,
    financialAssets: 78000,
    businessValue: 150000,
    otherAssets: 22000,
    debts: 70000,
    companyName: "Atelier ND",
    companyDescription: "Activité de conseil et services professionnels.",
    placementLabel: "PEA & assurance-vie",
    placementValue: 54000,
    placementPerformance: 5.2,
    history: [500000, 540000, 580000, 620000, 660000]
  }
};

let fiscalData = demoFiscalData;

const numberFields = [
  "personalIncome",
  "businessIncome",
  "investmentIncome",
  "realEstate",
  "financialAssets",
  "businessValue",
  "otherAssets",
  "debts",
  "placementValue",
  "placementPerformance"
];

const textFields = ["companyName", "companyDescription", "placementLabel"];

const currencyFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0
});

const compactCurrencyFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 1
});

const byId = (id) => document.getElementById(id);
const formatCurrency = (value) => currencyFormatter.format(value);
const setText = (id, value) => {
  byId(id).textContent = value;
};

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getTotalIncome(data) {
  return data.personalIncome + data.businessIncome + data.investmentIncome;
}

function getTotalAssets(data) {
  return data.realEstate + data.financialAssets + data.businessValue + data.otherAssets;
}

function validateFiscalData(data) {
  if (!isRecord(data) || Object.keys(data).length === 0) {
    throw new Error("Le fichier doit contenir au moins un exercice.");
  }

  for (const [year, yearData] of Object.entries(data)) {
    if (!/^\d{4}$/.test(year) || !isRecord(yearData)) {
      throw new Error(`Exercice invalide : ${year}.`);
    }

    for (const field of numberFields) {
      if (typeof yearData[field] !== "number" || !Number.isFinite(yearData[field])) {
        throw new Error(`Champ ${field} invalide pour ${year}.`);
      }
      if (field !== "placementPerformance" && yearData[field] < 0) {
        throw new Error(`Champ ${field} doit être positif ou nul pour ${year}.`);
      }
    }

    for (const field of textFields) {
      if (typeof yearData[field] !== "string" || yearData[field].length > 200) {
        throw new Error(`Champ ${field} invalide pour ${year}.`);
      }
    }

    if (
      !Array.isArray(yearData.history) ||
      yearData.history.length !== 5 ||
      yearData.history.some((value) => typeof value !== "number" || !Number.isFinite(value) || value < 0)
    ) {
      throw new Error(`L’historique de ${year} doit contenir cinq montants positifs ou nuls.`);
    }

    if (getTotalIncome(yearData) <= 0 || getTotalAssets(yearData) <= 0 || Math.max(...yearData.history) <= 0) {
      throw new Error(`Les revenus, le patrimoine et l’historique de ${year} doivent être supérieurs à zéro.`);
    }
  }

  return data;
}

function populateYearSelect() {
  const years = Object.keys(fiscalData).sort((a, b) => Number(b) - Number(a));
  const options = years.map((year) => {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = `Exercice ${year}`;
    return option;
  });
  byId("year-select").replaceChildren(...options);
  byId("year-select").value = years[0];
}

function renderIncomeChart(data, totalIncome) {
  const parts = [
    { label: "Revenus personnels", value: data.personalIncome, color: "#5b5bd6" },
    { label: "Entreprise", value: data.businessIncome, color: "#138a72" },
    { label: "Placements", value: data.investmentIncome, color: "#e5a83b" }
  ];
  let cursor = 0;
  const segments = parts.map((part) => {
    const start = cursor;
    cursor += (part.value / totalIncome) * 100;
    return `${part.color} ${start}% ${cursor}%`;
  });
  byId("income-donut").style.background = `conic-gradient(${segments.join(",")})`;
  byId("income-donut").setAttribute("aria-label", parts.map((part) => `${part.label} : ${formatCurrency(part.value)}`).join(", "));
  byId("income-legend").replaceChildren(...parts.map((part) => {
    const item = document.createElement("div");
    item.className = "legend-item";
    const dot = document.createElement("span");
    dot.className = "legend-dot";
    dot.style.background = part.color;
    const label = document.createElement("span");
    label.textContent = part.label;
    const value = document.createElement("strong");
    value.textContent = `${Math.round((part.value / totalIncome) * 100)} %`;
    item.append(dot, label, value);
    return item;
  }));
}

function renderAssetChart(data, year) {
  const maximum = Math.max(...data.history);
  const endYear = Number(year);
  const years = Array.from({ length: 5 }, (_, index) => endYear - 4 + index);
  byId("asset-chart").replaceChildren(...data.history.map((value, index) => {
    const column = document.createElement("div");
    column.className = "bar-column";
    const labelValue = document.createElement("span");
    labelValue.className = "bar-value";
    labelValue.textContent = compactCurrencyFormatter.format(value);
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${Math.max(8, (value / maximum) * 72)}%`;
    bar.title = `${years[index]} : ${formatCurrency(value)}`;
    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = years[index];
    column.append(labelValue, bar, label);
    return column;
  }));
  setText("chart-start-year", years[0]);
  setText("chart-end-year", years.at(-1));
  const firstValue = data.history[0];
  const lastValue = data.history.at(-1);
  const growth = ((lastValue - firstValue) / firstValue) * 100;
  setText("asset-trend", `${growth >= 0 ? "+" : ""}${growth.toFixed(1).replace(".", ",")} % sur 5 ans`);
}

function renderIncomeTable(data) {
  const rows = [
    { source: "Salaire et activités personnelles", type: "Personnel", value: data.personalIncome },
    { source: "Bénéfices d’entreprise", type: "Professionnel", value: data.businessIncome },
    { source: "Revenus de placements", type: "Finance", value: data.investmentIncome }
  ];
  byId("income-table").replaceChildren(...rows.map((row) => {
    const tr = document.createElement("tr");
    const source = document.createElement("td");
    source.textContent = row.source;
    const type = document.createElement("td");
    type.textContent = row.type;
    const value = document.createElement("td");
    value.className = "align-right";
    value.textContent = formatCurrency(row.value);
    tr.append(source, type, value);
    return tr;
  }));
}

function renderAssetList(data) {
  const totalAssets = getTotalAssets(data);
  const assets = [
    { label: "Immobilier", value: data.realEstate, color: "#5b5bd6" },
    { label: "Entreprise", value: data.businessValue, color: "#e5a83b" },
    { label: "Placements financiers", value: data.financialAssets, color: "#138a72" },
    { label: "Autres actifs", value: data.otherAssets, color: "#9a9db2" }
  ];
  byId("asset-list").replaceChildren(...assets.map((asset) => {
    const item = document.createElement("div");
    item.className = "asset-item";
    const label = document.createElement("span");
    label.textContent = asset.label;
    const value = document.createElement("strong");
    value.textContent = formatCurrency(asset.value);
    const track = document.createElement("div");
    const progress = document.createElement("div");
    progress.className = "asset-progress";
    progress.style.width = `${(asset.value / totalAssets) * 100}%`;
    progress.style.background = asset.color;
    track.append(progress);
    item.append(label, value, track);
    return item;
  }));
}

function render() {
  const year = byId("year-select").value;
  const data = fiscalData[year];
  if (!data) return;
  const previousData = fiscalData[String(Number(year) - 1)];
  const totalIncome = getTotalIncome(data);
  const totalAssets = getTotalAssets(data);
  const netWorth = totalAssets - data.debts;
  const companyShare = (data.businessValue / totalAssets) * 100;

  setText("global-income", formatCurrency(totalIncome));
  setText("personal-income", formatCurrency(data.personalIncome));
  setText("total-assets", formatCurrency(totalAssets));
  setText("business-value", formatCurrency(data.businessValue));
  setText("personal-income-detail", `${((data.personalIncome / totalIncome) * 100).toFixed(1).replace(".", ",")} % des revenus globaux`);
  setText("net-worth-detail", `Patrimoine net après dettes : ${formatCurrency(netWorth)}`);
  setText("business-value-detail", `${companyShare.toFixed(1).replace(".", ",")} % de votre patrimoine brut`);
  setText("income-year-tag", year);
  setText("donut-total", compactCurrencyFormatter.format(totalIncome));
  setText("company-name", data.companyName);
  setText("company-description", data.companyDescription);
  setText("company-value", formatCurrency(data.businessValue));
  setText("company-income", formatCurrency(data.businessIncome));
  setText("placement-label", data.placementLabel);
  setText("placement-value", formatCurrency(data.placementValue));
  const performance = data.placementPerformance;
  setText("placement-performance", `${performance >= 0 ? "+" : ""}${performance.toFixed(1).replace(".", ",")} %`);
  setText("net-worth", `Net : ${compactCurrencyFormatter.format(netWorth)}`);

  if (previousData) {
    const previousIncome = getTotalIncome(previousData);
    const incomeGrowth = ((totalIncome - previousIncome) / previousIncome) * 100;
    setText("income-trend", `${incomeGrowth >= 0 ? "+" : ""}${incomeGrowth.toFixed(1).replace(".", ",")} %`);
  } else {
    setText("income-trend", "Référence");
  }

  renderIncomeChart(data, totalIncome);
  renderAssetChart(data, year);
  renderIncomeTable(data);
  renderAssetList(data);
}

function showImportStatus(message, isError) {
  const status = byId("import-status");
  status.textContent = message;
  status.className = isError ? "import-status import-status-error" : "import-status";
  status.hidden = false;
}

function markLocalData() {
  setText("data-mode-title", "Données locales");
  setText("data-mode-description", "Non enregistrées, effacées au rechargement");
  setText("footer-disclaimer", "Données importées localement. Elles ne sont ni transmises ni enregistrées par cette application.");
  setText("footer-mode", "Fiscal • Données locales");
}

async function importFiscalData(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  if (!file) return;

  try {
    if (file.size > 1024 * 1024) {
      throw new Error("Le fichier ne doit pas dépasser 1 Mo.");
    }

    let parsed;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      throw new Error("Le fichier n’est pas un JSON valide.");
    }

    fiscalData = validateFiscalData(parsed);
    populateYearSelect();
    render();
    markLocalData();
    showImportStatus("Import local réussi. Aucune donnée n’a été transmise ou enregistrée.", false);
  } catch (error) {
    showImportStatus(error instanceof Error ? error.message : "Import impossible.", true);
  } finally {
    input.value = "";
  }
}

function closeMenu() {
  document.body.classList.remove("sidebar-open");
  byId("menu-button").setAttribute("aria-expanded", "false");
}

byId("year-select").addEventListener("change", render);
byId("export-button").addEventListener("click", () => window.print());
byId("import-button").addEventListener("click", () => byId("data-import").click());
byId("data-import").addEventListener("change", importFiscalData);
byId("menu-button").addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("sidebar-open");
  byId("menu-button").setAttribute("aria-expanded", String(isOpen));
});
byId("sidebar-backdrop").addEventListener("click", closeMenu);
document.querySelectorAll(".nav-link").forEach((link) => link.addEventListener("click", closeMenu));

populateYearSelect();
render();
