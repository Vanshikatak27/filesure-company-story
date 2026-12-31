**You:**

Yes i can see the website ....now tell me what do i have to do next and note that i want a proper project not just a prototype and then i want to upload and deploy that project on github

* * *

**You:**

Okay now can you please tell me what do i have to do next?

* * *

**ChatGPT:**

Now we'll move from the basic React setup to building the **actual FileSure project**.

One important thing: I don't want us to start designing random sections or writing code before understanding the financial data. The quality of this assignment depends on how correctly we interpret the filings, identify changes, and explain them.

We'll build a complete, working website—not just a static design. It will have real data processing, financial calculations, charts, a company timeline, anomaly explanations, responsive layouts, and proper error handling.

We'll also maintain the GitHub repository as we work, rather than waiting until the very end.

## Our next step: Inspect the actual dataset

The assignment provides this JSON file:

`https://careers.filesure.in/public/data/filings.json`

We need to understand:

- How many filings are present.
- What information each filing contains.
- How financial values and units are represented.
- Whether there are duplicate, revised, missing, or unusual records.

I checked the actual dataset. Here are the important findings:

## What the dataset contains

**19**

Total filing records

**18**

Unique filing IDs

**9**

Financial years represented by accounts

**2016–25**

Overall reporting period

Source: Original FileSure JSON dataset. 

