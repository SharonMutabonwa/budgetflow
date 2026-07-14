// =====================================
// Route Protection
// =====================================

if (!Auth.isAuthenticated()) {
    window.location.href = "index.html";
}

const currentUser = Auth.getCurrentUser();

// =====================================
// Apply saved theme
// =====================================

Theme.init();

// =====================================
// Welcome Message
// =====================================

document.getElementById("welcomeText").textContent =
    `Welcome back, ${currentUser.name}! 👋`;

// =====================================
// Logout
// =====================================

document
    .getElementById("logoutBtn")
    .addEventListener("click", () => {

        if (confirm("Are you sure you want to logout?")) {

            Auth.logout();

            window.location.href = "index.html";
        }

    });

// =====================================
// Load Transactions (current user only)
// =====================================

const transactionTable =
    document.getElementById("transactionTable");

const userTransactions =
    Storage.getTransactions(currentUser.userId)
           .sort((a, b) => new Date(b.date) - new Date(a.date))
           .slice(0, 10);   // show only 10 most recent on dashboard

// =====================================
// Calculate Statistics
// =====================================

const allUserTx = Storage.getTransactions(currentUser.userId);

let income   = 0;
let expenses = 0;

allUserTx.forEach(tx => {

    const amount = Number(tx.amount);

    if (tx.type === "income") {
        income += amount;
    } else {
        expenses += amount;
    }

});

const balance = income - expenses;
const savings = balance > 0 ? balance : 0;

// =====================================
// Update Stat Cards
// =====================================

document.getElementById("balance").textContent =
    Utils.formatCurrency(balance);

document.getElementById("income").textContent =
    Utils.formatCurrency(income);

document.getElementById("expenses").textContent =
    Utils.formatCurrency(expenses);

document.getElementById("savings").textContent =
    Utils.formatCurrency(savings);

// =====================================
// Populate Recent Transactions Table
// =====================================

function renderTransactions() {

    if (userTransactions.length === 0) {

        transactionTable.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No transactions yet. Add your first one!
                </td>
            </tr>
        `;

        return;
    }

    transactionTable.innerHTML = "";

    userTransactions.forEach(tx => {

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
                ${sign}${Utils.formatCurrency(Number(tx.amount))}
            </td>
        `;

        transactionTable.appendChild(row);

    });
}

renderTransactions();

// =====================================
// "Add Transaction" → go to transactions page
// =====================================

document
    .querySelector(".btn-primary")
    .addEventListener("click", () => {
        window.location.href = "transactions.html";
    });