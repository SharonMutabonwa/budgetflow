// =============================================
//  BudgetFlow — Reports Page Logic
//  Charts drawn with the Canvas 2D API — no
//  external libraries required.
// =============================================

// ── Route Guard ───────────────────────────────
if (!Auth.isAuthenticated()) { window.location.href = "index.html"; }

const currentUser = Auth.getCurrentUser();
Theme.init();

// ── Logout ────────────────────────────────────
document.getElementById("logoutBtn").addEventListener("click", () => {
    if (confirm("Are you sure you want to logout?")) {
        Auth.logout();
        window.location.href = "index.html";
    }
});

// ── Category Colours ──────────────────────────

const CAT_COLORS = {
    food:          "#f59e0b",
    transport:     "#3b82f6",
    housing:       "#7c3aed",
    health:        "#10b981",
    shopping:      "#ec4899",
    entertainment: "#f97316",
    salary:        "#16a34a",
    other:         "#6b7280",
};

// ── Data Helpers ──────────────────────────────

/** Returns an array of the last N months as { str:"YYYY-MM", label:"Jan '26" } */
function getLast6Months() {
    const months = [];
    const now    = new Date();
    for (let i = 5; i >= 0; i--) {
        const d   = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
        months.push({ str, label });
    }
    return months;
}

/** Aggregates income & expenses per month for the given month list */
function getMonthlyData(months) {
    const txs = Storage.getTransactions(currentUser.userId);
    return months.map(({ str, label }) => {
        const m = txs.filter(tx => tx.date.startsWith(str));
        return {
            label,
            income:   m.filter(tx => tx.type === "income").reduce((s, tx) => s + Number(tx.amount), 0),
            expenses: m.filter(tx => tx.type === "expense").reduce((s, tx) => s + Number(tx.amount), 0),
        };
    });
}

/** Aggregates expense amounts by category for the current month */
function getCategoryData() {
    const now   = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const txs   = Storage.getTransactions(currentUser.userId)
                         .filter(tx => tx.type === "expense" && tx.date.startsWith(month));

    const map = {};
    txs.forEach(tx => {
        if (!map[tx.category]) map[tx.category] = { amount: 0, count: 0 };
        map[tx.category].amount += Number(tx.amount);
        map[tx.category].count++;
    });

    return Object.entries(map)
        .map(([cat, { amount, count }]) => ({
            label: Utils.capitalize(cat),
            cat,
            amount,
            count,
            color: CAT_COLORS[cat] || "#6b7280"
        }))
        .sort((a, b) => b.amount - a.amount);
}

// ── Summary Cards ─────────────────────────────

function renderSummary() {
    const now   = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const txs   = Storage.getTransactions(currentUser.userId)
                         .filter(tx => tx.date.startsWith(month));

    const income   = txs.filter(tx => tx.type === "income").reduce((s, tx) => s + Number(tx.amount), 0);
    const expenses = txs.filter(tx => tx.type === "expense").reduce((s, tx) => s + Number(tx.amount), 0);
    const net      = income - expenses;
    const rate     = income > 0 ? Math.max(0, Math.round((net / income) * 100)) : 0;

    document.getElementById("repIncome").textContent   = Utils.formatCurrency(income);
    document.getElementById("repExpenses").textContent = Utils.formatCurrency(expenses);
    document.getElementById("repSavings").textContent  = Utils.formatCurrency(net);
    document.getElementById("repRate").textContent     = `${rate}%`;
    document.getElementById("repMonth").textContent    =
        now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    document.getElementById("topCatMonth").textContent =
        now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

// ── Category Table ────────────────────────────

function renderCategoryTable(catData) {
    const tbody  = document.getElementById("catBody");
    const total  = catData.reduce((s, d) => s + d.amount, 0);

    if (catData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No expense data this month.</td></tr>`;
        return;
    }

    tbody.innerHTML = "";
    catData.forEach(d => {
        const pct = total > 0 ? Math.round((d.amount / total) * 100) : 0;
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>
                <span class="badge badge-${d.cat}" style="background:${d.color}22;color:${d.color}">
                    ${d.label}
                </span>
            </td>
            <td>${d.count}</td>
            <td><strong>${Utils.formatCurrency(d.amount)}</strong></td>
            <td>
                <div style="display:flex;align-items:center;gap:.75rem">
                    <div class="progress-bar-wrap" style="flex:1;margin:0">
                        <div class="progress-bar"
                             style="width:${pct}%;background:${d.color}"></div>
                    </div>
                    <span style="font-size:.82rem;font-weight:600;color:var(--text-muted);min-width:32px">
                        ${pct}%
                    </span>
                </div>
            </td>`;
        tbody.appendChild(row);
    });
}

