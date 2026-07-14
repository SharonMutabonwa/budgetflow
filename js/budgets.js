// =============================================
//  BudgetFlow — Budgets Page Logic
// =============================================

// ── Route Guard ───────────────────────────────
if (!Auth.isAuthenticated()) { window.location.href = "index.html"; }

const currentUser = Auth.getCurrentUser();
Theme.init();

// ── Category Config ───────────────────────────

const CATEGORIES = [
    { value: "food",          label: "Food",          icon: "fa-utensils",     color: "#f59e0b" },
    { value: "transport",     label: "Transport",     icon: "fa-car",          color: "#3b82f6" },
    { value: "housing",       label: "Housing",       icon: "fa-house",        color: "#7c3aed" },
    { value: "health",        label: "Health",        icon: "fa-heart-pulse",  color: "#10b981" },
    { value: "shopping",      label: "Shopping",      icon: "fa-bag-shopping", color: "#ec4899" },
    { value: "entertainment", label: "Entertainment", icon: "fa-film",         color: "#f97316" },
    { value: "other",         label: "Other",         icon: "fa-box",          color: "#6b7280" },
];

// ── State ─────────────────────────────────────

function currentMonthStr() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

let selectedMonth    = currentMonthStr();
let editingBudgetId  = null;

// ── DOM ───────────────────────────────────────

const monthPicker   = document.getElementById("monthPicker");
const budgetGrid    = document.getElementById("budgetGrid");
const modal         = document.getElementById("budgetModal");
const budgetForm    = document.getElementById("budgetForm");
const openModalBtn  = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn     = document.getElementById("cancelBtn");
const modalTitle    = document.getElementById("modalTitle");

// ── Logout ────────────────────────────────────

document.getElementById("logoutBtn").addEventListener("click", () => {
    if (confirm("Are you sure you want to logout?")) {
        Auth.logout();
        window.location.href = "index.html";
    }
});

// ── Month Picker ──────────────────────────────

monthPicker.value = selectedMonth;
monthPicker.addEventListener("change", () => {
    selectedMonth = monthPicker.value;
    renderBudgets();
});

// ── Helpers ───────────────────────────────────

function getSpentByCategory() {
    const spent = {};
    Storage.getTransactions(currentUser.userId).forEach(tx => {
        if (tx.type === "expense" && tx.date.startsWith(selectedMonth)) {
            spent[tx.category] = (spent[tx.category] || 0) + Number(tx.amount);
        }
    });
    return spent;
}

function progressStatus(pct) {
    if (pct >= 100) return "danger";
    if (pct >= 80)  return "warning";
    return "success";
}

// ── Render ────────────────────────────────────

