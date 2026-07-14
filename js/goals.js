// =============================================
//  BudgetFlow — Goals Page Logic
// =============================================

// ── Route Guard ───────────────────────────────
if (!Auth.isAuthenticated()) { window.location.href = "index.html"; }

const currentUser = Auth.getCurrentUser();
Theme.init();

// ── State ─────────────────────────────────────
let contributingGoalId = null;

// ── DOM ───────────────────────────────────────
const goalsGrid        = document.getElementById("goalsGrid");
const addGoalModal     = document.getElementById("addGoalModal");
const goalForm         = document.getElementById("goalForm");
const contribModal     = document.getElementById("contribModal");
const contribForm      = document.getElementById("contribForm");
const openModalBtn     = document.getElementById("openModalBtn");
const closeGoalModalBtn = document.getElementById("closeGoalModal");
const cancelGoalBtn    = document.getElementById("cancelGoalBtn");
const closeContribBtn  = document.getElementById("closeContribBtn");
const cancelContribBtn = document.getElementById("cancelContribBtn");

// ── Logout ────────────────────────────────────
document.getElementById("logoutBtn").addEventListener("click", () => {
    if (confirm("Are you sure you want to logout?")) {
        Auth.logout();
        window.location.href = "index.html";
    }
});

// ── Helpers ───────────────────────────────────

function daysUntil(deadline) {
    const today  = new Date(); today.setHours(0, 0, 0, 0);
    const target = new Date(deadline + "T00:00:00");
    return Math.round((target - today) / 86_400_000);
}

function deadlineBadge(deadline) {
    if (!deadline) return "";
    const days = daysUntil(deadline);
    if (days < 0)  return `<span class="goal-deadline deadline-over">${Math.abs(days)}d overdue</span>`;
    if (days === 0) return `<span class="goal-deadline deadline-today">Due today!</span>`;
    if (days <= 7)  return `<span class="goal-deadline deadline-soon">${days}d left</span>`;
    return `<span class="goal-deadline deadline-ok">${Utils.formatDate(deadline)}</span>`;
}

// ── Render ────────────────────────────────────

function renderGoals() {
    const goals = Storage.getGoals(currentUser.userId);

    // Update summary stats
    document.getElementById("totalGoals").textContent     = goals.length;
    document.getElementById("completedGoals").textContent =
        goals.filter(g => g.savedAmount >= g.targetAmount).length;
    document.getElementById("totalSaved").textContent     =
        Utils.formatCurrency(goals.reduce((s, g) => s + g.savedAmount, 0));

    if (goals.length === 0) {
        goalsGrid.innerHTML = `
            <div class="empty-budgets">
                <i class="fa-solid fa-bullseye"></i>
                <h3>No savings goals yet</h3>
                <p>Click "New Goal" to start tracking your progress.</p>
            </div>`;
        return;
    }

    goalsGrid.innerHTML = "";

    goals.forEach(goal => {
        const pct        = Math.min((goal.savedAmount / goal.targetAmount) * 100, 100);
        const isComplete = goal.savedAmount >= goal.targetAmount;
        const remaining  = goal.targetAmount - goal.savedAmount;

        const card = document.createElement("div");
        card.className = `goal-card card${isComplete ? " goal-complete" : ""}`;

        card.innerHTML = `
            <span class="goal-percent">${Math.round(pct)}%</span>

            <div class="goal-card-header">
                <div class="goal-icon" style="background:${goal.color}22; color:${goal.color}">
                    <i class="fa-solid ${goal.icon}"></i>
                </div>
                <div class="goal-title-wrap">
                    <h3>${goal.name}</h3>
                    ${isComplete
                        ? `<span class="goal-badge-complete">
                               <i class="fa-solid fa-check"></i> Complete
                           </span>`
                        : ""
                    }
                </div>
                <button class="delete-btn delete-goal-btn" data-id="${goal.id}"
                        title="Delete goal" aria-label="Delete ${goal.name}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>

            <div class="goal-amounts">
                <span class="saved" style="color:${goal.color}">
                    ${Utils.formatCurrency(goal.savedAmount)}
                </span>
                <span class="separator"> / </span>
                <span class="target">${Utils.formatCurrency(goal.targetAmount)}</span>
            </div>

            <div class="progress-bar-wrap">
                <div class="progress-bar"
                     style="width:${pct}%; background:${goal.color}"></div>
            </div>

            <div class="goal-footer">
                <div class="goal-meta">
                    ${!isComplete
                        ? `<span class="goal-remaining">${Utils.formatCurrency(remaining)} to go</span>`
                        : `<span class="goal-remaining-ok">🎉 Goal reached!</span>`
                    }
                    ${deadlineBadge(goal.deadline)}
                </div>
                ${!isComplete
                    ? `<button class="btn btn-primary contribute-btn"
                               data-id="${goal.id}"
                               style="background:${goal.color};font-size:.85rem;padding:.55rem 1rem">
                           <i class="fa-solid fa-plus"></i> Contribute
                       </button>`
                    : ""
                }
            </div>`;

        goalsGrid.appendChild(card);
    });

    // Attach handlers
    goalsGrid.querySelectorAll(".delete-goal-btn").forEach(btn =>
        btn.addEventListener("click", () => handleDeleteGoal(btn.dataset.id))
    );
    goalsGrid.querySelectorAll(".contribute-btn").forEach(btn =>
        btn.addEventListener("click", () => openContribModal(btn.dataset.id))
    );
}

