"""
Project 3 - Needleman-Wunsch Global Alignment System
CSC 442 - Computational Biology & Interdisciplinary Studies

A complete interactive web application demonstrating global sequence
alignment using the Needleman-Wunsch dynamic programming algorithm.
"""

from flask import Flask, render_template, request, jsonify

app = Flask(__name__)
app.secret_key = "needleman_wunsch_secret_key_2025"


# ==========================================
# NEEDLEMAN-WUNSCH ALGORITHM IMPLEMENTATION
# ==========================================

def needleman_wunsch(seq1, seq2, match_score, mismatch_penalty, gap_penalty):
    """
    Perform global sequence alignment using the Needleman-Wunsch algorithm.

    Args:
        seq1: First sequence (string)
        seq2: Second sequence (string)
        match_score: Score for matching characters (positive)
        mismatch_penalty: Penalty for mismatching characters (negative)
        gap_penalty: Penalty for gaps/insertions (negative)

    Returns:
        dict containing:
            - matrix: 2D list of scores
            - cell_details: Detailed computation for each cell
            - aligned_seq1: First aligned sequence
            - aligned_seq2: Second aligned sequence
            - alignment_score: Total alignment score
            - traceback_path: List of (row, col) coordinates in optimal path
            - match_count, mismatch_count, gap_count: Statistics
    """

    # Clean sequences - remove whitespace and convert to uppercase
    seq1 = seq1.strip().replace(" ", "").upper()
    seq2 = seq2.strip().replace(" ", "").upper()

    m = len(seq1)
    n = len(seq2)

    # Initialize scoring matrix and direction matrix
    # Matrix is (n+1) x (m+1) where rows = seq2, cols = seq1
    matrix = [[0 for _ in range(m + 1)] for _ in range(n + 1)]
    directions = [["" for _ in range(m + 1)] for _ in range(n + 1)]

    # Store detailed computation for each cell
    # Format: cell_details[row][col] = {
    #   "diagonal_value": float,
    #   "diagonal_calc": str,
    #   "top_value": float,
    #   "top_calc": str,
    #   "left_value": float,
    #   "left_calc": str,
    #   "selected_value": float,
    #   "reason": str,
    #   "direction": str  # "diag", "top", "left"
    # }
    cell_details = [[None for _ in range(m + 1)] for _ in range(n + 1)]

    # ==========================================
    # STEP 1: Initialize first row and column
    # ==========================================
    # First row: moving right = gap in seq2 (gap penalty accumulates)
    for j in range(m + 1):
        matrix[0][j] = j * gap_penalty
        if j == 0:
            cell_details[0][0] = {
                "diagonal_value": None,
                "diagonal_calc": "N/A (origin cell)",
                "top_value": None,
                "top_calc": "N/A (origin cell)",
                "left_value": None,
                "left_calc": "N/A (origin cell)",
                "selected_value": 0,
                "reason": "Origin cell initialized to 0",
                "direction": "origin"
            }
        else:
            cell_details[0][j] = {
                "diagonal_value": None,
                "diagonal_calc": "N/A (first row)",
                "top_value": None,
                "top_calc": "N/A (first row)",
                "left_value": matrix[0][j-1] + gap_penalty,
                "left_calc": f"Left: {matrix[0][j-1]} + ({gap_penalty}) = {matrix[0][j-1] + gap_penalty}",
                "selected_value": matrix[0][j],
                "reason": f"First row: gap penalty accumulates ({j} gaps × {gap_penalty} = {matrix[0][j]})",
                "direction": "left"
            }
        directions[0][j] = "left" if j > 0 else "origin"

    # First column: moving down = gap in seq1 (gap penalty accumulates)
    for i in range(1, n + 1):
        matrix[i][0] = i * gap_penalty
        cell_details[i][0] = {
            "diagonal_value": None,
            "diagonal_calc": "N/A (first column)",
            "top_value": matrix[i-1][0] + gap_penalty,
            "top_calc": f"Top: {matrix[i-1][0]} + ({gap_penalty}) = {matrix[i-1][0] + gap_penalty}",
            "left_value": None,
            "left_calc": "N/A (first column)",
            "selected_value": matrix[i][0],
            "reason": f"First column: gap penalty accumulates ({i} gaps × {gap_penalty} = {matrix[i][0]})",
            "direction": "top"
        }
        directions[i][0] = "top"

    # ==========================================
    # STEP 2: Fill the scoring matrix
    # ==========================================
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            # Check if characters match
            is_match = seq1[j-1] == seq2[i-1]

            # Diagonal: match or mismatch
            diag_score = matrix[i-1][j-1] + (match_score if is_match else mismatch_penalty)
            diag_calc = f"Diagonal: {matrix[i-1][j-1]} + ({match_score if is_match else mismatch_penalty}) = {diag_score}"

            # Top: gap in seq1 (deletion)
            top_score = matrix[i-1][j] + gap_penalty
            top_calc = f"Top: {matrix[i-1][j]} + ({gap_penalty}) = {top_score}"

            # Left: gap in seq2 (insertion)
            left_score = matrix[i][j-1] + gap_penalty
            left_calc = f"Left: {matrix[i][j-1]} + ({gap_penalty}) = {left_score}"

            # Select maximum
            scores = [
                (diag_score, "diag", diag_calc),
                (top_score, "top", top_calc),
                (left_score, "left", left_calc)
            ]

            # Find max score (prefer diagonal, then top, then left in ties)
            max_score, max_dir, max_calc = max(scores, key=lambda x: (x[0], 
                {"diag": 2, "top": 1, "left": 0}[x[1]]))

            matrix[i][j] = max_score
            directions[i][j] = max_dir

            # Build reason string
            reason_parts = []
            if is_match:
                reason_parts.append(f"Match '{seq1[j-1]}' = '{seq2[i-1]}' → +{match_score}")
            else:
                reason_parts.append(f"Mismatch '{seq1[j-1]}' ≠ '{seq2[i-1]}' → {mismatch_penalty}")

            reason_parts.append(f"Selected {max_dir} ({max_score}) as maximum of [{diag_score}, {top_score}, {left_score}]")

            cell_details[i][j] = {
                "diagonal_value": diag_score,
                "diagonal_calc": diag_calc,
                "top_value": top_score,
                "top_calc": top_calc,
                "left_value": left_score,
                "left_calc": left_calc,
                "selected_value": max_score,
                "reason": " | ".join(reason_parts),
                "direction": max_dir,
                "is_match": is_match,
                "char1": seq1[j-1],
                "char2": seq2[i-1]
            }

    # ==========================================
    # STEP 3: Traceback
    # ==========================================
    aligned_seq1 = []
    aligned_seq2 = []
    traceback_path = []

    i, j = n, m
    match_count = 0
    mismatch_count = 0
    gap_count = 0

    while i > 0 or j > 0:
        traceback_path.append((i, j))

        if i == 0:
            # Must go left (gap in seq2)
            aligned_seq1.append(seq1[j-1])
            aligned_seq2.append("-")
            gap_count += 1
            j -= 1
        elif j == 0:
            # Must go up (gap in seq1)
            aligned_seq1.append("-")
            aligned_seq2.append(seq2[i-1])
            gap_count += 1
            i -= 1
        elif directions[i][j] == "diag":
            aligned_seq1.append(seq1[j-1])
            aligned_seq2.append(seq2[i-1])
            if seq1[j-1] == seq2[i-1]:
                match_count += 1
            else:
                mismatch_count += 1
            i -= 1
            j -= 1
        elif directions[i][j] == "top":
            aligned_seq1.append("-")
            aligned_seq2.append(seq2[i-1])
            gap_count += 1
            i -= 1
        else:  # left
            aligned_seq1.append(seq1[j-1])
            aligned_seq2.append("-")
            gap_count += 1
            j -= 1

    # Reverse alignments (traceback goes from bottom-right to top-left)
    aligned_seq1 = "".join(reversed(aligned_seq1))
    aligned_seq2 = "".join(reversed(aligned_seq2))

    # Reverse traceback path for display (top-left to bottom-right)
    traceback_path = list(reversed(traceback_path))

    # ==========================================
    # BUILD RESULT
    # ==========================================
    return {
        "seq1": seq1,
        "seq2": seq2,
        "matrix": matrix,
        "cell_details": cell_details,
        "aligned_seq1": aligned_seq1,
        "aligned_seq2": aligned_seq2,
        "alignment_score": matrix[n][m],
        "traceback_path": traceback_path,
        "match_count": match_count,
        "mismatch_count": mismatch_count,
        "gap_count": gap_count,
        "matrix_rows": n + 1,
        "matrix_cols": m + 1
    }