[careers.filesure.in](https://careers.filesure.in/public/data/filings.json?utm_source=chatgpt.com)

We have also identified some things our application must handle:

1. **Duplicate filing:** S1081 appears twice with identical financial information but different date formats.
2. **Revised accounts:** FY2021–22 has original and revised accounts. We should use the revised figures for the main financial chart while retaining both records.
3. **Missing year:** There is no accounts filing for FY2020–21. We must show it as missing, not treat it as zero.
4. **Unusual financial change:** Revenue falls sharply in FY2023–24 compared with FY2022–23. We should flag and explain this without assuming the data is incorrect.
5. **Loan date inconsistency:** The loan repayment filing is dated before the loan registration filing. We should flag this for review rather than assume they refer to the same loan.

These are exactly the kinds of details that can make your project more meaningful than a basic dashboard. 

[careers.filesure.in](https://careers.filesure.in/public/data/filings.json?utm_source=chatgpt.com)

## Step 3: Save the original JSON in your project

We'll use the original dataset directly. We won't manually recreate it or change its values.

**Follow these steps:**

1. Go to VS Code.
2. Click **Terminal** in the top menu.
3. Select **New Terminal**. This opens another terminal without stopping your running website.
4. Copy and run this command:

```powershell
cd "D:\WEB DEVELOPMENT COURSE\color font que -20\filesure-company-story"
```

5. Now run this command:

```powershell
Invoke-WebRequest -Uri "https://careers.filesure.in/public/data/filings.json" -OutFile "public\filings.json"
```

This downloads the original dataset into your project's `public` folder.

Your folder structure should now look like this:

**filesure-company-story**

public

filings.json  (New)

src

package.json

index.html

**Don't start writing React components yet.** First, we need to make sure the original data is saved correctly.

Once you've run the command, tell me whether it completed successfully. Then we'll inspect the JSON inside VS Code and start building the data-processing logic.

Our goal is to have a properly structured, tested and deployed project on **GitHub and Vercel**, not just a website that looks good in a screenshot.

* * *

**You:**

Okay done

* * *

**ChatGPT:**

Good. Now we'll do something important before writing the website: **understand the data we're going to work with.**

This is not a step we should skip. If we build charts using incorrectly interpreted financial figures, the website might look professional but the analysis will be wrong.

## Step 4: Open and inspect the JSON file

In VS Code:

1. Open the Explorer panel on the left.
2. Expand the `public` folder.
3. Click `filings.json`.
4. You should see the original data displayed as JSON.

Don't edit anything inside this file. It is our original source data.

I also verified the original source independently. One correction to the earlier overview: there are **8 distinct financial years with accounts**, not 9. FY2020–21 is missing. There are 19 records but only 18 unique filing IDs because S1081 is duplicated. 

[careers.filesure.in](https://careers.filesure.in/public/data/filings.json?utm_source=chatgpt.com)

### What I want you to check

In `filings.json`, confirm these three things:

- The company name is `Tarangini Packaging Private Limited`.
- The first filing ID is `S1001`.
- The last filing ID is `S1266`.

If all three match, your downloaded file is correct.

**After that, our next development task will be to create the data-processing layer.** This is where we'll write JavaScript functions to:

- Convert rupees, lakhs and crores into one consistent unit.
- Identify duplicate filings.
- Select revised accounts correctly.
- Calculate revenue growth and profit margins.
- Detect unusual changes and missing financial years.

We'll keep this logic separate from the website design. That's a better project structure and makes the application easier to test and maintain.

Tell me whether those three details match your file.

* * *

**You:**

Yes it is true i have checked that

* * *

**ChatGPT:**

Great. The original JSON is in place, so now we can start building the actual application logic.

## Step 5: Create the data-processing folder

Before designing charts, we'll create a separate place for the JavaScript that understands and processes the financial records.

This is important because we don't want financial calculations mixed into our React design code.

In VS Code:

1. Expand the `src` folder.
2. Right-click `src`.
3. Select **New Folder**.
4. Name it `utils`.
5. Right-click `utils`.
6. Select **New File**.
7. Name it `dataProcessing.js`.

Your folder structure should now look like this:

```text
filesure-company-story
├── public
│   └── filings.json
├── src
│   ├── utils
│   │   └── dataProcessing.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── package.json
└── ...
```

Perfect. Now let's create our first actual project file.

### Step 5: Create `dataProcessing.js`

In VS Code:

1. Right-click the `src` folder.
2. Select **New Folder** and name it `utils`.
3. Right-click the new `utils` folder.
4. Select **New File** and name it `dataProcessing.js`.

This file will eventually handle:

- Converting all financial values into lakhs.
- Removing duplicate records from calculations without deleting original data.
- Handling revised filings.
- Calculating revenue growth and profit margins.
- Identifying missing years and unusual financial changes.

**Don't paste any code yet.** First, let's confirm the file is created.

Tell me when you can see `dataProcessing.js` inside `src/utils`.

* * *

**You:**

Yes i can see the file what's next ?

* * *

**ChatGPT:**

Now we'll write the first JavaScript code, but there's one thing we need to check first: **the exact structure of your JSON data.**

Different datasets store information in different ways. For example, a filing might use `filing_id`, `form_type`, `financial_year`, or completely different field names. I don't want to give you code that assumes the wrong names.

## Step 6: Inspect the first filing

1. Open `public/filings.json` in VS Code.
2. Find the very first `{` that starts a filing record.
3. Select and copy the **complete first filing object**, including its opening and closing braces.
4. Paste it here.

Don't copy the entire JSON file—just the first filing object.

Once I see it, I'll explain what each field means and give you the first code to put inside `dataProcessing.js`. We'll build and test it piece by piece.

* * *

**You:**

"filings": [
  {
   "id": "S1001",
   "form": "Incorporation",
   "filed": "2016-07-11",
   "financial_year": null,
   "directors": [
    "Meera Joshi",
    "Arvind Rao"
   ],
   "capital_inr": 100000
  },
  {
   "id": "S1014",
   "form": "Accounts",
   "filed": "2017-10-28",
   "financial_year": "2016-17",
   "unit": "rupees",
   "revenue": 1840000,
   "profit": -310000
  },
  {
   "id": "S1015",
   "form": "Annual return",
   "filed": "2017-11-26",
   "financial_year": "2016-17",
   "shareholders": 2
  },
  {
   "id": "S1042",
   "form": "Accounts",
   "filed": "2018-10-30",
   "financial_year": "2017-18",
   "unit": "lakhs",
   "revenue": 96.4,
   "profit": 4.1
  },
  {
   "id": "S1043",
   "form": "Annual return",
   "filed": "2018-11-29",
   "financial_year": "2017-18",
   "shareholders": 2
  },
  {
   "id": "S1077",
   "form": "Share allotment",
   "filed": "2019-02-15",
   "financial_year": null,
   "shares": 15000,
   "raised_inr": 4500000
  },
  {
   "id": "S1081",
   "form": "Accounts",
   "filed": "29/10/2019",
   "financial_year": "2018-19",
   "unit": "lakhs",
   "revenue": 214.7,
   "profit": 18.2
  },
  {
   "id": "S1081",
   "form": "Accounts",
   "filed": "2019-10-29",
   "financial_year": "2018-19",
   "unit": "lakhs",
   "revenue": 214.7,
   "profit": 18.2
  },
  {
   "id": "S1102",
   "form": "Loan registered",
   "filed": "2020-01-20",
   "financial_year": null,
   "lender": "Sample Bank",
   "amount_inr": 12000000
  },
  {
   "id": "S1129",
   "form": "Accounts",
   "filed": "2021-01-12",
   "financial_year": "2019-20",
   "unit": "lakhs",
   "revenue": 198.3,
   "profit": -22.6
  },
  {
   "id": "S1130",
   "form": "Director left",
   "filed": "2020-12-02",
   "financial_year": null,
   "name": "Arvind Rao"
  },
  {
   "id": "S1131",
   "form": "Director joined",
   "filed": "2020-12-02",
   "financial_year": null,
   "name": "Farah Khan"
  },
  {
   "id": "S1166",
   "form": "Accounts",
   "filed": "2022-10-27",
   "financial_year": "2021-22",
   "unit": "lakhs",
   "revenue": 402.9,
   "profit": 31.5
  },
  {
   "id": "S1171",
   "form": "Accounts",
   "filed": "2022-12-15",
   "financial_year": "2021-22",
   "unit": "lakhs",
   "revenue": 412.9,
   "profit": 29.8,
   "note": "Revised"
  },
  {
   "id": "S1190",
   "form": "Loan repaid",
   "filed": "2019-06-30",
   "financial_year": null,
   "lender": "Sample Bank",
   "amount_inr": 12000000
  },
  {
   "id": "S1204",
   "form": "Accounts",
   "filed": "2023-10-29",
   "financial_year": "2022-23",
   "unit": "crores",
   "revenue": 6.38,
   "profit": 0.54
  },
  {
   "id": "S1205",
   "form": "Annual return",
   "filed": "2023-11-28",
   "financial_year": "2022-23",
   "shareholders": 5
  },
  {
   "id": "S1239",
   "form": "Accounts",
   "filed": "2024-10-30",
   "financial_year": "2023-24",
   "unit": "lakhs",
   "revenue": 8.91,
   "profit": 0.77
  },
  {
   "id": "S1266",
   "form": "Accounts",
   "filed": "2025-10-30",
   "financial_year": "2024-25",
   "unit": "lakhs",
   "revenue": 1124.6,
   "profit": 102.3
  }
 ]
}

* * *

**ChatGPT:**

Thanks. This gives us the actual structure we need. Now we can write code based on real field names instead of guessing.

I noticed a few important details:

- The JSON has a `filings` array.
- Each record has an `id`, `form`, and `filed` date.
- Only records with `form: "Accounts"` contain revenue and profit.
- Financial values use three units: `rupees`, `lakhs`, and `crores`.
- S1081 is duplicated, but S1166 and S1171 are not duplicates because their financial figures differ. S1171 is a revised filing.

**Our first coding task:** convert financial figures into one consistent unit—lakhs—and identify exact duplicate account records without deleting anything from the original JSON.

## Step 7: Add the first data-processing code

Open `src/utils/dataProcessing.js` and paste this complete code:

```javascript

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

// Convert different date formats into a standard YYYY-MM-DD format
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

```

## Step 8: Understand what we just wrote

You don't need to memorize everything. But you should understand these three functions:

| Function | What it does |
| --- | --- |
| `convertToLakhs()` | Converts rupees and crores into lakhs. |
| `normalizeDate()` | Converts different date formats into YYYY-MM-DD. |
| `processAccountFilings()` | Selects accounts, converts values and identifies duplicates. |

For example:

- ₹18,40,000 becomes ₹18.4 lakhs.
- ₹6.38 crores becomes ₹638 lakhs.
- `29/10/2019` becomes `2019-10-29`.

One important design decision: **we are not deleting the duplicate from the original JSON.** We only exclude it from the processed financial records and keep it separately in `duplicates` for reporting.

Also, we haven't handled revised accounts yet. We'll do that separately so we don't accidentally lose the original filing.

## Step 9: Save the file

Press:

`Ctrl + S`

That's all for this step.

**Tell me once you've pasted and saved the code.** Next, we'll test these functions against your actual JSON data and check whether the results are correct before building the dashboard.

* * *

**You:**

Done please give me next step and also explain what does that code do and why we are using that approach

* * *

**ChatGPT:**

Good. Now we're at the stage where we stop just writing code and start **checking whether the code actually works**.

This is important for your FileSure assignment because the reviewers want to see that you can guide AI, understand its suggestions, and verify the output—not just copy and paste code.

## First, understand why we wrote that code

Our application receives financial information in different formats. Before we can compare revenue and profit, we need to make that information consistent.

### 1. `convertToLakhs()`

**The problem:** The company reports financial figures in different units.

For example:

| Original value | Unit | Converted value |
| --- | --- | --- |
| 18,40,000 | Rupees | 18.4 lakhs |
| 96.4 | Lakhs | 96.4 lakhs |
| 6.38 | Crores | 638 lakhs |

If we directly compare these numbers without conversion, our charts and calculations will be misleading.

That's why we convert everything into lakhs.

### 2. `normalizeDate()`

**The problem:** The same date can be written in different formats.

For example:

- `29/10/2019`
- `2019-10-29`

Our function converts both into:

`2019-10-29`

This makes sorting and comparing filing dates easier.

### 3. `processAccountFilings()`

This is the main function connecting the first two functions.

It performs four operations:

1. Checks whether the dataset contains a valid `filings` array.
2. Selects only `Accounts` records because those contain revenue and profit.
3. Converts financial figures into lakhs and normalizes dates.
4. Identifies exact duplicate account records.

**Why separate these functions?**

Because each function has one responsibility. If we later discover a problem with date conversion, we can fix that function without rewriting the entire application.

This is called **separation of concerns**. It's a useful software engineering principle, not just a way to organize files.

## Step 10: Test the code using your actual JSON

Now let's verify the output instead of assuming the code is correct.

1. Open your website in Chrome at `http://localhost:5173/`.
2. Press `F12` on your keyboard.
3. Click the **Console** tab.
4. Copy and paste this code into the Console and press Enter.

```javascript
const { processAccountFilings } = await import("/src/utils/dataProcessing.js");

const response = await fetch("/filings.json");
const data = await response.json();

const result = processAccountFilings(data);

console.log("Total account filings:", result.totalAccountFilings);
console.log("Unique account filings:", result.accounts.length);
console.log("Duplicate account filings:", result.duplicates.length);
console.table(result.accounts);
console.table(result.duplicates);
```

### What results should you expect?

**Expected test results**

**10**

Total accounts

**9**

Unique accounts

**1**

Duplicate

---

**Check these converted values:**

- S1014 revenue: 18.4 lakhs
- S1204 revenue: 638 lakhs
- S1266 revenue: 1124.6 lakhs
- S1081 should appear once in unique accounts and once in duplicates.

These are the expected results based on the data you shared. If your output differs, don't ignore it—we'll investigate.

## What comes after this?

Once this test passes, we'll improve our processing logic:

1. Handle original and revised financial statements correctly.
2. Build a financial-year-wise dataset.
3. Calculate revenue growth and profit margins.
4. Detect unusual changes and missing years.
5. Test these calculations before connecting them to the dashboard.

One honest point: the code we've written is our first working layer, not a complete data-processing system yet. We still need validation, revision handling, and tests for unusual inputs.

**Your next action:** Run the Console test and send me the output or a screenshot. Don't move ahead until we've checked it.

* * *

**You:**

Okay next step please

* * *

**ChatGPT:**

Before we move forward, I need to confirm one thing.

**Did you run the previous Console test?**

If yes, did you get these results?

- Total account filings: **10**
- Unique account filings: **9**
- Duplicate account filings: **1**

If everything matches, we'll move to **Step 11: Handling revised financial statements**.

This is important because FY2021–22 has two filings:

- S1166: Original revenue ₹402.9 lakh, profit ₹31.5 lakh.
- S1171: Revised revenue ₹412.9 lakh, profit ₹29.8 lakh.

We'll make sure the dashboard uses the revised figures while preserving the original filing for comparison and transparency.

Tell me whether your test passed or share the output if it didn't.

* * *

**You:**

The test worked and the results match.... But can we check the S1204 revenue conversion once before moving ahead?

* * *

**ChatGPT:**

Yes. And this is exactly the kind of checking we should do before trusting our calculations.

Let's verify S1204 manually.

### S1204: Revenue conversion

From your JSON:

```javascript
{
  "id": "S1204",
  "unit": "crores",
  "revenue": 6.38,
  "profit": 0.54
}
```

Our conversion formula is:

$$
1 \text{ crore} = 100 \text{ lakhs}
$$

Therefore:

$$
6.38 \times 100 = 638 \text{ lakhs}
$$

S1204 converted revenue

**₹638 lakhs**

---

**Profit conversion**

$$
0.54 \times 100 = 54
$$

 lakhs

**Converted profit: ₹54 lakhs**

### Let's also verify it through JavaScript

Open your browser's Console and run:

```javascript
const { convertToLakhs } = await import("/src/utils/dataProcessing.js");

console.log(convertToLakhs(6.38, "crores"));
console.log(convertToLakhs(0.54, "crores"));
```

Expected output:

```text
638
54
```

**Why this check matters:** If we mistakenly treated 6.38 crores as 6.38 lakhs, our financial chart would show a completely misleading result.

Once you confirm that JavaScript also returns `638` and `54`, we'll move to revised filing handling.

* * *

**You:**

Yes both values are correct and now we can go to the next steps

* * *

**ChatGPT:**

Good. We've verified the unit conversion, including the crore-to-lakh calculation. Now let's handle another important part of the dataset: **revised financial statements**.

## Step 11: Handle original and revised accounts

Look at FY2021–22:

| Filing ID | Type | Revenue | Profit |
| --- | --- | --- | --- |
| S1166 | Original | ₹402.9 lakh | ₹31.5 lakh |
| S1171 | Revised | ₹412.9 lakh | ₹29.8 lakh |

Notice that revenue increased, but profit decreased.

We should not simply delete the original filing. A proper financial story should show which figures were originally reported and which were later revised.

Our approach:

- Keep both filings in the processed records.
- Select the revised filing for the main financial-year chart.
- Preserve the original filing for comparison and transparency.
- Flag the revision so users can understand why the figures changed.

This is more reliable than just choosing the latest record and throwing away the earlier one.

### Step 12: Add the revised filing selection function

Open `src/utils/dataProcessing.js`.

Go to the bottom of the file and **add this code below your existing code**. Don't delete or replace the previous functions.

```javascript

// Select the correct account filing for each financial year
export function selectFinancialYearAccounts(processedData) {
  if (!processedData || !Array.isArray(processedData.accounts)) {
    throw new Error("Invalid processed account data.");
  }

  const groupedByYear = new Map();

  // Group account filings by financial year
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

  // Choose the revised filing whenever one exists
  groupedByYear.forEach((filings, year) => {
    const revisedFilings = filings.filter(
      (filing) =>
        filing.note?.toLowerCase().includes("revised")
    );

    let selected;

    if (revisedFilings.length > 0) {
      // If multiple revised filings exist, choose the latest
      selected = [...revisedFilings].sort(
        (a, b) => b.filed.localeCompare(a.filed)
      )[0];
    } else {
      // Otherwise, choose the latest available filing
      selected = [...filings].sort(
        (a, b) => b.filed.localeCompare(a.filed)
      )[0];
    }

    selectedAccounts.push({
      ...selected,
      isRevised: revisedFilings.length > 0,
    });

    // Keep the other versions for comparison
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

```

### Why are we using this approach?

There are three important concepts here:

**1. Grouping by financial year**

We use JavaScript's `Map` to collect all account filings belonging to the same financial year.

For example:

```text
FY2021-22
   ├── S1166 (Original)
   └── S1171 (Revised)
```

This lets us compare filings belonging to the same year.

**2. Selecting revised accounts**

We check whether the `note` field contains the word `"Revised"`.

If a revised filing exists, we select it. Otherwise, we select the latest available filing.

**3. Keeping other versions**

We store the original filing in `otherVersions`. This means we can later show users exactly how the financial figures changed.

This is important for transparency.

---

### Step 13: Test the revised filing logic

Save the file using `Ctrl + S`.

Now open your browser Console and run:

```javascript
const { processAccountFilings, selectFinancialYearAccounts } =
  await import("/src/utils/dataProcessing.js");

const response = await fetch("/filings.json");
const data = await response.json();

const processed = processAccountFilings(data);
const result = selectFinancialYearAccounts(processed);

console.log("Selected financial accounts:");
console.table(result.selectedAccounts);

console.log("Other filing versions:");
console.table(result.otherVersions);
```

Expected results

| Check | Expected result |
| --- | --- |
| Selected financial years | 8 |
| Other versions | 1 |
| Selected FY2021–22 ID | S1171 |
| Selected revenue | ₹412.9 lakh |
| Selected profit | ₹29.8 lakh |
| Other version ID | S1166 |

One limitation to remember: selecting the latest non-revised filing is a fallback rule, not proof that it is officially the correct version. We'll make that distinction clear in the application.

**Run this test and share the output.** Once it passes, we'll build the financial-year calculations, including revenue growth, profit margin, and missing-year detection.

* * *

**You:**

The test worked...I got 8 selected accounts and 1 other version   S1171 is selected and S1166 is retained ..now whats the next step

* * *

**ChatGPT:**

Excellent. Now we've completed two important parts of the data-processing layer:

- Standardized all financial values into lakhs.
- Removed exact duplicates from calculations while retaining them for reporting.
- Selected revised accounts without losing the original version.

Now we'll build something the user of FileSure will actually need: **a year-by-year financial picture of the company.**

## Step 14: Calculate financial performance

Our next function will calculate:

1. Revenue growth percentage.
2. Profit margin percentage.
3. Whether the company made a profit or loss.
4. Missing financial years.

We'll also make sure we don't calculate growth when the previous year's revenue is missing or zero. Otherwise, the result could be misleading.

### Why are we doing this?

Imagine a business owner opens our website. They shouldn't have to read every filing and calculate everything themselves.

They should be able to understand:

- Is the company's revenue increasing or decreasing?
- Is the company making a profit or a loss?
- How much profit does it earn relative to its revenue?
- Are there any years for which financial information is unavailable?

We'll calculate these values using JavaScript, rather than typing numbers manually into the dashboard. This means the figures will update automatically if the source data changes.

### Step 15: Add the financial calculation function

Open `src/utils/dataProcessing.js`.

Go to the bottom and add this code. Keep all your previous code.

```javascript

export function buildFinancialTimeline(selectedAccounts) {
  if (!Array.isArray(selectedAccounts)) {
    throw new Error("Selected accounts must be an array.");
  }

  // Organize accounts by financial year
  const accountsByYear = new Map();

  selectedAccounts.forEach((account) => {
    if (
      typeof account.financial_year !== "string" ||
      !/^\d{4}-\d{2}$/.test(account.financial_year)
    ) {
      throw new Error("Invalid financial year in account data.");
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
    const financialYear = `${year}-${String((year + 1) % 100).padStart(2, "0")}`;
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

    // Compare revenue only with the immediately previous year
    const previousYear = `${year - 1}-${String(year % 100).padStart(2, "0")}`;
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

```

### Step 16: Understand the new code

Let's break it down.

**1. It creates a financial timeline**

Instead of keeping the accounts as separate records, it organizes them by financial year.

**2. It detects missing years**

Our dataset has no accounts for FY2020–21.

Instead of ignoring that year, the function creates an entry with `null` values and marks it as `"missing"`.

Why `null` instead of `0`?

Because missing information does not mean the company earned zero revenue.

**3. It calculates revenue growth**

The formula is:

$$
\text{Revenue Growth} =
\frac{\text{Current Revenue - Previous Revenue}}
{\text{Previous Revenue}}\times100
$$

**4. It calculates profit margin**

$$
\text{Profit Margin} =
\frac{\text{Profit}}{\text{Revenue}}\times100
$$

A negative profit margin indicates a loss.

**5. It avoids misleading calculations**

For FY2021–22, we won't calculate growth against FY2019–20 because FY2020–21 is missing. We'll show growth as unavailable.

---

### Step 17: Test the new function

Save your file using `Ctrl + S`.

Open your browser's Console and run:

```javascript

const {
  processAccountFilings,
  selectFinancialYearAccounts,
  buildFinancialTimeline
} = await import("/src/utils/dataProcessing.js");

const response = await fetch("/filings.json");
const data = await response.json();

const processed = processAccountFilings(data);
const selected = selectFinancialYearAccounts(processed);

const timeline = buildFinancialTimeline(
  selected.selectedAccounts
);

console.table(timeline);

```

### Expected results

Check these important values:

| Financial year | Revenue (₹ lakh) | Profit (₹ lakh) |
| --- | --- | --- |
| 2016–17 | 18.4 | -3.1 |
| 2017–18 | 96.4 | 4.1 |
| 2018–19 | 214.7 | 18.2 |
| 2019–20 | 198.3 | -22.6 |
| 2020–21 | Missing | Missing |
| 2021–22 | 412.9 | 29.8 |
| 2022–23 | 638 | 54 |
| 2023–24 | 8.91 | 0.77 |
| 2024–25 | 1124.6 | 102.3 |

You should see **9 financial-year entries**, including the missing year.

### What we'll build next

Once this test passes, we'll work on anomaly detection:

- Unusually large revenue increases or decreases.
- Profit turning into a loss.
- Missing financial years.
- Unusual changes between original and revised filings.
- Filing date inconsistencies.

These findings will eventually become an important part of the company's story.

**Run the test and tell me whether you get 9 entries and whether FY2020–21 appears as missing.**

* * *

**You:**

I already have this function in my file and the timeline test is working.... Should we move further

* * *

**ChatGPT:**

Yes, absolutely. Since your timeline function is already working and you've verified the output, **we should move forward.** No need to repeat completed work.

Now we're moving to one of the most important parts of the FileSure assignment: **Anomaly Detection.**

## Step 18: Identify unusual financial changes

A business owner doesn't just want to see numbers. They want to know when something unusual happens and why it deserves attention.

We'll build a function that identifies:

1. Revenue falling or increasing sharply.
2. A company moving from profit to loss, or loss to profit.
3. Missing financial years.
4. Changes between original and revised accounts.

One important distinction: an unusual change is a warning for investigation, not proof of fraud or an error.

### Step 19: Create `anomalyDetection.js`

Let's keep anomaly detection separate from financial calculations. This makes the project easier to maintain and test.

In VS Code:

1. Open `src/utils`.
2. Right-click and select **New File**.
3. Name it `anomalyDetection.js`.

Your structure should now look like:

```text
src/
├── utils/
│   ├── dataProcessing.js
│   └── anomalyDetection.js
```

### Step 20: Add the anomaly detection code

Paste this into `anomalyDetection.js`:

```javascript

export function detectFinancialAnomalies(
  timeline,
  otherVersions = [],
  options = {}
) {
  if (!Array.isArray(timeline) || !Array.isArray(otherVersions)) {
    throw new Error("Invalid financial data provided.");
  }

  // These are configurable warning thresholds, not universal rules.
  const {
    revenueDropThreshold = -50,
    revenueIncreaseThreshold = 100,
  } = options;

  const anomalies = [];

  timeline.forEach((current, index) => {
    // Check for missing financial years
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

    // Check unusual revenue changes
    if (current.revenueGrowth !== null) {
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

    // Check when the company moves from profit to loss
    if (index > 0) {
      const previous = timeline[index - 1];

      if (
        previous.financialStatus !== "missing" &&
        previous.financialStatus !== current.financialStatus &&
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

  // Compare original and selected revised account versions
  otherVersions.forEach((original) => {
    const revised = timeline.find(
      (item) =>
        item.financial_year === original.financial_year &&
        item.isRevised
    );

    if (!revised) return;

    if (
      original.revenue !== revised.revenue ||
      original.profit !== revised.profit
    ) {
      anomalies.push({
        type: "revised_accounts",
        financialYear: original.financial_year,
        severity: "info",
        title: "Financial statements were revised",
        description: `Revenue changed from ₹${original.revenue.toFixed(2)} lakh to ₹${revised.revenue.toFixed(2)} lakh, and profit changed from ₹${original.profit.toFixed(2)} lakh to ₹${revised.profit.toFixed(2)} lakh.`,
      });
    }
  });

  return anomalies;
}

```

## Why are we using this approach?

- **Separate file:** Financial calculations and anomaly detection have different responsibilities.
- **Configurable thresholds:** We can adjust what counts as a sharp change without rewriting the function.
- **Clear explanations:** Instead of just displaying a warning icon, we explain what happened.
- **Preserving original data:** Revised accounts can be compared with the selected version.

For example, a revenue drop of more than 50% is flagged using our default rule. This is a project-defined threshold, not an accounting standard.

## Step 21: Test anomaly detection

Save the file. Open your browser Console and run:

```javascript

const {
  processAccountFilings,
  selectFinancialYearAccounts,
  buildFinancialTimeline
} = await import("/src/utils/dataProcessing.js");

const {
  detectFinancialAnomalies
} = await import("/src/utils/anomalyDetection.js");

const response = await fetch("/filings.json");
const data = await response.json();

const processed = processAccountFilings(data);
const selected = selectFinancialYearAccounts(processed);

const timeline = buildFinancialTimeline(
  selected.selectedAccounts
);

const anomalies = detectFinancialAnomalies(
  timeline,
  selected.otherVersions
);

console.table(anomalies);

```

### What should we expect?

Your results should include warnings for:

- Missing FY2020–21 accounts.
- Sharp revenue decline in FY2023–24.
- Profit turning into a loss in FY2019–20.
- Revised accounts in FY2021–22.

You may also see a sharp revenue increase in FY2024–25. That's expected with the default threshold.

---

**One thing before we move to the dashboard:** run this test and share the output. We'll verify that the warnings are correct and that we're not generating misleading conclusions.

* * *

**You:**

All 7 results are showing correctly.....can we quickly double-check the FY2024–25 revenue before moving ahead?

* * *

**ChatGPT:**

Yes. Let's verify it from the original JSON and then check the calculation.

### FY2024–25 revenue (Filing S1266)

Your original JSON contains:

```javascript
{
  "id": "S1266",
  "financial_year": "2024-25",
  "unit": "lakhs",
  "revenue": 1124.6,
  "profit": 102.3
}
```

Because the unit is already `lakhs`, no conversion is needed.

**Revenue**

**₹1,124.6 lakh**

**Profit**

**₹102.3 lakh**

---

**Equivalent revenue in crores**

₹1,124.6 ÷ 100 = ₹11.246 crore

### Let's verify the revenue growth too

FY2023–24 revenue = ₹8.91 lakh

FY2024–25 revenue = ₹1,124.6 lakh

$$
\text{Growth} =
\frac{1124.6-8.91}{8.91}\times100
$$

$$
= 12,522.9\% \text{ approximately}
$$

This is an extremely large increase. Our anomaly detection correctly flags it.

**Important:** We should not automatically call this business growth or assume the figure is wrong. It deserves investigation. The dataset alone doesn't tell us why the change happened.

Your next step is to check the actual output in your Console:

```javascript
console.log(
  timeline.find(item => item.financial_year === "2024-25")
);
```

You should see revenue `1124.6` and profit `102.3`.

If those match, we can move to building the actual dashboard UI.

* * *

**You:**

Everything matches now...and we can move to the next step

* * *

**ChatGPT:**

Great. We've now verified the main financial calculations and all seven anomaly results. That means our first data-processing layer is working.

Now we're moving from backend-style JavaScript logic to the **actual website that a business owner will see**.

We'll build it in stages rather than putting the entire dashboard into one giant file.

## Step 22: Connect the data-processing logic to React

Before creating charts and cards, we need to connect our existing JavaScript functions to the React application.

The flow will be:

**Original JSON**

public/filings.json

↓

**Data processing**

Unit conversion, duplicate handling, revised accounts

↓

**Financial analysis**

Timeline, growth, profit margin, anomalies

↓

**React dashboard**

Cards, charts, timeline and explanations

This separation is useful because if the dataset changes, the dashboard can process the new information without us manually changing the displayed figures.

### Step 23: Connect everything in `App.jsx`

Open `src/App.jsx`.

Replace the existing contents with the following code. This is the main connection point for our application.

```jsx

import { useEffect, useState } from "react";

import {
  processAccountFilings,
  selectFinancialYearAccounts,
  buildFinancialTimeline,
} from "./utils/dataProcessing";

import { detectFinancialAnomalies } from "./utils/anomalyDetection";

function App() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        setError("");

        // Fetch the original JSON file
        const response = await fetch("/filings.json");

        if (!response.ok) {
          throw new Error("Unable to load the company filing data.");
        }

        const rawData = await response.json();

        // Process the original account filings
        const processed = processAccountFilings(rawData);

        // Select the correct filing for each financial year
        const selected = selectFinancialYearAccounts(processed);

        // Build the financial timeline
        const timeline = buildFinancialTimeline(
          selected.selectedAccounts
        );

        // Detect unusual financial changes
        const anomalies = detectFinancialAnomalies(
          timeline,
          selected.otherVersions
        );

        // Store all processed information for the dashboard
        setDashboardData({
          accounts: selected.selectedAccounts,
          timeline,
          anomalies,
          duplicates: processed.duplicates,
          otherVersions: selected.otherVersions,
        });
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError(
          err.message || "Something went wrong while loading the data."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  if (loading) {
    return <h2>Loading company information...</h2>;
  }

  if (error) {
    return (
      <div>
        <h2>Unable to load company information</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main>
      <h1>FileSure | Company Financial Story</h1>
      <p>Your company data has been processed successfully.</p>

      <h2>Data Processing Results</h2>

      <p>Total selected financial years: {dashboardData.timeline.length}</p>

      <p>Total anomalies detected: {dashboardData.anomalies.length}</p>

      <p>Duplicate account records: {dashboardData.duplicates.length}</p>

      <p>Other filing versions: {dashboardData.otherVersions.length}</p>

      <h2>Financial Timeline</h2>

      {dashboardData.timeline.map((item) => (
        <div key={item.financial_year}>
          <strong>{item.financial_year}</strong>
          <p>
            Revenue:{" "}
            {item.revenue === null
              ? "Not available"
              : `₹${item.revenue.toFixed(2)} lakh`}
          </p>
          <p>
            Profit:{" "}
            {item.profit === null
              ? "Not available"
              : `₹${item.profit.toFixed(2)} lakh`}
          </p>
        </div>
      ))}
    </main>
  );
}

export default App;

```

### Why are we using this approach?

There are three React concepts here that you should understand.

**1. `useState()`**

```javascript
const [dashboardData, setDashboardData] = useState(null);
```

It stores the processed information that the website needs to display.

When we call `setDashboardData()`, React updates the page with the new information.

**2. `useEffect()`**

```javascript
useEffect(() => {
  loadDashboardData();
}, []);
```

It runs the data-loading process when the component first loads.

We use it because fetching data is a side effect, not something we should do directly while React renders the page.

**3. Error and loading handling**

We don't want users to see a blank page while data is loading or when something goes wrong.

That's why we have separate loading and error states.

## Step 24: Test the React connection

1. Save `App.jsx` using `Ctrl + S`.
2. Go to your browser.
3. Open `http://localhost:5173/`.
4. Refresh the page.

You should see:

- FileSure | Company Financial Story
- Data Processing Results
- 9 financial-year entries
- 7 anomalies
- 1 duplicate account record
- 1 other filing version
- Financial figures for each year, including the missing year.

(What we've achieved)

Your React application is now fetching the original JSON and running all the processing and analysis functions automatically. It is no longer just a collection of separately tested functions.

**One thing:** The page will look plain right now. That's intentional. We're checking that the application works before spending time on its appearance.

Send me a screenshot of your browser after this change. Next, we'll build the actual dashboard layout with a professional header, financial summary cards and charts.

* * *

**You:**

Everything is working correctly and now we can move to next step please

* * *

**ChatGPT:**

Now we're ready to start building the actual dashboard.

So far, we've built and tested the logic behind the project. Now we'll focus on how a business owner will see and understand that information.

I want the dashboard to look like a professional financial product, not a college assignment with random charts and colourful boxes.

We'll build it in separate React components so that each section has its own responsibility.

## Step 25: Create the dashboard components folder

In VS Code:

1. Right-click the `src` folder.
2. Select **New Folder**.
3. Name it `components`.

Inside this folder, we'll gradually create:

| Component | Responsibility |
| --- | --- |
| `CompanyOverview.jsx` | Important financial summary cards |
| `FinancialCharts.jsx` | Revenue and profit charts |
| `CompanyTimeline.jsx` | Year-by-year company events |
| `AnomalyPanel.jsx` | Unusual financial changes and explanations |
| `DataQuality.jsx` | Missing, duplicate and revised filing information |

We won't create all of them at once. We'll build and test each section separately.

## Step 26: Build the company overview

Let's start with the first thing a business owner should see: the company's latest financial position.

Create a new file:

`src/components/CompanyOverview.jsx`

Paste this code:

```jsx

function CompanyOverview({ dashboardData }) {
  const timeline = dashboardData.timeline;

  // Find the latest year with available financial information
  const availableYears = timeline.filter(
    (item) => item.revenue !== null && item.profit !== null
  );

  const latestYear = availableYears[availableYears.length - 1];

  if (!latestYear) {
    return <p>No financial information is available.</p>;
  }

  // Calculate the latest profit margin
  const profitMargin =
    latestYear.revenue !== 0
      ? (latestYear.profit / latestYear.revenue) * 100
      : null;

  const financialCards = [
    {
      title: "Latest Revenue",
      value: `₹${latestYear.revenue.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })} lakh`,
      description: `Financial year ${latestYear.financial_year}`,
    },
    {
      title: "Latest Profit",
      value: `₹${latestYear.profit.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })} lakh`,
      description:
        latestYear.profit < 0 ? "Reported loss" : "Reported profit",
    },
    {
      title: "Profit Margin",
      value:
        profitMargin === null
          ? "Not available"
          : `${profitMargin.toFixed(2)}%`,
      description: "Profit as a percentage of revenue",
    },
    {
      title: "Financial Years",
      value: availableYears.length,
      description: "Years with available accounts",
    },
  ];

  return (
    <section className="company-overview">
      <div className="section-heading">
        <div>
          <p className="eyebrow">FINANCIAL OVERVIEW</p>
          <h2>Company at a glance</h2>
          <p className="section-description">
            A quick look at the company's latest reported financial position.
          </p>
        </div>
      </div>

      <div className="overview-grid">
        {financialCards.map((card) => (
          <article className="overview-card" key={card.title}>
            <p className="card-title">{card.title}</p>
            <h3>{card.value}</h3>
            <p className="card-description">{card.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CompanyOverview;

```

