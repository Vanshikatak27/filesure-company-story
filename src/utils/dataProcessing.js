
// Convert financial values into lakhs
export function convertToLakhs(value, unit) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Financial value must be a valid number.");
  }

  switch (unit?.toLowerCase()) {
    case "rupees":
      return value / 100000;

    case "lakhs":
      return value;

    case "crores":
      return value * 100;

    default:
      throw new Error(`Unknown financial unit: ${unit}`);
  }
}

// Convert different date formats into standard YYYY-MM-DD format
export function normalizeDate(date) {
  if (typeof date !== "string") {
    throw new Error("Invalid filing date.");
  }

  const trimmedDate = date.trim();
  let year, month, day;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
    [year, month, day] = trimmedDate.split("-").map(Number);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmedDate)) {
    [day, month, year] = trimmedDate.split("/").map(Number);
  } else {
    throw new Error(`Unsupported date format: ${date}`);
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date: ${date}`);
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// Process account filings and identify exact duplicates
export function processAccountFilings(rawData) {
  if (!rawData || !Array.isArray(rawData.filings)) {
    throw new Error("Invalid dataset: filings array not found.");
  }

  const accountFilings = rawData.filings.filter(
    (filing) => filing.form === "Accounts"
  );

  const processedFilings = accountFilings.map((filing) => ({
    ...filing,
    filed: normalizeDate(filing.filed),
    revenue: convertToLakhs(filing.revenue, filing.unit),
    profit: convertToLakhs(filing.profit, filing.unit),
    originalUnit: filing.unit,
  }));

  const uniqueFilings = [];
  const seen = new Set();
  const duplicates = [];

  processedFilings.forEach((filing) => {
    const signature = JSON.stringify([
      filing.id,
      filing.form,
      filing.financial_year,
      filing.filed,
      filing.revenue,
      filing.profit,
    ]);

    if (seen.has(signature)) {
      duplicates.push(filing);
    } else {
      seen.add(signature);
      uniqueFilings.push(filing);
    }
  });

  return {
    accounts: uniqueFilings,
    duplicates,
    totalAccountFilings: accountFilings.length,
  };
}

// Select the correct account filing for each financial year
export function selectFinancialYearAccounts(processedData) {
  if (!processedData || !Array.isArray(processedData.accounts)) {
    throw new Error("Invalid processed account data.");
  }

  const groupedByYear = new Map();

  processedData.accounts.forEach((filing) => {
    const year = filing.financial_year;

    if (!year) {
      return;
    }

    if (!groupedByYear.has(year)) {
      groupedByYear.set(year, []);
    }

    groupedByYear.get(year).push(filing);
  });

  const selectedAccounts = [];
  const otherVersions = [];

  groupedByYear.forEach((filings) => {
    const revisedFilings = filings.filter(
      (filing) =>
        typeof filing.note === "string" &&
        filing.note.toLowerCase().includes("revised")
    );

    let selected;

    if (revisedFilings.length > 0) {
      selected = [...revisedFilings].sort(
        (a, b) => b.filed.localeCompare(a.filed)
      )[0];
    } else {
      selected = [...filings].sort(
        (a, b) => b.filed.localeCompare(a.filed)
      )[0];
    }

    selectedAccounts.push({
      ...selected,
      isRevised: revisedFilings.length > 0,
    });

    filings.forEach((filing) => {
      if (filing !== selected) {
        otherVersions.push({
          ...filing,
          selectedFilingId: selected.id,
          reason: "Another filing was selected for this financial year.",
        });
      }
    });
  });

  // Sort financial years chronologically
  selectedAccounts.sort((a, b) => {
    const yearA = Number(a.financial_year.split("-")[0]);
    const yearB = Number(b.financial_year.split("-")[0]);
    return yearA - yearB;
  });

  return {
    selectedAccounts,
    otherVersions,
  };
}

// Build a complete financial timeline
export function buildFinancialTimeline(selectedAccounts) {
  if (!Array.isArray(selectedAccounts)) {
    throw new Error("Selected accounts must be an array.");
  }

  const accountsByYear = new Map();

  selectedAccounts.forEach((account) => {
    const yearParts =
      typeof account.financial_year === "string"
        ? account.financial_year.split("-")
        : [];

    const startYear = Number(yearParts[0]);
    const endYear = Number(yearParts[1]);

    if (
      !/^\d{4}-\d{2}$/.test(account.financial_year || "") ||
      endYear !== (startYear + 1) % 100
    ) {
      throw new Error("Invalid financial year in account data.");
    }

    if (accountsByYear.has(account.financial_year)) {
      throw new Error(
        `Duplicate selected account for FY${account.financial_year}.`
      );
    }

    accountsByYear.set(account.financial_year, account);
  });

  if (accountsByYear.size === 0) {
    return [];
  }

  // Find the first and last financial years
  const years = [...accountsByYear.keys()].map((year) =>
    Number(year.split("-")[0])
  );

  const firstYear = Math.min(...years);
  const lastYear = Math.max(...years);

  const timeline = [];

  // Create an entry for every year, including missing years
  for (let year = firstYear; year <= lastYear; year++) {
    const financialYear =
      `${year}-${String((year + 1) % 100).padStart(2, "0")}`;

    const account = accountsByYear.get(financialYear);

    if (!account) {
      timeline.push({
        financial_year: financialYear,
        revenue: null,
        profit: null,
        revenueGrowth: null,
        profitMargin: null,
        financialStatus: "missing",
        isRevised: false,
      });

      continue;
    }

    // Calculate profit margin
    const profitMargin =
      account.revenue !== 0
        ? (account.profit / account.revenue) * 100
        : null;

    // Compare revenue with the immediately previous year
    const previousYear =
      `${year - 1}-${String(year % 100).padStart(2, "0")}`;

    const previousAccount = accountsByYear.get(previousYear);

    const revenueGrowth =
      previousAccount && previousAccount.revenue !== 0
        ? ((account.revenue - previousAccount.revenue) /
            previousAccount.revenue) *
          100
        : null;

    timeline.push({
      financial_year: financialYear,
      revenue: account.revenue,
      profit: account.profit,
      revenueGrowth,
      profitMargin,
      financialStatus: account.profit < 0 ? "loss" : "profit",
      isRevised: account.isRevised ?? false,
    });
  }

  return timeline;
}
