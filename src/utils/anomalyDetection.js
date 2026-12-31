
function parseFilingDate(date) {
  if (typeof date !== "string") return null;

  date = date.trim();

  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    [year, month, day] = date.split("-").map(Number);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
    [day, month, year] = date.split("/").map(Number);
  } else {
    return null;
  }

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return null;
  }

  return parsedDate.getTime();
}

function formatLakhs(value) {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? `₹${amount.toFixed(2)} lakh`
    : "unavailable";
}

// Support both bank and lender fields.
function getLoanInstitution(filing) {
  return String(
    filing.bank || filing.lender || ""
  ).trim().toLowerCase();
}

export function detectFinancialAnomalies(
  timeline,
  otherVersions = [],
  options = {},
  originalFilings = []
) {
  if (
    !Array.isArray(timeline) ||
    !Array.isArray(otherVersions) ||
    !Array.isArray(originalFilings)
  ) {
    throw new Error("Invalid financial data provided.");
  }

  // Handle null or missing options safely.
  const safeOptions = options ?? {};

  const {
    revenueDropThreshold = -50,
    revenueIncreaseThreshold = 100,
  } = safeOptions;

  const anomalies = [];

  // Check financial data year by year.
  timeline.forEach((current, index) => {
    if (current.financialStatus === "missing") {
      anomalies.push({
        type: "missing_data",
        financialYear: current.financial_year,
        severity: "warning",
        title: "Financial information unavailable",
        description: `No accounts filing was found for FY${current.financial_year}.`,
      });

      return;
    }

    // Check unusual revenue changes.
    if (Number.isFinite(current.revenueGrowth)) {
      if (current.revenueGrowth <= revenueDropThreshold) {
        anomalies.push({
          type: "revenue_drop",
          financialYear: current.financial_year,
          severity: "high",
          title: "Sharp revenue decline",
          description: `Revenue decreased by ${Math.abs(current.revenueGrowth).toFixed(1)}% compared with the previous financial year.`,
        });
      } else if (
        current.revenueGrowth >= revenueIncreaseThreshold
      ) {
        anomalies.push({
          type: "revenue_increase",
          financialYear: current.financial_year,
          severity: "warning",
          title: "Sharp revenue increase",
          description: `Revenue increased by ${current.revenueGrowth.toFixed(1)}% compared with the previous financial year.`,
        });
      }
    }

    // Check when the company moves from profit to loss.
    if (index > 0) {
      const previous = timeline[index - 1];

      if (
        previous.financialStatus === "profit" &&
        current.financialStatus === "loss"
      ) {
        anomalies.push({
          type: "profit_to_loss",
          financialYear: current.financial_year,
          severity: "high",
          title: "Company moved into a loss",
          description: `The company reported a loss in FY${current.financial_year} after reporting a profit in the previous financial year.`,
        });
      }
    }
  });

  // Compare original and revised account versions.
  otherVersions.forEach((original) => {
    const revised = timeline.find(
      (item) =>
        item.financial_year === original.financial_year &&
        item.isRevised
    );

    if (!revised) return;

    const revenueChanged = original.revenue !== revised.revenue;
    const profitChanged = original.profit !== revised.profit;

    if (revenueChanged || profitChanged) {
      const changes = [];

      if (revenueChanged) {
        changes.push(
          `Revenue changed from ${formatLakhs(original.revenue)} to ${formatLakhs(revised.revenue)}`
        );
      }

      if (profitChanged) {
        changes.push(
          `Profit changed from ${formatLakhs(original.profit)} to ${formatLakhs(revised.profit)}`
        );
      }

      anomalies.push({
        type: "revised_accounts",
        financialYear: original.financial_year,
        severity: "info",
        title: "Financial statements were revised",
        description: `${changes.join(" and ")}.`,
      });
    }
  });

  // Find loan registration records.
  const loanRegistrations = originalFilings.filter((filing) => {
    const form = String(filing.form || "").toLowerCase();

    return form.includes("loan") && form.includes("register");
  });

  // Find loan repayment records.
  const loanRepayments = originalFilings.filter((filing) => {
    const form = String(filing.form || "").toLowerCase();

    return (
      form.includes("loan") &&
      /\b(repaid|repay|repayment)\b/.test(form)
    );
  });

  // Check loan dates and matching details.
  loanRepayments.forEach((repayment) => {
    const repaymentDate = parseFilingDate(repayment.filed);

    if (repaymentDate === null) return;

    const repaymentInstitution = getLoanInstitution(repayment);
    const repaymentAmount = Number(repayment.amount_inr);

    if (
      !repaymentInstitution ||
      !Number.isFinite(repaymentAmount)
    ) {
      return;
    }

    const matchingRegistration = loanRegistrations.find(
      (registration) => {
        const registrationDate = parseFilingDate(
          registration.filed
        );

        const registrationInstitution =
          getLoanInstitution(registration);

        const registrationAmount = Number(
          registration.amount_inr
        );

        return (
          registrationDate !== null &&
          registrationInstitution === repaymentInstitution &&
          Number.isFinite(registrationAmount) &&
          registrationAmount === repaymentAmount &&
          repaymentDate < registrationDate
        );
      }
    );

    if (matchingRegistration) {
      anomalies.push({
        type: "loan_date_inconsistency",
        financialYear: null,
        severity: "warning",
        title: "Possible loan date inconsistency",
        description:
          `Loan repayment filing ${repayment.id} is dated ${repayment.filed}, ` +
          `earlier than loan registration filing ${matchingRegistration.id}, dated ${matchingRegistration.filed}. ` +
          "Verify whether these records refer to the same loan facility.",
      });
    }
  });

  return anomalies;
}