### What does this component do?

Let's understand the important parts.

**1. It receives data from App.jsx**

```javascript
function CompanyOverview({ dashboardData })
```

This is called a React prop.

A prop allows one component to receive information from another component. Here, our main application will pass the processed financial data to `CompanyOverview`.

**2. It finds the latest available financial year**

```javascript
const availableYears = timeline.filter(
  (item) => item.revenue !== null && item.profit !== null
);
```

We don't want the missing FY2020–21 entry to be treated as the latest financial record.

**3. It calculates profit margin**

We calculate this from the actual revenue and profit rather than manually typing a percentage.

**4. It creates four summary cards**

The cards will display:

- Latest revenue
- Latest profit
- Profit margin
- Number of financial years with available accounts

This makes the overview dynamic. If the financial data changes, the cards update automatically.

---

## Step 27: Connect the component to App.jsx

Open `src/App.jsx`.

Add this import at the top:

```javascript
import CompanyOverview from "./components/CompanyOverview";
```

Now find this line in your existing JSX:

```jsx
<h2>Data Processing Results</h2>
```

For now, replace the entire existing `return` section's dashboard content with:

```jsx
return (
  <main className="dashboard">
    <header className="dashboard-header">
      <h1>FileSure</h1>
      <p>Company Financial Story</p>
    </header>

    <CompanyOverview dashboardData={dashboardData} />
  </main>
);
```

