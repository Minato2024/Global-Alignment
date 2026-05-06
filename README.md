# 🧬 Needleman-Wunsch Global Alignment System

**CSC 442 — Computational Biology & Interdisciplinary Studies**
Faculty of Physical Sciences, Department of Computer Science
2024/2025 Second Semester

## Project Overview

An interactive web application that demonstrates **global sequence alignment** using the **Needleman-Wunsch dynamic programming algorithm**. The application visualizes the scoring matrix, shows step-by-step calculations for each cell, highlights the optimal traceback path, and displays the final aligned sequences.

## Core Features

### 1. Sequence Input
- Enter two sequences (DNA, RNA, or protein)
- Customizable scoring parameters:
  - **Match Score** (default: +1)
  - **Mismatch Penalty** (default: -1)
  - **Gap Penalty** (default: -2)

### 2. Scoring Matrix Visualization
- Full dynamic programming matrix displayed as an interactive grid
- **Color coding:**
  - 🟢 Green — Match cells
  - 🔴 Red — Mismatch cells
  - 🟡 Yellow — Optimal traceback path
  - 🔵 Blue — Current animation step
- **Direction arrows** in each cell showing traceback direction

### 3. Hover Tooltips (Core Requirement)
Every cell shows a detailed tooltip on hover explaining:
- **Diagonal calculation:** `matrix[i-1][j-1] + match/mismatch`
- **Top calculation:** `matrix[i-1][j] + gap`
- **Left calculation:** `matrix[i][j-1] + gap`
- **Selected value:** Maximum of the three options
- **Reason:** Why this value was selected (match vs mismatch, max rule)

### 4. Step-by-Step Animation
- Animate the matrix filling process cell by cell
- Watch the dynamic programming algorithm in action
- Stop/resume animation at any time

### 5. Optimal Alignment Display
- Final aligned sequences with visual connectors
- Match (`|`), mismatch (`×`), and gap (` `) indicators
- Alignment statistics: score, matches, mismatches, gaps

### 6. Responsive Design
- Works on desktop, tablet, and mobile
- Clean, modern UI with smooth transitions

## Algorithm Details

### Needleman-Wunsch Algorithm

1. **Initialize:** First row and column filled with cumulative gap penalties
2. **Fill matrix:** For each cell, compute:
   ```
   score = max(
       diagonal + (match_score if chars match else mismatch_penalty),
       top + gap_penalty,
       left + gap_penalty
   )
   ```
3. **Traceback:** Start from bottom-right, follow arrows back to top-left
4. **Build alignment:** Reconstruct aligned sequences from path

## Technical Stack

- **Backend:** Python Flask
- **Frontend:** Vanilla JavaScript (no frameworks)
- **Styling:** Custom CSS with CSS variables
- **Fonts:** Inter (UI) + JetBrains Mono (monospace sequences)

## Running Locally

```bash
# Install dependencies
pip install -r requirements.txt

# Run the application
python app.py

# Open in browser
http://localhost:5000
```

## Deployment

### Render
1. Push to GitHub
2. Create Web Service on [render.com](https://render.com)
3. Build: `pip install -r requirements.txt`
4. Start: `gunicorn app:app`

### Railway / PythonAnywhere
Same process as other CSC442 projects.

## File Structure

```
project3/
├── app.py                  # Flask backend + algorithm
├── requirements.txt        # Dependencies
├── Procfile               # Hosting config
├── README.md              # Documentation
├── .gitignore             # Git exclusions
├── templates/
│   └── index.html         # Single-page application
├── static/
│   ├── css/
│   │   └── style.css      # Stylesheet
│   └── js/
│       └── app.js         # Frontend logic
```

## Example

**Input:**
- Sequence 1: `GATTACA`
- Sequence 2: `GCATGCU`
- Match: +1, Mismatch: -1, Gap: -2

**Output:**
```
G-ATTACA
GCA-TGCU
```
**Score:** -1

## Keyboard Shortcuts

- `Ctrl + Enter` — Generate Alignment

## Author
Individual Assignment — CSC 442, 400 Level