// ── Canvas Utilities ──────────────────────────

/**
 * Set up the canvas for sharp rendering on high-DPI screens
 * by scaling by devicePixelRatio.
 * Returns { ctx, w, h } where w/h are the CSS pixel dimensions.
 */
function setupCanvas(canvas) {
    const dpr  = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w    = rect.width  || canvas.parentElement.clientWidth;
    const h    = rect.height || canvas.parentElement.clientHeight;
    canvas.width  = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    return { ctx, w, h };
}

/** Round a value UP to the nearest "nice" number for y-axis scaling */
function niceMax(value) {
    if (value <= 0) return 1000;
    const mag = Math.pow(10, Math.floor(Math.log10(value)));
    return Math.ceil(value / mag) * mag;
}

/** Detect current theme to pick correct text/grid colours */
function themeColors() {
    const dark = document.documentElement.dataset.theme === "dark";
    return {
        text: dark ? "#94a3b8" : "#6b7280",
        grid: dark ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.07)",
        label: dark ? "#f1f5f9" : "#111827",
    };
}

// ── Bar Chart ─────────────────────────────────

function drawBarChart(canvasId, data) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);

    const PAD = { top: 30, bottom: 60, left: 70, right: 20 };
    const cw  = w - PAD.left - PAD.right;
    const ch  = h - PAD.top  - PAD.bottom;
    const tc  = themeColors();

    const maxVal    = niceMax(Math.max(...data.map(d => Math.max(d.income, d.expenses)), 1));
    const GRIDLINES = 5;

    ctx.clearRect(0, 0, w, h);

    // ── Y-axis gridlines & labels ────────────
    ctx.lineWidth    = 1;
    ctx.textAlign    = "right";
    ctx.textBaseline = "middle";
    ctx.font         = "11px Inter, system-ui, sans-serif";

    for (let i = 0; i <= GRIDLINES; i++) {
        const yFrac = i / GRIDLINES;
        const y     = PAD.top + ch - yFrac * ch;
        const val   = yFrac * maxVal;

        ctx.strokeStyle = tc.grid;
        ctx.beginPath();
        ctx.moveTo(PAD.left, y);
        ctx.lineTo(PAD.left + cw, y);
        ctx.stroke();

        ctx.fillStyle = tc.text;
        ctx.fillText(
            val >= 1000 ? `$${(val / 1000).toFixed(0)}k` : `$${val.toFixed(0)}`,
            PAD.left - 8,
            y
        );
    }

    // ── Bars ──────────────────────────────────
    const groupW  = cw / data.length;
    const barW    = Math.min((groupW - 16) / 2, 28);
    const gap     = 4;

    data.forEach((d, i) => {
        const cx = PAD.left + i * groupW + groupW / 2;

        // Income bar (green, left of pair)
        const ih = Math.max((d.income / maxVal) * ch, d.income > 0 ? 2 : 0);
        drawRoundedBar(ctx,
            cx - barW - gap / 2,
            PAD.top + ch - ih,
            barW, ih,
            Math.min(4, ih / 2),
            "#10b981"
        );

        // Expense bar (red, right of pair)
        const eh = Math.max((d.expenses / maxVal) * ch, d.expenses > 0 ? 2 : 0);
        drawRoundedBar(ctx,
            cx + gap / 2,
            PAD.top + ch - eh,
            barW, eh,
            Math.min(4, eh / 2),
            "#ef4444"
        );

        // X-label
        ctx.fillStyle    = tc.text;
        ctx.textAlign    = "center";
        ctx.textBaseline = "top";
        ctx.font         = "11px Inter, system-ui, sans-serif";
        ctx.fillText(d.label, cx, PAD.top + ch + 10);
    });

    // ── Legend ────────────────────────────────
    const legend  = [{ label: "Income", color: "#10b981" }, { label: "Expenses", color: "#ef4444" }];
    const lgW     = 110;
    const lgX     = (w - lgW) / 2;
    const lgY     = h - 16;

    legend.forEach((item, i) => {
        const x = lgX + i * (lgW / 2);
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.roundRect(x, lgY - 6, 12, 12, 3);
        ctx.fill();

        ctx.fillStyle    = tc.text;
        ctx.textAlign    = "left";
        ctx.textBaseline = "middle";
        ctx.font         = "11px Inter, system-ui, sans-serif";
        ctx.fillText(item.label, x + 16, lgY);
    });
}

