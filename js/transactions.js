// =============================================
//  BudgetFlow — Transactions Page Logic
// =============================================

// ── Route Guard ───────────────────────────────

if (!Auth.isAuthenticated()) {
    window.location.href = "index.html";
}

const currentUser = Auth.getCurrentUser();

Theme.init();

// ── State ─────────────────────────────────────

let sortField     = "date";
let sortDirection = "desc";   // "asc" | "desc"

// ── DOM References ────────────────────────────

const txBody          = document.getElementById("txBody");
const resultsCount    = document.getElementById("resultsCount");
const modal           = document.getElementById("txModal");
const txForm          = document.getElementById("txForm");
const openModalBtn    = document.getElementById("openModalBtn");
const closeModalBtn   = document.getElementById("closeModalBtn");
const cancelBtn       = document.getElementById("cancelBtn");
const searchInput     = document.getElementById("searchInput");
const typeFilter      = document.getElementById("typeFilter");
const categoryFilter  = document.getElementById("categoryFilter");
const dateFrom        = document.getElementById("dateFrom");
const dateTo          = document.getElementById("dateTo");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

// ── Logout ────────────────────────────────────

document
    .getElementById("logoutBtn")
    .addEventListener("click", () => {
        if (confirm("Are you sure you want to logout?")) {
            Auth.logout();
            window.location.href = "index.html";
        }
    });

// ── Modal — Open / Close ──────────────────────

function openModal() {
    // Set today's date as the default
    document.getElementById("txDate").valueAsDate = new Date();
    modal.classList.add("open");
    document.getElementById("txDescription").focus();
}

function closeModal() {
    modal.classList.remove("open");
    txForm.reset();
    Validation.clearErrors();
    // Also clear any .error class on inputs
    txForm.querySelectorAll("input, select").forEach(el =>
        el.classList.remove("error")
    );
}

openModalBtn.addEventListener("click",  openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click",     closeModal);

// Close when clicking outside the modal card
modal.addEventListener("click", e => {
    if (e.target === modal) closeModal();
});

// Close on Escape key
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
        closeModal();
    }
});

// ── Form — Validation & Submit ────────────────

txForm.addEventListener("submit", e => {

    e.preventDefault();
    Validation.clearErrors();

    const description = document.getElementById("txDescription").value.trim();
    const amount      = document.getElementById("txAmount").value;
    const type        = document.getElementById("txType").value;
    const category    = document.getElementById("txCategory").value;
    const date        = document.getElementById("txDate").value;

    let isValid = true;

    if (!Validation.isRequired(description)) {
        Validation.showError("txDescriptionError", "Description is required.");
        document.getElementById("txDescription").classList.add("error");
        isValid = false;
    }

    if (!Validation.isRequired(amount) || isNaN(amount) || Number(amount) <= 0) {
        Validation.showError("txAmountError", "Enter a valid amount greater than 0.");
        document.getElementById("txAmount").classList.add("error");
        isValid = false;
    }

    if (!Validation.isRequired(type)) {
        Validation.showError("txTypeError", "Please select a type.");
        document.getElementById("txType").classList.add("error");
        isValid = false;
    }

    if (!Validation.isRequired(category)) {
        Validation.showError("txCategoryError", "Please select a category.");
        document.getElementById("txCategory").classList.add("error");
        isValid = false;
    }

    if (!Validation.isRequired(date)) {
        Validation.showError("txDateError", "Please select a date.");
        document.getElementById("txDate").classList.add("error");
        isValid = false;
    }

    if (!isValid) return;

    // Build and save transaction object
    const transaction = {
        id:          Utils.generateId(),
        userId:      currentUser.userId,
        description,
        amount:      parseFloat(amount),
        type,
        category,
        date,
        createdAt:   new Date().toISOString()
    };

    Storage.saveTransaction(transaction);

    closeModal();

    Utils.showToast("Transaction added!", "success");

    renderTable();

});

// ── Sorting ───────────────────────────────────