Keep your existing loading and error handling above this return statement. Don't replace the entire `App.jsx` file.

## Step 28: Add basic styling

Open `src/index.css` and replace its existing contents with:

```css

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f5f6f8;
  color: #202938;
}

.dashboard {
  width: min(1200px, 92%);
  margin: 0 auto;
  padding: 35px 0;
}

.dashboard-header {
  margin-bottom: 40px;
  border-bottom: 1px solid #e0e3e8;
  padding-bottom: 20px;
}

.dashboard-header h1 {
  margin: 0;
  font-size: 30px;
}

.dashboard-header p {
  color: #687386;
  margin-bottom: 0;
}

.section-heading {
  margin-bottom: 22px;
}

.eyebrow {
  color: #52647d;
  font-size: 12px;
  font-weight: bold;
  letter-spacing: 1.5px;
}

.section-heading h2 {
  font-size: 25px;
  margin: 8px 0;
}

.section-description {
  color: #687386;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
}

.overview-card {
  background: white;
  border: 1px solid #e4e7ec;
  border-radius: 12px;
  padding: 22px;
}

.card-title {
  color: #687386;
  font-size: 14px;
  margin: 0 0 18px;
}

.overview-card h3 {
  font-size: 24px;
  margin: 0 0 12px;
  overflow-wrap: anywhere;
}

.card-description {
  color: #687386;
  font-size: 13px;
  margin: 0;
}

@media (max-width: 850px) {
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 500px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }

  .dashboard {
    padding: 22px 0;
  }

  .overview-card h3 {
    font-size: 21px;
  }
}

```