# ==========================================
# FLASK ROUTES
# ==========================================

@app.route("/")
def index():
    """Render the main application page."""
    return render_template("index.html")


@app.route("/api/align", methods=["POST"])
def align():
    """
    API endpoint to perform sequence alignment.

    Expected JSON body:
    {
        "seq1": "GATTACA",
        "seq2": "GCATGCU",
        "match_score": 1,
        "mismatch_penalty": -1,
        "gap_penalty": -2
    }
    """
    data = request.get_json()

    # Extract parameters with defaults
    seq1 = data.get("seq1", "").strip()
    seq2 = data.get("seq2", "").strip()

    try:
        match_score = float(data.get("match_score", 1))
        mismatch_penalty = float(data.get("mismatch_penalty", -1))
        gap_penalty = float(data.get("gap_penalty", -2))
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid scoring parameters. Please enter numeric values."}), 400

    # Validate sequences
    if not seq1 or not seq2:
        return jsonify({"error": "Both sequences are required."}), 400

    # Validate sequence characters (allow DNA, RNA, protein)
    valid_chars = set("ATCGURYKMSWBDHVN-")
    seq1_clean = seq1.upper().replace(" ", "")
    seq2_clean = seq2.upper().replace(" ", "")

    invalid1 = set(seq1_clean) - valid_chars
    invalid2 = set(seq2_clean) - valid_chars

    if invalid1 or invalid2:
        invalid = invalid1 | invalid2
        return jsonify({
            "error": f"Invalid characters found: {', '.join(sorted(invalid))}. Valid characters: A, T, C, G, U, R, Y, K, M, S, W, B, D, H, V, N"
        }), 400

    # Perform alignment
    result = needleman_wunsch(seq1, seq2, match_score, mismatch_penalty, gap_penalty)

    return jsonify(result)


@app.route("/api/example")
def example():
    """Return an example alignment for demonstration."""
    example_data = {
        "seq1": "GATTACA",
        "seq2": "GCATGCU",
        "match_score": 1,
        "mismatch_penalty": -1,
        "gap_penalty": -2
    }
    result = needleman_wunsch(
        example_data["seq1"],
        example_data["seq2"],
        example_data["match_score"],
        example_data["mismatch_penalty"],
        example_data["gap_penalty"]
    )
    return jsonify(result)


# ==========================================
# MAIN
# ==========================================
if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
