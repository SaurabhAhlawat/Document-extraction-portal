# Analysis Report: `atlas-result.json`

## Overview

This file is the output of Azure Document Intelligence's **prebuilt-layout** model applied to an **Ontario Ministry of Health Laboratory Requisition** form (a single-page medical lab order PDF). The model extracts the document's complete visual and structural layout into multiple overlapping representations.

## Top-Level Structure

| Key               | Type                | Description                                                                                                   |
| ----------------- | ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `apiVersion`      | string              | Azure DI API version used (`2024-11-30`)                                                                      |
| `modelId`         | string              | Model used: `prebuilt-layout` (general layout extraction, not custom)                                         |
| `stringIndexType` | string              | How character offsets are counted (`textElements` = Unicode code points)                                      |
| `content`         | string (3625 chars) | Full extracted text of the document in reading order, with `:selected:`/`:unselected:` markers for checkboxes |
| `pages`           | array (1 item)      | Per-page geometry: words, lines, selection marks, dimensions                                                  |
| `tables`          | array (3 items)     | Detected tables with row/column cells and bounding regions                                                    |
| `paragraphs`      | array (157 items)   | Logical text blocks (each label, value, or checkbox state is its own)                                         |
| `styles`          | array (1 item)      | Handwritten text detection (spans identifying handwritten fields)                                             |
| `sections`        | array (1 item)      | Logical document section grouping the 157 paragraphs                                                          |
| `contentFormat`   | string              | Format hint: `text` (not `spreadsheet`)                                                                       |

## Why Fields Appear Repeatedly (e.g. "Rubella")

The same physical text on the page is represented in **5 different JSON subsections** simultaneously. This is **not a duplication error** -- each representation serves a distinct purpose.

Example: **"Rubella"** appears once on the physical PDF, but shows up in:

| Subsection       | Purpose                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `content`        | Full document text in reading order (1 occurrence in the continuous string, at offset 2123) |
| `pages[].words`  | Word-level geometry + OCR confidence + span offset into the content string                  |
| `pages[].lines`  | Line-level grouping of words (one visual line of text)                                      |
| `paragraphs[]`   | Logical paragraph/field grouping (a labeled form element)                                   |
| `tables[].cells` | Cell within a detected grid structure (row 6, col 7 = Immunology column)                    |

## Why "Hepatitis" Appears 6 Times in `words`

Unlike Rubella (1 physical instance x 5 representations), Hepatitis has **6 separate visual instances** on the form itself:

1. **"Viral Hepatitis (Check one only)"** -- section header
2. **"Acute Hepatitis"** -- checkbox option
3. **"Chronic Hepatitis"** -- checkbox option
4. **"Hepatitis A"** -- immune status option
5. **"Hepatitis B"** -- immune status option
6. **"Hepatitis C"** -- immune status option

Each is a distinct word at a different position on the form. Then each of those 6 instances also propagates into lines, paragraphs, and possibly table cells, compounding the apparent repetition.

## Section-by-Section Breakdown

### `content` (string, 3625 characters)

The complete extracted text of the entire page in reading order. Includes `:selected:` and `:unselected:` markers for checkbox states. This is the "readable" output suitable for full-text search, copy-paste, or LLM input.

### `pages[].words` (405 words)

Each word object contains:

- **`content`** -- the text of the word
- **`polygon`** -- 8 coordinates (4 corner points) accounting for page skew, in inches
- **`confidence`** -- OCR confidence score (0.0 to 1.0)
- **`span`** -- `{ offset, length }` pointing into the `content` string

Used for bounding-box positioning, confidence filtering, and spatial queries.

### `pages[].lines` (138 lines)

Groups contiguous words that sit on the same visual baseline. Each line has its own polygon and spans. Useful for reading-order reconstruction and line-level positioning.

### `pages[].selectionMarks` (61 marks)

Checkbox/radio states detected on the page. Each has:

- **`state`** -- `"selected"` or `"unselected"`
- **`confidence`** -- detection confidence (0.0 to 1.0)
- **`polygon`** -- bounding coordinates

Breakdown:

- **7 selected** (checked): OHIP/Insured, Sex=M, CBC (x2), Prenatal Antibody Screen, Repeat Prenatal Antibodies, Clinician tel.no.
- **54 unselected** (unchecked): everything else