/** Draws a bar with rounded top corners */
function drawRoundedBar(ctx, x, y, w, h, r, color) {
    if (h < 1 || w < 1) return;

    // Gradient fill
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + "99");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y,     x + w, y + r, r);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x,     y + h);
    ctx.lineTo(x,     y + r);
    ctx.arcTo(x,      y,     x + r, y,     r);
    ctx.closePath();
    ctx.fill();
}

// ── Donut Chart ───────────────────────────────

function drawDonutChart(canvasId, data) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const tc = themeColors();

    ctx.clearRect(0, 0, w, h);

    const total = data.reduce((s, d) => s + d.amount, 0);

    if (total === 0 || data.length === 0) {
        ctx.fillStyle    = tc.text;
        ctx.font         = "13px Inter, system-ui, sans-serif";
        ctx.textAlign    = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("No expense data this month", w / 2, h / 2);
        return;
    }

    // Geometry
    const legendRows = Math.ceil(data.length / 2);
    const legendH    = legendRows * 22 + 8;
    const chartH     = h - legendH;
    const cx         = w / 2;
    const cy         = chartH / 2;
    const outerR     = Math.min(cx, cy) * 0.85;
    const innerR     = outerR * 0.60;
    const GAP        = 0.025;   // radians between segments

    // ── Segments ──────────────────────────────
    let angle = -Math.PI / 2;

    data.forEach(d => {
        const sweep = (d.amount / total) * (2 * Math.PI) - GAP;
        if (sweep <= 0) return;

        ctx.beginPath();
        ctx.arc(cx, cy, outerR, angle, angle + sweep);
        ctx.arc(cx, cy, innerR, angle + sweep, angle, true);
        ctx.closePath();
        ctx.fillStyle = d.color;
        ctx.fill();

        angle += sweep + GAP;
    });

    // ── Centre label ──────────────────────────
    ctx.fillStyle    = tc.label;
    ctx.font         = `bold 17px Inter, system-ui, sans-serif`;
    ctx.textAlign    = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Utils.formatCurrency(total), cx, cy - 9);

    ctx.fillStyle = tc.text;
    ctx.font      = "12px Inter, system-ui, sans-serif";
    ctx.fillText("Total Spent", cx, cy + 12);

    // ── Legend ────────────────────────────────
    const lgTop  = chartH + 4;
    const colW   = (w - 24) / 2;

    data.forEach((d, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const lx  = 12 + col * colW;
        const ly  = lgTop + row * 22 + 11;

        ctx.beginPath();
        ctx.arc(lx + 6, ly, 5, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.fill();

        ctx.fillStyle    = tc.text;
        ctx.font         = "11px Inter, system-ui, sans-serif";
        ctx.textAlign    = "left";
        ctx.textBaseline = "middle";
        const label = `${d.label}  ${Utils.formatCurrency(d.amount)}`;
        ctx.fillText(label, lx + 15, ly);
    });
}

// ── Main Render ───────────────────────────────

function render() {
    renderSummary();

    const months  = getLast6Months();
    const monthly = getMonthlyData(months);
    const cats    = getCategoryData();

    renderCategoryTable(cats);

    // Charts need layout to settle before measuring canvas size
    requestAnimationFrame(() => {
        drawBarChart("barChart", monthly);
        drawDonutChart("donutChart", cats);
    });
}

render();

// Redraw charts responsively on window resize
window.addEventListener("resize", Utils.debounce(() => {
    const months  = getLast6Months();
    const monthly = getMonthlyData(months);
    drawBarChart("barChart", monthly);
    drawDonutChart("donutChart", getCategoryData());
}, 300));

// Redraw when theme changes so colours update
const observer = new MutationObserver(() => {
    const months  = getLast6Months();
    const monthly = getMonthlyData(months);
    drawBarChart("barChart", monthly);
    drawDonutChart("donutChart", getCategoryData());
});
observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