document.querySelectorAll("th[data-sort]").forEach(th => {

    th.addEventListener("click", () => {

        const field = th.dataset.sort;

        if (sortField === field) {
            sortDirection = sortDirection === "asc" ? "desc" : "asc";
        } else {
            sortField     = field;
            sortDirection = "asc";
        }

        // Update header classes
        document.querySelectorAll("th[data-sort]").forEach(h => {
            h.classList.remove("asc", "desc");
        });

        th.classList.add(sortDirection);

        renderTable();
    });

});

// ── Filters ───────────────────────────────────

// Debounce the live search so it doesn't fire on every keystroke
searchInput.addEventListener("input",
    Utils.debounce(renderTable, 250)
);

typeFilter.addEventListener("change",     renderTable);
categoryFilter.addEventListener("change", renderTable);
dateFrom.addEventListener("change",       renderTable);
dateTo.addEventListener("change",         renderTable);

clearFiltersBtn.addEventListener("click", () => {
    searchInput.value    = "";
    typeFilter.value     = "";
    categoryFilter.value = "";
    dateFrom.value       = "";
    dateTo.value         = "";
    renderTable();
});

// ── Render ────────────────────────────────────

function getFilteredSorted() {

    const query    = searchInput.value.trim().toLowerCase();
    const type     = typeFilter.value;
    const category = categoryFilter.value;
    const from     = dateFrom.value;
    const to       = dateTo.value;

    let txs = Storage.getTransactions(currentUser.userId);

    // Filter
    txs = txs.filter(tx => {

        if (query && !tx.description.toLowerCase().includes(query)) return false;
        if (type     && tx.type     !== type)     return false;
        if (category && tx.category !== category) return false;
        if (from     && tx.date     <  from)      return false;
        if (to       && tx.date     >  to)        return false;

        return true;
    });

    // Sort
    txs.sort((a, b) => {

        let valA = a[sortField];
        let valB = b[sortField];

        if (sortField === "amount") {
            valA = Number(valA);
            valB = Number(valB);
        } else {
            valA = String(valA).toLowerCase();
            valB = String(valB).toLowerCase();
        }

        if (valA < valB) return sortDirection === "asc" ? -1 :  1;
        if (valA > valB) return sortDirection === "asc" ?  1 : -1;
        return 0;
    });

    return txs;
}

function renderTable() {

    const txs = getFilteredSorted();

    // Update results counter
    const total = Storage.getTransactions(currentUser.userId).length;
    resultsCount.textContent = txs.length === total
        ? `${total} transaction${total !== 1 ? "s" : ""}`
        : `Showing ${txs.length} of ${total} transaction${total !== 1 ? "s" : ""}`;

    if (txs.length === 0) {

        txBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    No transactions match your filters.
                </td>
            </tr>
        `;

        return;
    }

    txBody.innerHTML = "";

    txs.forEach(tx => {

        const row = document.createElement("tr");

        const amountClass = tx.type === "income"
            ? "amount-income"
            : "amount-expense";

        const sign = tx.type === "income" ? "+" : "-";

        row.innerHTML = `
            <td>${Utils.formatDate(tx.date)}</td>
            <td>${tx.description}</td>
            <td>
                <span class="badge badge-${tx.category}">
                    ${Utils.capitalize(tx.category)}
                </span>
            </td>
            <td>
                <span class="badge badge-${tx.type}">
                    ${Utils.capitalize(tx.type)}
                </span>
            </td>
            <td class="${amountClass}">
                ${sign}${Utils.formatCurrency(tx.amount)}
            </td>
            <td class="td-actions">
                <button
                    class="delete-btn"
                    data-id="${tx.id}"
                    title="Delete transaction"
                    aria-label="Delete ${tx.description}"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        txBody.appendChild(row);
    });

    // Attach delete handlers after rendering
    txBody.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", handleDelete);
    });
}

// ── Delete ────────────────────────────────────

function handleDelete(e) {

    const btn = e.currentTarget;
    const id  = btn.dataset.id;

    if (!confirm("Delete this transaction?")) return;

    Storage.deleteTransaction(id, currentUser.userId);

    Utils.showToast("Transaction deleted.", "error");

    renderTable();
}

// ── Initial Render ────────────────────────────

renderTable();
