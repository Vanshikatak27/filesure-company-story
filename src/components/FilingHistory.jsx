
import { useMemo, useState, useId } from "react";

function formatFilingDate(date) {
  if (!date) return "Not available";

  const value = String(date).trim();

  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    [year, month, day] = value.split("-").map(Number);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    [day, month, year] = value.split("/").map(Number);
  } else {
    return value;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return "Invalid date";
  }

  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

function getFilingDetails(filing) {
  const excludedFields = [
    "id",
    "form",
    "filed",
    "financial_year",
  ];

  const details = Object.entries(filing || {})
    .filter(([key, value]) => {
      return (
        !excludedFields.includes(key) &&
        value !== null &&
        value !== undefined
      );
    })
    .map(([key, value]) => {
      const label = key
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

      const formattedValue = Array.isArray(value)
        ? value
            .map((item) =>
              typeof item === "object" && item !== null
                ? JSON.stringify(item)
                : String(item)
            )
            .join(", ")
        : typeof value === "object"
          ? JSON.stringify(value)
          : String(value);

      return `${label}: ${formattedValue}`;
    });

  return details.length > 0
    ? details.join(" • ")
    : "No additional details";
}

function FilingHistory({ filings }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [expandedFiling, setExpandedFiling] = useState(null);

  const detailsBaseId = useId();

  // Keep all original filing records
  const allFilings = Array.isArray(filings) ? filings : [];

  // Get filing types dynamically
  const filingTypes = useMemo(() => {
    return [
      ...new Set(
        allFilings
          .filter(
            (filing) =>
              filing &&
              typeof filing === "object" &&
              !Array.isArray(filing)
          )
          .map((filing) => filing.form)
          .filter(Boolean)
      ),
    ].sort();
  }, [allFilings]);

  // Search and filter records
  const filteredFilings = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return allFilings.filter((filing) => {
      if (
        !filing ||
        typeof filing !== "object" ||
        Array.isArray(filing)
      ) {
        return false;
      }

      const matchesType =
        selectedType === "all" || filing.form === selectedType;

      const searchableText = [
        filing.id,
        filing.form,
        filing.filed,
        filing.financial_year,
        getFilingDetails(filing),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        search === "" || searchableText.includes(search);

      return matchesType && matchesSearch;
    });
  }, [allFilings, searchTerm, selectedType]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedType("all");
    setExpandedFiling(null);
  };

  return (
    <section className="filing-history-section">
      <div className="filing-heading">
        <div>
          <p className="page-eyebrow">COMPANY RECORDS</p>
          <h2>Filing History</h2>
          <p>
            Search and explore the company's original filing records.
          </p>
        </div>

        <div className="filing-count">
          <strong>{filteredFilings.length}</strong>
          <span>of {allFilings.length} records</span>
        </div>
      </div>

      {/* Search and filter controls */}
      <div className="filing-toolbar">
        <div className="filing-search">
          <span className="search-symbol">⌕</span>

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setExpandedFiling(null);
            }}
            placeholder="Search by filing ID, type, year or details..."
            aria-label="Search filing records"
          />
        </div>

        <select
          className="filing-type-select"
          value={selectedType}
          onChange={(event) => {
            setSelectedType(event.target.value);
            setExpandedFiling(null);
          }}
          aria-label="Filter by filing type"
        >
          <option value="all">All filing types</option>

          {filingTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="clear-filters-button"
          onClick={clearFilters}
        >
          Reset
        </button>
      </div>

      {/* Filing table */}
      <div className="filing-table-card">
        {filteredFilings.length > 0 ? (
          <div className="filing-table-scroll">
            <table className="filing-table">
              <thead>
                <tr>
                  <th>Filing ID</th>
                  <th>Filing type</th>
                  <th>Filed date</th>
                  <th>Financial year</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredFilings.map((filing, index) => {
                  const rowKey = `${filing.id || "filing"}-${index}`;
                  const isExpanded = expandedFiling === rowKey;
                  const detailsId = `${detailsBaseId}-details-${index}`;

                  return (
                    <tr key={rowKey}>
                      <td className="filing-id-cell">
                        {filing.id || "Not available"}
                      </td>

                      <td>
                        <span className="filing-type-badge">
                          {filing.form || "Other"}
                        </span>
                      </td>

                      <td>{formatFilingDate(filing.filed)}</td>

                      <td>
                        {filing.financial_year || "—"}
                      </td>

                      <td className="filing-details-cell">
                        <button
                          type="button"
                          className="view-details-button"
                          onClick={() =>
                            setExpandedFiling(
                              isExpanded ? null : rowKey
                            )
                          }
                          aria-expanded={isExpanded}
                          aria-controls={detailsId}
                        >
                          {isExpanded ? "Hide details" : "View details"}
                          <span>{isExpanded ? "−" : "+"}</span>
                        </button>

                        {isExpanded && (
                          <div
                            id={detailsId}
                            className="filing-expanded-details"
                          >
                            {getFilingDetails(filing)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="filing-empty">
            <div className="filing-empty-icon">⌕</div>

            <h3>No matching filings found</h3>

            <p>
              Try another search term or change the filing type filter.
            </p>

            <button
              type="button"
              className="clear-filters-button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <p className="filing-footer-note">
        Filing information is displayed from the original source records.
        Original and duplicate records are retained.
      </p>
    </section>
  );
}

export default FilingHistory;
