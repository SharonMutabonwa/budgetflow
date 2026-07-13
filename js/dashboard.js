// =====================================
// Route Protection
// =====================================

if (!Auth.isAuthenticated()) {
    window.location.href = "index.html";
}

const currentUser = Auth.getCurrentUser();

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
// Load Transactions
// =====================================

const transactionTable =
    document.getElementById("transactionTable");

const transactions =
    Storage.get("budgetflow_transactions") || [];

// Only load the current user's transactions
const userTransactions =
    transactions.filter(transaction =>
        transaction.userId === currentUser.userId
    );

// =====================================
// Calculate Statistics
// =====================================

let income = 0;
let expenses = 0;

userTransactions.forEach(transaction => {

    const amount = Number(transaction.amount);

    if (transaction.type === "income") {
        income += amount;
    } else {
        expenses += amount;
    }

});

const balance = income - expenses;
const savings = balance;

// =====================================
// Update Cards
// =====================================

document.getElementById("balance").textContent =
    `$${balance.toFixed(2)}`;

document.getElementById("income").textContent =
    `$${income.toFixed(2)}`;

document.getElementById("expenses").textContent =
    `$${expenses.toFixed(2)}`;

document.getElementById("savings").textContent =
    `$${savings.toFixed(2)}`;

// =====================================
// Populate Table
// =====================================

function renderTransactions() {

    if (userTransactions.length === 0) {

        transactionTable.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No transactions yet.
                </td>
            </tr>
        `;

        return;
    }

    transactionTable.innerHTML = "";

    userTransactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach(transaction => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${transaction.date}</td>
                <td>${transaction.description}</td>
                <td>${transaction.category}</td>
                <td>
                    <span class="badge badge-${transaction.type}">
                        ${transaction.type}
                    </span>
                </td>
                <td>$${Number(transaction.amount).toFixed(2)}</td>
            `;

            transactionTable.appendChild(row);

        });

}

renderTransactions();

// =====================================
// Add Transaction Button (Placeholder)
// =====================================

document
    .querySelector(".btn-primary")
    .addEventListener("click", () => {

        alert(
            "Transaction feature coming next!"
        );

    });