function renderBudgets() {
    const budgets = Storage.getBudgets(currentUser.userId)
                           .filter(b => b.month === selectedMonth);
    const spent   = getSpentByCategory();

    // Month display label
    const [yr, mo] = selectedMonth.split("-");
    document.getElementById("monthLabel").textContent =
        new Date(yr, mo - 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

    if (budgets.length === 0) {
        budgetGrid.innerHTML = `
            <div class="empty-budgets">
                <i class="fa-solid fa-wallet"></i>
                <h3>No budgets set for this month</h3>
                <p>Click "Add Budget" to set spending limits per category.</p>
            </div>`;
        return;
    }

    budgetGrid.innerHTML = "";

    budgets.forEach(budget => {
        const cat       = CATEGORIES.find(c => c.value === budget.category) || CATEGORIES[6];
        const spentAmt  = spent[budget.category] || 0;
        const rawPct    = (spentAmt / budget.limit) * 100;
        const pct       = Math.min(rawPct, 100);
        const status    = progressStatus(rawPct);
        const remaining = budget.limit - spentAmt;

        const card = document.createElement("div");
        card.className = "budget-card card";

        card.innerHTML = `
            <div class="budget-card-header">
                <div class="budget-icon" style="background:${cat.color}22; color:${cat.color}">
                    <i class="fa-solid ${cat.icon}"></i>
                </div>
                <div class="budget-actions">
                    <button class="icon-btn edit-btn" data-id="${budget.id}" title="Edit budget">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="icon-btn delete-btn" data-id="${budget.id}" title="Delete budget"
                            style="color:var(--danger)">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>

            <p class="budget-category">${cat.label}</p>

            <div class="budget-amounts">
                <span class="spent">${Utils.formatCurrency(spentAmt)}</span>
                <span class="separator"> of </span>
                <span class="limit">${Utils.formatCurrency(budget.limit)}</span>
            </div>

            <div class="progress-bar-wrap">
                <div class="progress-bar progress-${status}" style="width:${pct}%"></div>
            </div>

            <div class="budget-footer">
                ${remaining >= 0
                    ? `<span class="remaining-ok">
                           <i class="fa-solid fa-check"></i>
                           ${Utils.formatCurrency(remaining)} remaining
                       </span>`
                    : `<span class="remaining-over">
                           <i class="fa-solid fa-triangle-exclamation"></i>
                           ${Utils.formatCurrency(Math.abs(remaining))} over budget
                       </span>`
                }
                <span class="percent-label">${Math.round(rawPct)}%</span>
            </div>`;

        budgetGrid.appendChild(card);
    });

    // Wire up edit / delete
    budgetGrid.querySelectorAll(".edit-btn").forEach(btn =>
        btn.addEventListener("click", () => openEditModal(btn.dataset.id))
    );
    budgetGrid.querySelectorAll(".delete-btn").forEach(btn =>
        btn.addEventListener("click", () => handleDelete(btn.dataset.id))
    );
}

// ── Modal ─────────────────────────────────────

function openAddModal() {
    editingBudgetId = null;
    modalTitle.textContent = "Add Budget";
    budgetForm.reset();
    document.getElementById("budgetMonth").value = selectedMonth;
    Validation.clearErrors();
    modal.classList.add("open");
    document.getElementById("budgetCategory").focus();
}

function openEditModal(id) {
    const budget = Storage.getBudgets(currentUser.userId).find(b => b.id === id);
    if (!budget) return;

    editingBudgetId = id;
    modalTitle.textContent = "Edit Budget";
    document.getElementById("budgetCategory").value = budget.category;
    document.getElementById("budgetLimit").value    = budget.limit;
    document.getElementById("budgetMonth").value    = budget.month;
    Validation.clearErrors();
    modal.classList.add("open");
}

function closeModal() {
    modal.classList.remove("open");
    budgetForm.reset();
    Validation.clearErrors();
    budgetForm.querySelectorAll("input,select").forEach(el => el.classList.remove("error"));
}

openModalBtn.addEventListener("click",  openAddModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click",     closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
});

// ── Form Submit ───────────────────────────────

budgetForm.addEventListener("submit", e => {
    e.preventDefault();
    Validation.clearErrors();

    const category = document.getElementById("budgetCategory").value;
    const limit    = document.getElementById("budgetLimit").value;
    const month    = document.getElementById("budgetMonth").value;
    let isValid    = true;

    if (!category) {
        Validation.showError("budgetCategoryError", "Please select a category.");
        isValid = false;
    }
    if (!limit || Number(limit) <= 0) {
        Validation.showError("budgetLimitError", "Enter a valid budget limit.");
        isValid = false;
    }
    if (!month) {
        Validation.showError("budgetMonthError", "Please select a month.");
        isValid = false;
    }
    if (!isValid) return;

    if (editingBudgetId) {
        const existing = Storage.getBudgets(currentUser.userId)
                                .find(b => b.id === editingBudgetId);
        Storage.updateBudget({ ...existing, category, limit: parseFloat(limit), month });
        Utils.showToast("Budget updated!", "success");
    } else {
        // Prevent duplicate category in same month
        const duplicate = Storage.getBudgets(currentUser.userId)
                                 .find(b => b.category === category && b.month === month);
        if (duplicate) {
            Validation.showError("budgetCategoryError",
                "A budget for this category already exists this month.");
            return;
        }
        Storage.saveBudget({
            id:        Utils.generateId(),
            userId:    currentUser.userId,
            category,
            limit:     parseFloat(limit),
            month,
            createdAt: new Date().toISOString()
        });
        Utils.showToast("Budget added!", "success");
    }

    selectedMonth = month;
    monthPicker.value = month;
    closeModal();
    renderBudgets();
});

// ── Delete ────────────────────────────────────

function handleDelete(id) {
    if (!confirm("Delete this budget?")) return;
    Storage.deleteBudget(id, currentUser.userId);
    Utils.showToast("Budget deleted.", "error");
    renderBudgets();
}

// ── Init ──────────────────────────────────────
renderBudgets();