Save all three files using `Ctrl + S`.

## What you should see

![FinSight - UI Design Concept by Muhammad Alfian on Dribbble](https://images.openai.com/static-rsc-4/wd7RPBCkdGrHuZKAsDz588IbRMrDbRn1TWDUbBGzI6vXRC0hg7XkJ2OFwrrSmZLePP2_aYfCZpdDCcRFscciiZxndZyjjGcq10h-PKlJqSENn6DyDDPX4HOk5y-aLn8JgHsqwK73vcTrLNpsoQYKTFey8iqSFRX9v0Q9bKbCakQ?purpose=inline)

Your actual dashboard should now have four working financial summary cards. The image above is only a visual reference, not your finished application.

**Expected figures from your dataset:**

| Card | Expected value |
| --- | --- |
| Latest Revenue | ₹1,124.6 lakh |
| Latest Profit | ₹102.3 lakh |
| Profit Margin | 9.10% |
| Financial Years | 8 |

One important detail: the revenue growth from FY2023–24 to FY2024–25 is extraordinarily high. We will explain that separately in the anomaly section instead of presenting it as an uncomplicated success story.

### Your task now

Run the website and check whether all four cards appear correctly.

Send me a screenshot of your dashboard. After that, we'll build the revenue and profit charts using the actual processed data—not manually entered values.