These correspond to the `:selected:`/`:unselected:` tokens in the `content` string.

### `tables[0]` (5 rows x 2 cols, 9 cells)

The "Copy to Clinician/Practitioner" sub-form containing Last Name, First Name, and Address fields.

### `tables[1]` (26 rows x 9 cols, 200 cells)

The **main test-ordering grid**. This is the largest and most important table:

- **Left columns** = Biochemistry tests (Glucose, HbA1C, Creatinine, Uric Acid, Sodium, Potassium, ALT, Alk. Phosphatase, Bilirubin, Albumin, Lipid Assessment, etc.)
- **Right columns** = Hematology/Immunology/Microbiology (CBC, Prothrombin Time, Immunology, Pregnancy Test, Mononucleosis Screen, Rubella, Prenatal screens, Microbiology, etc.)
- Columns alternate between **test names** and their **adjacent selection marks**

### `tables[2]` (2 rows x 2 cols, 4 cells)

Specimen Collection section with Time and Date fields.

### `paragraphs[]` (157 entries)

Every visually distinct text block is its own paragraph. This includes:

- Labels like "Name" = 1 paragraph
- Filled-in values like "Gopal - Krishna" = 1 paragraph
- Each `:unselected:` checkbox state = its own paragraph

This granularity is **by design**: it enables programmatic label-value pairing on the form. For example, paragraph 74 is "Rubella" and paragraph 75 is the adjacent `:unselected:` checkbox state. About 40 of the 157 paragraphs are just checkbox-state entries.

### `styles[]` (1 entry)

Identifies handwritten regions with confidence 1.0. The spans cover these filled-in fields:

- "Gopal - Krishna" (clinician name)
- "123, MAIN" (address)
- "312310" (practitioner number)
- "413212" (CPSO number)
- "YYYYMMDD" (service date)
- "20310312" (health number)
- "20010120" (date of birth)
- "AA 120301201230" (telephone)
- "KUMARAN" (patient last name)
- "GOPALAN @ 123" (patient first name)

These were **handwritten** rather than pre-printed on the form.

### `sections[]` (1 section)

Groups the entire document into one logical section with 14 spans and references to 46 paragraph elements. Used for hierarchical document understanding and chapter-level grouping.

## Most Repeated Words

| Word        | Count | Reason                                                        |
| ----------- | ----- | ------------------------------------------------------------- |
| "of"        | 8     | Common preposition across the form                            |
| "-"         | 7     | Hyphens in names, field separators                            |
| "hr"        | 7     | Therapeutic Drug Monitoring time fields                       |
| "Hepatitis" | 6     | 6 distinct visual instances (section header + 5 test options) |
| "/"         | 5     | Slashes in labels like "Clinician/Practitioner"               |
| "Name"      | 5     | Repeated field labels across sub-forms                        |
| "for"       | 5     | Common preposition                                            |
| "Patient's" | 5     | Multiple patient-related field labels                         |
| "Time"      | 5     | Multiple time-related fields                                  |
| "Hepatitis" | 6     | 6 distinct visual instances on the form                       |

## Summary: The Overlap Model

The JSON uses a **layered, overlapping representation** of the same physical content:

| Layer            | Granularity   | Use Case                                              |
| ---------------- | ------------- | ----------------------------------------------------- |
| `content`        | Full document | Full-text search, copy-paste, LLM input               |
| `words`          | Per-word      | Bounding boxes, confidence filtering, spatial queries |
| `lines`          | Per-line      | Reading order, line-level positioning                 |
| `selectionMarks` | Per-checkbox  | Determining which form options are selected           |
| `tables`         | Per-cell      | Structured data extraction into rows/columns          |
| `paragraphs`     | Per-block     | Label-value pairing, form field extraction            |
| `styles`         | Per-span      | Identifying handwritten vs printed regions            |
| `sections`       | Per-section   | Document hierarchy, chapter-level grouping            |

The repetition is **by design**: each layer provides a different "view" of the same underlying text, optimized for different downstream tasks. The same word "Rubella" needs a polygon for UI overlay, a span offset for text search, a cell position for table extraction, and a paragraph grouping for form field logic -- hence it appears across multiple subsections.
