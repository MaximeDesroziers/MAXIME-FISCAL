const fiscalData = {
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

function getTotalIncome(data) {
  return data.personalIncome + data.businessIncome + data.investmentIncome;
}

function getTotalAssets(data) {
  return data.realEstate + data.financialAssets + data.businessValue + data.otherAssets;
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

function renderAssetChart(data) {
  const maximum = Math.max(...data.history);
  const years = [2021, 2022, 2023, 2024, 2025];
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
  const firstValue = data.history[0];
  const lastValue = data.history.at(-1);
  const growth = ((lastValue - firstValue) / firstValue) * 100;
  setText("asset-trend", `+${growth.toFixed(1).replace(".", ",")} % sur 5 ans`);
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
  setText("placement-performance", `+${data.placementPerformance.toFixed(1).replace(".", ",")} %`);
  setText("net-worth", `Net : ${compactCurrencyFormatter.format(netWorth)}`);

  if (previousData) {
    const previousIncome = getTotalIncome(previousData);
    const incomeGrowth = ((totalIncome - previousIncome) / previousIncome) * 100;
    setText("income-trend", `${incomeGrowth >= 0 ? "+" : ""}${incomeGrowth.toFixed(1).replace(".", ",")} %`);
  } else {
    setText("income-trend", "Référence");
  }

  renderIncomeChart(data, totalIncome);
  renderAssetChart(data);
  renderIncomeTable(data);
  renderAssetList(data);
}

function closeMenu() {
  document.body.classList.remove("sidebar-open");
  byId("menu-button").setAttribute("aria-expanded", "false");
}

byId("year-select").addEventListener("change", render);
byId("export-button").addEventListener("click", () => window.print());
byId("menu-button").addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("sidebar-open");
  byId("menu-button").setAttribute("aria-expanded", String(isOpen));
});
byId("sidebar-backdrop").addEventListener("click", closeMenu);
document.querySelectorAll(".nav-link").forEach((link) => link.addEventListener("click", closeMenu));

render();
