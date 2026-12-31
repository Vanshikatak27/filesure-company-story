
function parseDate(date) {
  if (!date) return null;

  const value = String(date).trim();
  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    [year, month, day] = value.split("-").map(Number);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    [day, month, year] = value.split("/").map(Number);
  } else {
    return null;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = parseDate(date);

  if (!parsed) return "Invalid date";

  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
  const year = parsed.getUTCFullYear();

  return `${day}/${month}/${year}`;
}

function formatRupees(amount) {
  if (
    amount === null ||
    amount === undefined ||
    amount === "" ||
    !Number.isFinite(Number(amount))
  ) {
    return "Not available";
  }

  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function formatNumber(value) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value))
  ) {
    return "Not available";
  }

  return Number(value).toLocaleString("en-IN");
}

function CompanyInformation({ filings = [] }) {
  const records = Array.isArray(filings) ? filings : [];

  const validRecords = records.filter(
    (record) =>
      record &&
      typeof record === "object" &&
      !Array.isArray(record)
  );

  const incorporation = validRecords.find(
    (record) => record.form === "Incorporation"
  );

  const initialDirectors = Array.isArray(incorporation?.directors)
    ? incorporation.directors.filter(
        (director) =>
          typeof director === "string" && director.trim()
      )
    : [];

  const directorChanges = validRecords
    .filter(
      (record) =>
        record.form === "Director joined" ||
        record.form === "Director left"
    )
    .slice()
    .sort((a, b) => {
      const dateA = parseDate(a.filed);
      const dateB = parseDate(b.filed);

      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;

      return dateA.getTime() - dateB.getTime();
    });

  // Build the latest recorded director list.
  const latestDirectors = [...initialDirectors];

  directorChanges.forEach((record) => {
    if (!record.name) return;

    if (record.form === "Director joined") {
      if (!latestDirectors.includes(record.name)) {
        latestDirectors.push(record.name);
      }
    }

    if (record.form === "Director left") {
      const index = latestDirectors.indexOf(record.name);

      if (index !== -1) {
        latestDirectors.splice(index, 1);
      }
    }
  });

  const shareAllotments = validRecords.filter(
    (record) => record.form === "Share allotment"
  );

  const shareholderRecords = validRecords.filter(
    (record) =>
      record.form === "Annual return" &&
      record.shareholders !== undefined &&
      record.shareholders !== null
  );

  const loanRecords = validRecords.filter(
    (record) =>
      record.form === "Loan registered" ||
      record.form === "Loan repaid"
  );

  const loanRegistration = loanRecords.find(
    (record) => record.form === "Loan registered"
  );

  const loanRepayment = loanRecords.find(
    (record) => record.form === "Loan repaid"
  );

  const registrationDate = parseDate(loanRegistration?.filed);
  const repaymentDate = parseDate(loanRepayment?.filed);

  const loanDateIssue =
    registrationDate &&
    repaymentDate &&
    repaymentDate.getTime() < registrationDate.getTime();

  return (
    <section className="company-information-section">
      <div className="company-info-heading">
        <div>
          <p className="page-eyebrow">COMPANY PROFILE</p>
          <h2>Company Information</h2>
          <p>
            An overview of the company details, directors, share records
            and loan filings available in the source data.
          </p>
        </div>
      </div>

      <div className="company-info-grid">
        {/* Company Details */}
        <div className="company-info-card">
          <div className="company-info-card-heading">
            <span className="company-info-icon">▣</span>
            <h3>Company Details</h3>
          </div>

          <div className="company-info-item">
            <span>Incorporation date</span>
            <strong>{formatDate(incorporation?.filed)}</strong>
          </div>

          <div className="company-info-item">
            <span>Initial directors</span>
            <strong>
              {initialDirectors.length || "Not available"}
            </strong>
          </div>

          <div className="company-info-item">
            <span>Initial capital</span>
            <strong>
              {formatRupees(incorporation?.capital_inr)}
            </strong>
          </div>

          <div className="company-info-item">
            <span>Company name</span>
            <span className="company-name-unavailable">
              Not included in source data
            </span>
          </div>
        </div>

        {/* Directors */}
        <div className="company-info-card">
          <div className="company-info-card-heading">
            <span className="company-info-icon">♙</span>
            <h3>Directors</h3>
          </div>

          <p className="company-info-subtitle">
            Latest recorded director list
          </p>

          {latestDirectors.length > 0 ? (
            <div className="director-list">
              {latestDirectors.map((director) => (
                <div className="director-item" key={director}>
                  <span className="director-avatar">
                    {director.charAt(0)}
                  </span>
                  <strong>{director}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p>No director information available.</p>
          )}

          <div className="company-info-divider"></div>

          <p className="company-info-subtitle">Recorded changes</p>

          {directorChanges.length > 0 ? (
            directorChanges.map((record, index) => (
              <div
                className="company-event-item"
                key={`${record.id || "director"}-${index}`}
              >
                <span
                  className={
                    record.form === "Director joined"
                      ? "event-status joined"
                      : "event-status left"
                  }
                >
                  {record.form === "Director joined" ? "Joined" : "Left"}
                </span>

                <div>
                  <strong>{record.name || "Name not available"}</strong>
                  <small>{formatDate(record.filed)}</small>
                </div>
              </div>
            ))
          ) : (
            <p>No director changes recorded.</p>
          )}
        </div>

        {/* Shares and Shareholders */}
        <div className="company-info-card">
          <div className="company-info-card-heading">
            <span className="company-info-icon">▤</span>
            <h3>Shares &amp; Shareholders</h3>
          </div>

          {shareAllotments.length > 0 ? (
            shareAllotments.map((record, index) => (
              <div
                className="share-record"
                key={`${record.id || "share"}-${index}`}
              >
                <span>Shares allotted</span>
                <strong>{formatNumber(record.shares)}</strong>

                <span>Amount raised</span>
                <strong>{formatRupees(record.raised_inr)}</strong>

                <small>Filed on {formatDate(record.filed)}</small>
              </div>
            ))
          ) : (
            <p>No share allotment records available.</p>
          )}

          <div className="company-info-divider"></div>

          <p className="company-info-subtitle">
            Shareholder count in annual returns
          </p>

          {shareholderRecords.length > 0 ? (
            shareholderRecords.map((record, index) => (
              <div
                className="shareholder-record"
                key={`${record.id || "shareholder"}-${index}`}
              >
                <span>
                  {record.financial_year || "Year not available"}
                </span>

                <strong>
                  {formatNumber(record.shareholders)} shareholders
                </strong>
              </div>
            ))
          ) : (
            <p>No shareholder records available.</p>
          )}
        </div>

        {/* Loans */}
        <div className="company-info-card">
          <div className="company-info-card-heading">
            <span className="company-info-icon">₹</span>
            <h3>Loans</h3>
          </div>

          {loanRecords.length > 0 ? (
            loanRecords.map((record, index) => (
              <div
                className="loan-record"
                key={`${record.id || "loan"}-${index}`}
              >
                <div className="loan-record-top">
                  <span
                    className={
                      record.form === "Loan registered"
                        ? "loan-status registered"
                        : "loan-status repaid"
                    }
                  >
                    {record.form === "Loan registered"
                      ? "Registered"
                      : "Repaid"}
                  </span>

                  <small>{formatDate(record.filed)}</small>
                </div>

                <strong className="loan-amount">
                  {formatRupees(record.amount_inr)}
                </strong>

                <span className="loan-lender">
                  Lender: {record.bank || record.lender || "Not available"}
                </span>

                <small>
                  Filing ID: {record.id || "Not available"}
                </small>
              </div>
            ))
          ) : (
            <p>No loan records available.</p>
          )}

          {loanDateIssue && (
            <div className="loan-warning">
              <strong>Record date inconsistency</strong>
              <p>
                The repayment filing is dated before the loan registration
                filing. These records should be verified before treating
                them as the same loan.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="company-info-note">
        This section is based on the available filing records. Missing
        information has not been assumed or added.
      </p>
    </section>
  );
}

export default CompanyInformation;