// ── Add Goal Modal ────────────────────────────

function openAddGoal() {
    goalForm.reset();
    document.getElementById("goalColor").value = "#2563eb";
    document.getElementById("goalIcon").value  = "fa-bullseye";
    Validation.clearErrors();
    addGoalModal.classList.add("open");
    document.getElementById("goalName").focus();
}

function closeAddGoal() {
    addGoalModal.classList.remove("open");
    goalForm.reset();
    Validation.clearErrors();
}

openModalBtn.addEventListener("click",     openAddGoal);
closeGoalModalBtn.addEventListener("click", closeAddGoal);
cancelGoalBtn.addEventListener("click",    closeAddGoal);
addGoalModal.addEventListener("click", e => { if (e.target === addGoalModal) closeAddGoal(); });

goalForm.addEventListener("submit", e => {
    e.preventDefault();
    Validation.clearErrors();

    const name     = document.getElementById("goalName").value.trim();
    const target   = document.getElementById("goalTarget").value;
    const saved    = document.getElementById("goalSaved").value  || "0";
    const deadline = document.getElementById("goalDeadline").value || null;
    const color    = document.getElementById("goalColor").value;
    const icon     = document.getElementById("goalIcon").value;

    let isValid = true;
    if (!Validation.isRequired(name)) {
        Validation.showError("goalNameError", "Goal name is required.");
        isValid = false;
    }
    if (!target || Number(target) <= 0) {
        Validation.showError("goalTargetError", "Enter a valid target amount.");
        isValid = false;
    }
    if (!isValid) return;

    Storage.saveGoal({
        id:           Utils.generateId(),
        userId:       currentUser.userId,
        name,
        icon,
        color,
        targetAmount: parseFloat(target),
        savedAmount:  Math.max(0, parseFloat(saved) || 0),
        deadline,
        createdAt:    new Date().toISOString()
    });

    Utils.showToast("Goal created! 🎯", "success");
    closeAddGoal();
    renderGoals();
});

// ── Contribute Modal ──────────────────────────

function openContribModal(goalId) {
    contributingGoalId = goalId;
    contribForm.reset();
    const goal = Storage.getGoals(currentUser.userId).find(g => g.id === goalId);
    document.getElementById("contribGoalName").textContent = goal ? goal.name : "";
    Validation.clearErrors();
    contribModal.classList.add("open");
    document.getElementById("contribAmount").focus();
}

function closeContribModal() {
    contribModal.classList.remove("open");
    contribForm.reset();
    contributingGoalId = null;
    Validation.clearErrors();
}

closeContribBtn.addEventListener("click",  closeContribModal);
cancelContribBtn.addEventListener("click", closeContribModal);
contribModal.addEventListener("click", e => { if (e.target === contribModal) closeContribModal(); });

contribForm.addEventListener("submit", e => {
    e.preventDefault();
    Validation.clearErrors();

    const amount = parseFloat(document.getElementById("contribAmount").value);
    if (!amount || amount <= 0) {
        Validation.showError("contribAmountError", "Enter a valid amount.");
        return;
    }

    const goal    = Storage.getGoals(currentUser.userId).find(g => g.id === contributingGoalId);
    if (!goal) return;

    const updated    = { ...goal, savedAmount: goal.savedAmount + amount };
    const isComplete = updated.savedAmount >= updated.targetAmount;
    Storage.updateGoal(updated);

    Utils.showToast(
        isComplete
            ? `🎉 "${goal.name}" goal completed!`
            : `Added ${Utils.formatCurrency(amount)} to "${goal.name}"`,
        "success"
    );

    closeContribModal();
    renderGoals();
});

// ── Delete Goal ───────────────────────────────

function handleDeleteGoal(id) {
    if (!confirm("Delete this goal? This cannot be undone.")) return;
    Storage.deleteGoal(id, currentUser.userId);
    Utils.showToast("Goal deleted.", "error");
    renderGoals();
}

// ── Keyboard ──────────────────────────────────
document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (addGoalModal.classList.contains("open"))  closeAddGoal();
    if (contribModal.classList.contains("open"))  closeContribModal();
});

// ── Init ──────────────────────────────────────
renderGoals();
