/* ==========================================
   Needleman-Wunsch Global Alignment System
   CSC 442 - Project 3 JavaScript
   ========================================== */

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const seq1Input = document.getElementById('seq1');
    const seq2Input = document.getElementById('seq2');
    const matchScoreInput = document.getElementById('matchScore');
    const mismatchPenaltyInput = document.getElementById('mismatchPenalty');
    const gapPenaltyInput = document.getElementById('gapPenalty');
    const seq1Count = document.getElementById('seq1Count');
    const seq2Count = document.getElementById('seq2Count');
    const btnGenerate = document.getElementById('btnGenerate');
    const btnAnimate = document.getElementById('btnAnimate');
    const btnReset = document.getElementById('btnReset');
    const btnExample = document.getElementById('btnExample');
    const resultsSection = document.getElementById('resultsSection');
    const matrixContainer = document.getElementById('matrixContainer');
    const alignmentDisplay = document.getElementById('alignmentDisplay');
    const tooltip = document.getElementById('tooltip');
    const tooltipBody = document.getElementById('tooltipBody');

    let currentData = null;
    let animationInterval = null;
    let isAnimating = false;

    // ==================== LIVE CHARACTER COUNT ====================
    seq1Input.addEventListener('input', () => {
        seq1Count.textContent = seq1Input.value.length + ' chars';
    });
    seq2Input.addEventListener('input', () => {
        seq2Count.textContent = seq2Input.value.length + ' chars';
    });

    // ==================== TOOLTIP LOGIC ====================
    function showTooltip(e, cellData, row, col) {
        if (!cellData) return;

        let html = '';

        if (cellData.direction === 'origin') {
            html = `
                <div class="tooltip-line"><span class="tooltip-label">Position:</span><span class="tooltip-value">[${row}, ${col}]</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Value:</span><span class="tooltip-value">${cellData.selected_value}</span></div>
                <div class="tooltip-reason">${cellData.reason}</div>
            `;
        } else if (cellData.direction === 'top' && col === 0) {
            html = `
                <div class="tooltip-line"><span class="tooltip-label">Position:</span><span class="tooltip-value">[${row}, ${col}]</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Top:</span><span class="tooltip-value">${cellData.top_calc}</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Selected:</span><span class="tooltip-value">${cellData.selected_value}</span></div>
                <div class="tooltip-reason">${cellData.reason}</div>
            `;
        } else if (cellData.direction === 'left' && row === 0) {
            html = `
                <div class="tooltip-line"><span class="tooltip-label">Position:</span><span class="tooltip-value">[${row}, ${col}]</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Left:</span><span class="tooltip-value">${cellData.left_calc}</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Selected:</span><span class="tooltip-value">${cellData.selected_value}</span></div>
                <div class="tooltip-reason">${cellData.reason}</div>
            `;
        } else {
            html = `
                <div class="tooltip-line"><span class="tooltip-label">Position:</span><span class="tooltip-value">[${row}, ${col}]</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Chars:</span><span class="tooltip-value">'${cellData.char1}' vs '${cellData.char2}'</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Diagonal:</span><span class="tooltip-value">${cellData.diagonal_calc}</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Top:</span><span class="tooltip-value">${cellData.top_calc}</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Left:</span><span class="tooltip-value">${cellData.left_calc}</span></div>
                <div class="tooltip-line"><span class="tooltip-label">Selected:</span><span class="tooltip-value">${cellData.selected_value}</span></div>
                <div class="tooltip-reason">${cellData.reason}</div>
            `;
        }

        tooltipBody.innerHTML = html;
        tooltip.style.display = 'block';

        // Position tooltip near cursor but keep on screen
        const x = e.clientX + 15;
        const y = e.clientY + 15;
        const rect = tooltip.getBoundingClientRect();

        tooltip.style.left = Math.min(x, window.innerWidth - rect.width - 20) + 'px';
        tooltip.style.top = Math.min(y, window.innerHeight - rect.height - 20) + 'px';
    }

    function hideTooltip() {
        tooltip.style.display = 'none';
    }

    // ==================== GENERATE ALIGNMENT ====================
    btnGenerate.addEventListener('click', async () => {
        if (isAnimating) stopAnimation();
        await performAlignment(false);
    });

    // ==================== ANIMATE ALIGNMENT ====================
    btnAnimate.addEventListener('click', async () => {
        if (isAnimating) {
            stopAnimation();
            return;
        }
        await performAlignment(true);
    });

    async function performAlignment(animate = false) {
        const seq1 = seq1Input.value.trim();
        const seq2 = seq2Input.value.trim();
        const matchScore = parseFloat(matchScoreInput.value);
        const mismatchPenalty = parseFloat(mismatchPenaltyInput.value);
        const gapPenalty = parseFloat(gapPenaltyInput.value);

        if (!seq1 || !seq2) {
            alert('Please enter both sequences.');
            return;
        }

        // Show loading
        btnGenerate.disabled = true;
        btnAnimate.disabled = true;
        btnGenerate.innerHTML = '<span class="btn-icon">⏳</span> Computing...';

        try {
            const response = await fetch('/api/align', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    seq1: seq1,
                    seq2: seq2,
                    match_score: matchScore,
                    mismatch_penalty: mismatchPenalty,
                    gap_penalty: gapPenalty
                })
            });

            const data = await response.json();

            if (!response.ok || data.error) {
                alert('Error: ' + (data.error || 'Failed to compute alignment'));
                return;
            }

            currentData = data;
            resultsSection.classList.remove('hidden');

            // Update score banner
            document.getElementById('alignmentScore').textContent = data.alignment_score;
            document.getElementById('matchCount').textContent = data.match_count;
            document.getElementById('mismatchCount').textContent = data.mismatch_count;
            document.getElementById('gapCount').textContent = data.gap_count;

            if (animate) {
                animateMatrixFill(data);
            } else {
                renderMatrix(data);
                renderAlignment(data);
            }

            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

        } catch (e) {
            alert('Network error. Please try again.');
            console.error(e);
        } finally {
            btnGenerate.disabled = false;
            btnAnimate.disabled = false;
            btnGenerate.innerHTML = '<span class="btn-icon">🧮</span> Generate Alignment';
        }
    }

    // ==================== RENDER MATRIX ====================
    function renderMatrix(data, highlightCell = null) {
        const seq1 = data.seq1;
        const seq2 = data.seq2;
        const matrix = data.matrix;
        const cellDetails = data.cell_details;
        const path = data.traceback_path;
        const rows = data.matrix_rows;
        const cols = data.matrix_cols;

        // Build path lookup for fast checking
        const pathSet = new Set(path.map(p => p[0] + ',' + p[1]));

        let html = '<table class="matrix-table">';

        // Header row: empty corner + seq1 characters
        html += '<tr><th class="seq-header">#</th><th class="seq-header">-</th>';
        for (let j = 0; j < seq1.length; j++) {
            html += '<th class="seq-header">' + seq1[j] + '</th>';
        }
        html += '</tr>';

        // Data rows
        for (let i = 0; i < rows; i++) {
            html += '<tr>';

            // Row header
            if (i === 0) {
                html += '<th class="seq-header">-</th>';
            } else {
                html += '<th class="seq-header">' + seq2[i-1] + '</th>';
            }

            for (let j = 0; j < cols; j++) {
                const value = matrix[i][j];
                const cellData = cellDetails[i][j];
                const isPath = pathSet.has(i + ',' + j);
                const isCurrent = highlightCell && highlightCell[0] === i && highlightCell[1] === j;

                let cellClass = 'matrix-cell';
                let direction = '';

                if (i === 0 && j === 0) {
                    cellClass += ' cell-origin';
                } else if (i === 0) {
                    cellClass += ' cell-first-row';
                } else if (j === 0) {
                    cellClass += ' cell-first-col';
                } else if (cellData && cellData.is_match) {
                    cellClass += ' cell-match';
                } else if (cellData && !cellData.is_match && cellData.direction === 'diag') {
                    cellClass += ' cell-mismatch';
                }

                if (isPath) {
                    cellClass += ' cell-path';
                }

                if (isCurrent) {
                    cellClass += ' cell-current';
                }

                // Direction arrow
                if (cellData && cellData.direction && cellData.direction !== 'origin') {
                    const arrows = { 'diag': '↖', 'top': '↑', 'left': '←' };
                    direction = '<span class="cell-direction">' + arrows[cellData.direction] + '</span>';
                }

                html += '<td class="' + cellClass + '" data-row="' + i + '" data-col="' + j + '">';
                html += value + direction;
                html += '</td>';
            }
            html += '</tr>';
        }

        html += '</table>';
        matrixContainer.innerHTML = html;

        // Attach hover events
        matrixContainer.querySelectorAll('.matrix-cell').forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const cellData = cellDetails[row][col];

            cell.addEventListener('mouseenter', (e) => showTooltip(e, cellData, row, col));
            cell.addEventListener('mouseleave', hideTooltip);
            cell.addEventListener('mousemove', (e) => {
                if (tooltip.style.display === 'block') {
                    const rect = tooltip.getBoundingClientRect();
                    tooltip.style.left = Math.min(e.clientX + 15, window.innerWidth - rect.width - 20) + 'px';
                    tooltip.style.top = Math.min(e.clientY + 15, window.innerHeight - rect.height - 20) + 'px';
                }
            });
        });
    }

    // ==================== ANIMATE MATRIX FILLING ====================
    function animateMatrixFill(data) {
        if (isAnimating) stopAnimation();
        isAnimating = true;
        btnAnimate.innerHTML = '<span class="btn-icon">⏹</span> Stop Animation';

        const seq1 = data.seq1;
        const seq2 = data.seq2;
        const rows = data.matrix_rows;
        const cols = data.matrix_cols;
        const totalCells = rows * cols;
        let currentCell = 0;

        // Build cell order: row by row, left to right
        const cellOrder = [];
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                cellOrder.push([i, j]);
            }
        }

        function showNextCell() {
            if (currentCell >= totalCells || !isAnimating) {
                finishAnimation(data);
                return;
            }

            const [row, col] = cellOrder[currentCell];
            renderMatrix(data, [row, col]);
            currentCell++;

            // Speed: faster for larger matrices
            const delay = totalCells > 100 ? 30 : totalCells > 50 ? 60 : 100;
            animationInterval = setTimeout(showNextCell, delay);
        }

        // Start with empty matrix (just headers)
        renderEmptyMatrix(seq1, seq2);
        showNextCell();
    }

    function renderEmptyMatrix(seq1, seq2) {
        let html = '<table class="matrix-table">';
        html += '<tr><th class="seq-header">#</th><th class="seq-header">-</th>';
        for (let j = 0; j < seq1.length; j++) {
            html += '<th class="seq-header">' + seq1[j] + '</th>';
        }
        html += '</tr>';

        for (let i = 0; i <= seq2.length; i++) {
            html += '<tr>';
            if (i === 0) {
                html += '<th class="seq-header">-</th>';
            } else {
                html += '<th class="seq-header">' + seq2[i-1] + '</th>';
            }
            for (let j = 0; j <= seq1.length; j++) {
                html += '<td class="matrix-cell" style="opacity:0.3;">—</td>';
            }
            html += '</tr>';
        }
        html += '</table>';
        matrixContainer.innerHTML = html;
    }

    function finishAnimation(data) {
        isAnimating = false;
        btnAnimate.innerHTML = '<span class="btn-icon">▶️</span> Step-by-Step Animation';
        renderMatrix(data);
        renderAlignment(data);
    }

    function stopAnimation() {
        isAnimating = false;
        if (animationInterval) {
            clearTimeout(animationInterval);
            animationInterval = null;
        }
        btnAnimate.innerHTML = '<span class="btn-icon">▶️</span> Step-by-Step Animation';
    }

    // ==================== RENDER ALIGNMENT ====================
    function renderAlignment(data) {
        const aligned1 = data.aligned_seq1;
        const aligned2 = data.aligned_seq2;

        let seq1Html = '<div class="alignment-row">';
        let connectorHtml = '<div class="alignment-connector">';
        let seq2Html = '<div class="alignment-row">';

        for (let i = 0; i < aligned1.length; i++) {
            const c1 = aligned1[i];
            const c2 = aligned2[i];

            let type = 'gap';
            let connector = ' ';

            if (c1 === '-' || c2 === '-') {
                type = 'gap';
                connector = ' ';
            } else if (c1 === c2) {
                type = 'match';
                connector = '|';
            } else {
                type = 'mismatch';
                connector = '×';
            }

            seq1Html += '<span class="alignment-char ' + type + '">' + c1 + '</span>';
            connectorHtml += '<span class="connector ' + type + '">' + connector + '</span>';
            seq2Html += '<span class="alignment-char ' + type + '">' + c2 + '</span>';
        }

        seq1Html += '</div>';
        connectorHtml += '</div>';
        seq2Html += '</div>';

        alignmentDisplay.innerHTML = seq1Html + connectorHtml + seq2Html;
    }

    // ==================== RESET ====================
    btnReset.addEventListener('click', () => {
        stopAnimation();
        seq1Input.value = '';
        seq2Input.value = '';
        matchScoreInput.value = 1;
        mismatchPenaltyInput.value = -1;
        gapPenaltyInput.value = -2;
        seq1Count.textContent = '0 chars';
        seq2Count.textContent = '0 chars';
        resultsSection.classList.add('hidden');
        currentData = null;
    });

    // ==================== LOAD EXAMPLE ====================
    btnExample.addEventListener('click', async () => {
        stopAnimation();

        seq1Input.value = 'GATTACA';
        seq2Input.value = 'GCATGCU';
        matchScoreInput.value = 1;
        mismatchPenaltyInput.value = -1;
        gapPenaltyInput.value = -2;
        seq1Count.textContent = '7 chars';
        seq2Count.textContent = '7 chars';

        await performAlignment(false);
    });

    // ==================== KEYBOARD SHORTCUTS ====================
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            btnGenerate.click();
        }
    });
});
