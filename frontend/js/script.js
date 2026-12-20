/**
 * Aida Dev Hub — dashboard interactions
 * Notes and bug reports are stored locally in this browser.
 */
(() => {
    "use strict";

    const STORAGE_KEYS = {
        theme: "devhub.theme",
        stats: "devhub.stats",
        notes: "devhub.notes",
        bugs: "devhub.bugs",
        unlocked: "devhub.achievements.unlocked",
        achievementData: "devhub.achievements.data",
    };

    const DEFAULT_STATS = {
        todayStudy: 0,
        streak: 0,
        progress: 0,
    };

    const BUG_STATUSES = ["open", "in-progress", "fixed", "closed"];
    const BUG_STATUS_LABELS = {
        open: "🐛 Open",
        "in-progress": "🔄 In Progress",
        fixed: "✅ Fixed",
        closed: "🔒 Closed",
    };
    const BUG_PRIORITY_LABELS = {
        high: "🔴 High",
        medium: "🟡 Medium",
        low: "🟢 Low",
    };

    const elements = {
        themeButton: document.getElementById("theme-toggle"),
        menuButton: document.getElementById("menu-toggle"),
        sidebar: document.getElementById("sidebar"),
        toast: document.getElementById("toast"),
        toastMessage: document.getElementById("toast-message"),
        notesContainer: document.getElementById("notes-container"),
        addNoteButton: document.getElementById("add-note"),
        bugsContainer: document.getElementById("bugs-container"),
        addBugButton: document.getElementById("add-bug"),
        bugModal: document.getElementById("bug-modal"),
        closeBugModal: document.getElementById("close-bug-modal"),
        saveBugButton: document.getElementById("save-bug-btn"),
        bugFilter: document.getElementById("bug-filter"),
    };

    let notes = readStorage(STORAGE_KEYS.notes, [], "notes");
    let bugs = readStorage(STORAGE_KEYS.bugs, [], "bugs");
    let stats = { ...DEFAULT_STATS, ...readStorage(STORAGE_KEYS.stats, {}, "stats") };
    let unlockedAchievements = readStorage(STORAGE_KEYS.unlocked, [], "unlockedAchievements");
    let achievementsData = readStorage(STORAGE_KEYS.achievementData, {}, "achievementsData");

    if (!Array.isArray(notes)) notes = [];
    if (!Array.isArray(bugs)) bugs = [];
    if (!Array.isArray(unlockedAchievements)) unlockedAchievements = [];
    if (!achievementsData || typeof achievementsData !== "object" || Array.isArray(achievementsData)) achievementsData = {};
    stats.todayStudy = Math.max(0, Number(stats.todayStudy) || 0);
    stats.streak = Math.max(0, Number(stats.streak) || 0);
    stats.progress = Math.max(0, Math.min(100, Number(stats.progress) || 0));

    function readStorage(key, fallback, legacyKey = null) {
        try {
            let value = localStorage.getItem(key);
            if (value === null && legacyKey) {
                value = localStorage.getItem(legacyKey);
                if (value !== null) localStorage.setItem(key, value);
            }
            return value === null ? fallback : JSON.parse(value);
        } catch (error) {
            console.warn(`Stored value for ${key} is invalid and has been reset.`, error);
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Could not save ${key}:`, error);
            showToast("Could not save data in this browser.", "error");
            return false;
        }
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function showToast(message, type = "success") {
        if (!elements.toast || !elements.toastMessage) return;
        elements.toastMessage.textContent = message;
        elements.toast.className = `toast ${type} show`;
        elements.toast.setAttribute("role", type === "error" ? "alert" : "status");
        window.clearTimeout(showToast.timeoutId);
        showToast.timeoutId = window.setTimeout(() => {
            elements.toast.classList.remove("show");
        }, 3200);
    }
    window.showToast = showToast;

    function getLocalDateKey(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    function updateStats() {
        const projectList = window.projectManager?.getProjects() || [];
        const roadmapCards = [...document.querySelectorAll(".roadmap-card")];
        const completedRoadmapCards = roadmapCards.filter((card) => card.classList.contains("completed")).length;
        stats.progress = roadmapCards.length
            ? Math.round((completedRoadmapCards / roadmapCards.length) * 100)
            : 0;

        const values = {
            "today-study": stats.todayStudy,
            "current-streak": stats.streak,
            "active-projects": projectList.length,
            "roadmap-progress": `${stats.progress}%`,
            "progress-text": `${stats.progress}%`,
        };

        Object.entries(values).forEach(([id, value]) => {
            const target = document.getElementById(id);
            if (target) target.textContent = String(value);
        });

        const progressBar = document.querySelector(".progress-section .progress-bar");
        const progressFill = document.getElementById("progress-fill");
        if (progressFill) progressFill.style.width = `${stats.progress}%`;
        if (progressBar) progressBar.setAttribute("aria-valuenow", String(stats.progress));
    }
    window.updateStats = updateStats;

    function initializeStudyTracker() {
        const today = getLocalDateKey();
        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterday = getLocalDateKey(yesterdayDate);

        if (stats.studyDate !== today) stats.todayStudy = 0;
        if (stats.lastStudyDate !== today && stats.lastStudyDate !== yesterday) stats.streak = 0;
        updateStats();

        document.getElementById("log-study-session")?.addEventListener("click", () => {
            const currentDate = getLocalDateKey();
            const previousDate = new Date();
            previousDate.setDate(previousDate.getDate() - 1);
            const previousDateKey = getLocalDateKey(previousDate);

            if (stats.studyDate !== currentDate) {
                stats.todayStudy = 0;
                if (stats.lastStudyDate === previousDateKey) stats.streak += 1;
                else if (stats.lastStudyDate !== currentDate) stats.streak = 1;
                stats.studyDate = currentDate;
            }

            stats.todayStudy += 1;
            stats.lastStudyDate = currentDate;
            writeStorage(STORAGE_KEYS.stats, stats);
            updateStats();
            refreshAchievements();
            showToast("Study session recorded.", "success");
        });
    }

    function initializeTheme() {
        const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || localStorage.getItem("theme");
        const theme = savedTheme === "light-theme" ? "light-theme" : "dark-theme";
        document.body.classList.remove("dark-theme", "light-theme");
        document.body.classList.add(theme);
        updateThemeButton(theme);

        elements.themeButton?.addEventListener("click", () => {
            const nextTheme = document.body.classList.contains("dark-theme")
                ? "light-theme"
                : "dark-theme";
            document.body.classList.remove("dark-theme", "light-theme");
            document.body.classList.add(nextTheme);
            localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
            updateThemeButton(nextTheme);
            showToast(`Theme changed to ${nextTheme === "dark-theme" ? "dark" : "light"} mode.`);
        });
    }

    function updateThemeButton(theme) {
        if (!elements.themeButton) return;
        const icon = elements.themeButton.querySelector("i");
        if (icon) icon.className = theme === "dark-theme" ? "fa-regular fa-moon" : "fa-regular fa-sun";
        elements.themeButton.setAttribute("aria-label", theme === "dark-theme" ? "Switch to light theme" : "Switch to dark theme");
    }

    function initializeNavigation() {
        document.querySelectorAll(".sidebar-nav a[href^='#']").forEach((link) => {
            link.addEventListener("click", () => {
                document.querySelectorAll(".sidebar-nav li").forEach((item) => item.classList.remove("active"));
                link.closest("li")?.classList.add("active");
                closeMobileMenu();
            });
        });

        elements.menuButton?.addEventListener("click", () => {
            const isOpen = elements.sidebar?.classList.toggle("is-open") || false;
            elements.menuButton.setAttribute("aria-expanded", String(isOpen));
        });

        document.addEventListener("click", (event) => {
            if (window.innerWidth > 768 || !elements.sidebar?.classList.contains("is-open")) return;
            if (!elements.sidebar.contains(event.target) && !elements.menuButton?.contains(event.target)) {
                closeMobileMenu();
            }
        });
    }

    function closeMobileMenu() {
        elements.sidebar?.classList.remove("is-open");
        elements.menuButton?.setAttribute("aria-expanded", "false");
    }

    function initializeHeroActions() {
        document.getElementById("start-learning")?.addEventListener("click", () => {
            document.getElementById("weekly-planner")?.scrollIntoView({ behavior: "smooth" });
        });
        document.getElementById("view-roadmap")?.addEventListener("click", () => {
            document.getElementById("roadmap")?.scrollIntoView({ behavior: "smooth" });
        });
    }

    function renderNotes() {
        if (!elements.notesContainer) return;
        elements.notesContainer.replaceChildren();

        if (notes.length === 0) {
            elements.notesContainer.appendChild(
                createElement("p", "empty-state", "No notes yet. Select Add Note to create your first note.")
            );
            return;
        }

        notes.forEach((note, index) => {
            const card = createElement("article", "note");
            const textarea = createElement("textarea");
            textarea.rows = 4;
            textarea.value = note;
            textarea.placeholder = "Write your note here...";
            textarea.setAttribute("aria-label", `Note ${index + 1}`);
            textarea.addEventListener("input", () => {
                notes[index] = textarea.value;
                writeStorage(STORAGE_KEYS.notes, notes);
            });

            const footer = createElement("div", "note-footer");
            const number = createElement("span", "note-number", `#${index + 1}`);
            const deleteButton = createElement("button", "btn btn-danger btn-sm", "Delete");
            deleteButton.type = "button";
            deleteButton.addEventListener("click", () => {
                notes.splice(index, 1);
                writeStorage(STORAGE_KEYS.notes, notes);
                renderNotes();
                refreshAchievements();
            });
            footer.append(number, deleteButton);
            card.append(textarea, footer);
            elements.notesContainer.appendChild(card);
        });
    }

    function addNote() {
        notes.unshift("");
        writeStorage(STORAGE_KEYS.notes, notes);
        renderNotes();
        elements.notesContainer?.querySelector("textarea")?.focus();
        refreshAchievements();
    }

    function renderBugs(filter = "all") {
        if (!elements.bugsContainer) return;
        elements.bugsContainer.replaceChildren();
        const visibleBugs = bugs
            .map((bug, index) => ({ bug, index }))
            .filter(({ bug }) => filter === "all" || bug.status === filter);

        if (visibleBugs.length === 0) {
            elements.bugsContainer.appendChild(
                createElement("p", "empty-state", bugs.length === 0
                    ? "No bug reports yet. Select Add Bug to create one."
                    : "No bug reports match this filter.")
            );
            return;
        }

        visibleBugs.forEach(({ bug, index }) => {
            const card = createElement("article", "bug-card");
            const header = createElement("div", "bug-header");
            header.appendChild(createElement("h3", "bug-title", bug.title));
            header.appendChild(createElement("span", `bug-priority ${bug.priority}`, BUG_PRIORITY_LABELS[bug.priority] || "Medium"));
            card.appendChild(header);
            card.appendChild(createElement("p", "bug-description", bug.description));

            const meta = createElement("div", "bug-meta");
            meta.appendChild(createElement("span", `bug-status ${bug.status}`, BUG_STATUS_LABELS[bug.status] || "Open"));
            meta.appendChild(createElement("span", "bug-date", bug.date || ""));

            const actions = createElement("div", "bug-actions");
            const nextButton = createElement("button", "btn btn-secondary btn-sm", "Next Status");
            nextButton.type = "button";
            nextButton.addEventListener("click", () => changeBugStatus(index));
            const deleteButton = createElement("button", "btn btn-danger btn-sm", "Delete");
            deleteButton.type = "button";
            deleteButton.addEventListener("click", () => deleteBug(index));
            actions.append(nextButton, deleteButton);
            meta.appendChild(actions);
            card.appendChild(meta);
            elements.bugsContainer.appendChild(card);
        });
    }

    function openBugModal() {
        document.getElementById("bug-modal-title").textContent = "Add New Bug";
        document.getElementById("bug-title").value = "";
        document.getElementById("bug-description").value = "";
        document.getElementById("bug-priority").value = "medium";
        document.getElementById("bug-status").value = "open";
        elements.bugModal?.classList.add("active");
        elements.bugModal?.setAttribute("aria-hidden", "false");
        document.getElementById("bug-title")?.focus();
    }

    function closeBugModal() {
        elements.bugModal?.classList.remove("active");
        elements.bugModal?.setAttribute("aria-hidden", "true");
    }

    function saveBug() {
        const title = document.getElementById("bug-title").value.trim();
        const description = document.getElementById("bug-description").value.trim();
        const priority = document.getElementById("bug-priority").value;
        const status = document.getElementById("bug-status").value;

        if (!title || !description) {
            showToast("Bug title and description are required.", "error");
            return;
        }

        bugs.unshift({
            title,
            description,
            priority,
            status,
            date: new Date().toLocaleDateString(),
        });
        writeStorage(STORAGE_KEYS.bugs, bugs);
        closeBugModal();
        renderBugs(elements.bugFilter?.value || "all");
        refreshAchievements();
        showToast("Bug report saved.");
    }

    function deleteBug(index) {
        const bug = bugs[index];
        if (!bug || !window.confirm(`Delete bug “${bug.title}”?`)) return;
        bugs.splice(index, 1);
        writeStorage(STORAGE_KEYS.bugs, bugs);
        renderBugs(elements.bugFilter?.value || "all");
        refreshAchievements();
        showToast("Bug report deleted.");
    }

    function changeBugStatus(index) {
        const bug = bugs[index];
        if (!bug) return;
        const currentIndex = BUG_STATUSES.indexOf(bug.status);
        bug.status = BUG_STATUSES[(currentIndex + 1) % BUG_STATUSES.length];
        writeStorage(STORAGE_KEYS.bugs, bugs);
        renderBugs(elements.bugFilter?.value || "all");
        refreshAchievements();
        showToast(`Bug status changed to ${BUG_STATUS_LABELS[bug.status]}.`, "info");
    }

    const ACHIEVEMENTS = [
        { id: "first_project", name: "First Project", description: "Create your first project.", icon: "🚀", progress: () => Math.min(projects().length, 1) * 100 },
        { id: "five_projects", name: "Project Builder", description: "Create five projects.", icon: "🧱", progress: () => Math.min(projects().length / 5, 1) * 100 },
        { id: "ten_projects", name: "Project Collector", description: "Create ten projects.", icon: "🏗️", progress: () => Math.min(projects().length / 10, 1) * 100 },
        { id: "first_bug", name: "Bug Hunter", description: "Record your first bug report.", icon: "🐞", progress: () => Math.min(bugs.length, 1) * 100 },
        { id: "bug_fixer", name: "Bug Fixer", description: "Resolve five bug reports.", icon: "🛠️", progress: () => Math.min(bugs.filter((bug) => ["fixed", "closed"].includes(bug.status)).length / 5, 1) * 100 },
        { id: "note_taker", name: "Note Taker", description: "Create ten notes.", icon: "📝", progress: () => Math.min(notes.length / 10, 1) * 100 },
        { id: "category_master", name: "Category Master", description: "Use three different project categories.", icon: "📂", progress: () => Math.min(new Set(projects().map((project) => project.category)).size / 3, 1) * 100 },
        { id: "favorite_collector", name: "Favorite Collector", description: "Favorite three projects.", icon: "⭐", progress: () => Math.min(projects().filter((project) => Number(project.favorite) === 1).length / 3, 1) * 100 },
        { id: "study_week", name: "One-Week Streak", description: "Reach a seven-day study streak.", icon: "🔥", progress: () => Math.min(stats.streak / 7, 1) * 100 },
        { id: "study_month", name: "One-Month Streak", description: "Reach a thirty-day study streak.", icon: "⚡", progress: () => Math.min(stats.streak / 30, 1) * 100 },
    ];

    function projects() {
        return window.projectManager?.getProjects() || [];
    }

    function refreshAchievements() {
        const container = document.getElementById("achievements-container");
        const count = document.getElementById("achievement-count");
        if (!container) return;
        container.replaceChildren();

        let newlyUnlocked = [];
        ACHIEVEMENTS.forEach((achievement) => {
            const progress = Math.round(Math.max(0, Math.min(100, achievement.progress())));
            const isUnlocked = progress >= 100;
            const wasUnlocked = unlockedAchievements.includes(achievement.id);
            if (isUnlocked && !wasUnlocked) {
                unlockedAchievements.push(achievement.id);
                achievementsData[achievement.id] = { unlockedAt: new Date().toISOString() };
                newlyUnlocked.push(achievement);
            }

            const card = createElement("article", `achievement-card ${isUnlocked ? "unlocked" : "locked"}`);
            card.appendChild(createElement("span", "achievement-icon", achievement.icon));
            card.appendChild(createElement("h3", "achievement-name", achievement.name));
            card.appendChild(createElement("p", "achievement-desc", achievement.description));
            const progressTrack = createElement("div", "achievement-progress");
            const progressFill = createElement("div", "achievement-fill");
            progressFill.style.width = `${progress}%`;
            progressTrack.appendChild(progressFill);
            card.appendChild(progressTrack);
            card.appendChild(createElement("span", "achievement-status", isUnlocked ? "Unlocked" : `${progress}%`));
            container.appendChild(card);
        });

        if (count) count.textContent = `${unlockedAchievements.length} / ${ACHIEVEMENTS.length} Unlocked`;
        writeStorage(STORAGE_KEYS.unlocked, unlockedAchievements);
        writeStorage(STORAGE_KEYS.achievementData, achievementsData);
        newlyUnlocked.forEach((achievement) => showToast(`Achievement unlocked: ${achievement.name}!`, "success"));
    }
    window.refreshAchievements = refreshAchievements;

    function initializeKeyboardShortcuts() {
        document.addEventListener("keydown", (event) => {
            if (event.ctrlKey && event.key.toLowerCase() === "n") {
                event.preventDefault();
                elements.addNoteButton?.click();
            }
            if (event.ctrlKey && event.key.toLowerCase() === "p") {
                event.preventDefault();
                document.getElementById("add-project")?.click();
            }
            if (event.ctrlKey && event.key.toLowerCase() === "t") {
                event.preventDefault();
                elements.themeButton?.click();
            }
            if (event.ctrlKey && event.key.toLowerCase() === "s") {
                event.preventDefault();
                showToast("Your notes, bug reports and preferences are saved in this browser.", "info");
            }
            if (event.key === "Escape") closeBugModal();
        });
    }

    function initialize() {
        initializeTheme();
        initializeNavigation();
        initializeHeroActions();
        elements.addNoteButton?.addEventListener("click", addNote);
        elements.addBugButton?.addEventListener("click", openBugModal);
        elements.closeBugModal?.addEventListener("click", closeBugModal);
        elements.saveBugButton?.addEventListener("click", saveBug);
        elements.bugModal?.addEventListener("click", (event) => {
            if (event.target === elements.bugModal) closeBugModal();
        });
        elements.bugFilter?.addEventListener("change", () => renderBugs(elements.bugFilter.value));
        renderNotes();
        renderBugs();
        initializeStudyTracker();
        updateStats();
        refreshAchievements();
        initializeKeyboardShortcuts();

        const todayDate = document.getElementById("today-date");
        if (todayDate) todayDate.textContent = new Date().toLocaleDateString(undefined, { dateStyle: "full" });
    }

    document.addEventListener("DOMContentLoaded", initialize, { once: true });
})();
