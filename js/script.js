// =========================
// متغیرهای سراسری
// =========================

let projects = [];
let bugs = [];
let notes = [];

// =========================
// Sidebar Active Menu
// =========================

const menuItems = document.querySelectorAll(".sidebar-nav li");

menuItems.forEach(item => {
    item.addEventListener("click", () => {
        menuItems.forEach(li => li.classList.remove("active"));
        item.classList.add("active");
    });
});

// =========================
// Sidebar Navigation
// =========================

const sidebarLinks = {
    "Dashboard": "#dashboard",
    "Profile": ".profile-section",
    "Goals": ".current-goal",
    "Roadmap": ".roadmap-section",
    "Planner": ".weekly-planner",
    "Notes": ".notes-section",
    "Projects": ".recent-projects",
    "Bugs": "#bugs",
    "Achievements": "#achievements",
    "Statistics": ".analytics",
    "Settings": ".settings-section"
};

document.querySelectorAll(".sidebar-nav a").forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const text = link.textContent.trim();
        const target = sidebarLinks[text];
        if (target) {
            const element = document.querySelector(target);
            if (element) {
                element.scrollIntoView({ 
                    behavior: "smooth",
                    block: "start"
                });
            }
        }
    });
});

// =========================
// Hero Buttons
// =========================

const startBtn = document.getElementById("start-learning");
if (startBtn) {
    startBtn.addEventListener("click", () => {
        const todayPlan = document.querySelector(".today-plan");
        if (todayPlan) {
            todayPlan.scrollIntoView({ 
                behavior: "smooth",
                block: "start"
            });
            showToast("📅 Let's start today's plan!", "success");
        }
    });
}

const roadmapBtn = document.getElementById("view-roadmap");
if (roadmapBtn) {
    roadmapBtn.addEventListener("click", () => {
        const roadmap = document.querySelector(".roadmap-section");
        if (roadmap) {
            roadmap.scrollIntoView({ 
                behavior: "smooth",
                block: "start"
            });
            showToast("🛣 Your learning roadmap is ready!", "success");
        }
    });
}

// =========================
// Theme Toggle
// =========================

const themeBtn = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("theme") || "dark-theme";

document.body.className = savedTheme;

if (themeBtn) {
    if (savedTheme === "light-theme") {
        themeBtn.className = "fa-regular fa-sun";
    } else {
        themeBtn.className = "fa-regular fa-moon";
    }
}

if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        const isDark = document.body.classList.contains("dark-theme");
        
        document.body.classList.remove("dark-theme", "light-theme");
        
        const newTheme = isDark ? "light-theme" : "dark-theme";
        document.body.classList.add(newTheme);
        
        localStorage.setItem("theme", newTheme);
        
        themeBtn.className = isDark ? "fa-regular fa-sun" : "fa-regular fa-moon";
        
        showToast(`🌓 Theme changed to ${newTheme.replace('-theme', '')} mode`, "success");
    });
}

// =========================
// Today's Plan
// =========================

const checkboxes = document.querySelectorAll(".today-plan input[type='checkbox']");

checkboxes.forEach((checkbox, index) => {
    const saved = localStorage.getItem(`task-${index}`);
    if (saved === "true") {
        checkbox.checked = true;
        const taskDiv = checkbox.closest(".task");
        if (taskDiv) {
            taskDiv.classList.add("completed");
        }
    }
    
    checkbox.addEventListener("change", () => {
        localStorage.setItem(`task-${index}`, checkbox.checked);
        const taskDiv = checkbox.closest(".task");
        if (taskDiv) {
            taskDiv.classList.toggle("completed", checkbox.checked);
        }
        updateTaskProgress();
    });
});

function updateTaskProgress() {
    const allCheckboxes = document.querySelectorAll(".today-plan input[type='checkbox']");
    const total = allCheckboxes.length;
    const completed = document.querySelectorAll(".today-plan input[type='checkbox']:checked").length;
    
    const progressText = document.querySelector(".today-plan .task-progress");
    if (progressText) {
        progressText.textContent = `${completed}/${total} tasks done`;
    }
}

updateTaskProgress();

// =========================
// Dashboard Stats
// =========================

const defaultStats = {
    todayStudy: 2,
    streak: 7,
    projects: 6,
    progress: 35
};

function loadStats() {
    const saved = localStorage.getItem("stats");
    if (saved) {
        return JSON.parse(saved);
    }
    return defaultStats;
}

function saveStats(stats) {
    localStorage.setItem("stats", JSON.stringify(stats));
}

function updateStats() {
    const stats = loadStats();
    const projectCount = typeof projects !== 'undefined' ? projects.length : 0;
    
    document.getElementById("today-study").textContent = stats.todayStudy;
    document.getElementById("current-streak").textContent = stats.streak;
    document.getElementById("active-projects").textContent = projectCount; 
    document.getElementById("roadmap-progress").textContent = stats.progress + "%";
    
    const progressFill = document.getElementById("progress-fill");
    const progressText = document.getElementById("progress-text");
    const goalFill = document.getElementById("goal-fill");
    const goalPercent = document.getElementById("goal-percent");
    
    if (progressFill) progressFill.style.width = stats.progress + "%";
    if (progressText) progressText.textContent = stats.progress + "%";
    if (goalFill) goalFill.style.width = stats.progress + "%";
    if (goalPercent) goalPercent.textContent = stats.progress + "%";
    
    return stats;
}

updateStats();

// =========================
// Today Date
// =========================

const todayDate = document.getElementById("today-date");
if (todayDate) {
    const now = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    todayDate.textContent = now.toLocaleDateString('fa-IR', options);
}

// =========================
// Notes System
// =========================

const notesContainer = document.getElementById("notes-container");
const addNoteBtn = document.getElementById("add-note");

notes = JSON.parse(localStorage.getItem("notes")) || [];

function renderNotes() {
    if (!notesContainer) return;
    notesContainer.innerHTML = "";
    
    if (notes.length === 0) {
        notesContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">
                <i class="fa-regular fa-note-sticky" style="font-size: 48px; margin-bottom: 15px; display: block;"></i>
                <p>No notes yet. Click "Add Note" to create one! 📝</p>
            </div>
        `;
        return;
    }
    
    notes.forEach((note, index) => {
        const noteDiv = document.createElement("div");
        noteDiv.className = "note";
        noteDiv.innerHTML = `
            <textarea rows="3" placeholder="Write your note here...">${note}</textarea>
            <div style="display: flex; gap: 10px; margin-top: 15px;">
                <button onclick="deleteNote(${index})" style="
                    background: #ef4444;
                    color: white;
                    border: none;
                    padding: 8px 18px;
                    border-radius: 10px;
                    cursor: pointer;
                    font-family: inherit;
                    font-weight: 600;
                    transition: all 0.3s ease;
                    box-shadow: 0 5px 15px rgba(239,68,68,0.3);
                " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                    🗑 Delete
                </button>
                <span style="color: var(--text-secondary); font-size: 13px; display: flex; align-items: center;">
                    #${index + 1}
                </span>
            </div>
        `;
        notesContainer.appendChild(noteDiv);
    });
    
    document.querySelectorAll(".note textarea").forEach((textarea) => {
        textarea.addEventListener("input", () => {
            const allNotes = document.querySelectorAll(".note textarea");
            const newNotes = [];
            allNotes.forEach(ta => newNotes.push(ta.value));
            notes = newNotes;
            localStorage.setItem("notes", JSON.stringify(notes));
        });
    });
}

function deleteNote(index) {
    if (confirm("Delete this note?")) {
        notes.splice(index, 1);
        localStorage.setItem("notes", JSON.stringify(notes));
        renderNotes();
        showToast("🗑 Note deleted!", "warning");
    }
}

if (addNoteBtn) {
    addNoteBtn.addEventListener("click", () => {
        notes.push("New note...");
        localStorage.setItem("notes", JSON.stringify(notes));
        renderNotes();
        showToast("📝 New note created!", "success");
        
        const textareas = document.querySelectorAll(".note textarea");
        if (textareas.length) {
            const last = textareas[textareas.length - 1];
            last.focus();
            last.select();
        }
    });
}

renderNotes();

// =========================
// Toast Notification
// =========================

function showToast(message, type = "success") {
    const oldToast = document.querySelector(".toast-notification");
    if (oldToast) {
        oldToast.remove();
    }
    
    const toast = document.createElement("div");
    toast.className = "toast-notification";
    
    const colors = {
        success: "#22c55e",
        error: "#ef4444",
        warning: "#f59e0b",
        info: "#3B82F6"
    };
    
    const icons = {
        success: "✅",
        error: "❌",
        warning: "⚠️",
        info: "ℹ️"
    };
    
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: ${colors[type] || colors.success};
        color: white;
        padding: 16px 28px;
        border-radius: 14px;
        font-weight: 600;
        font-size: 15px;
        box-shadow: 0 15px 50px rgba(0,0,0,0.3);
        z-index: 9999;
        animation: fadeUp 0.5s ease;
        cursor: pointer;
        font-family: 'Vazirmatn', sans-serif;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 200px;
        max-width: 400px;
        border: 1px solid rgba(255,255,255,0.1);
    `;
    
    toast.innerHTML = `
        <span>${icons[type] || icons.success}</span>
        <span>${message}</span>
    `;
    
    document.body.appendChild(toast);
    
    toast.addEventListener("click", () => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(20px)";
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    });
    
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(20px)";
            toast.style.transition = "all 0.3s ease";
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }
    }, 3000);
}

// =========================
// Bug Tracker System 🐞
// =========================

bugs = JSON.parse(localStorage.getItem("bugs")) || [];

const bugsContainer = document.getElementById("bugs-container");
const addBugBtn = document.getElementById("add-bug");
const bugModal = document.getElementById("bug-modal");
const closeBugModal = document.getElementById("close-bug-modal");
const saveBugBtn = document.getElementById("save-bug-btn");
const bugFilter = document.getElementById("bug-filter");

let editBugId = null;
let editBugMode = false;

function renderBugs(filter = "all") {
    if (!bugsContainer) return;
    bugsContainer.innerHTML = "";
    
    let filteredBugs = bugs;
    
    if (filter !== "all") {
        filteredBugs = bugs.filter(bug => bug.status === filter);
    }
    
    if (filteredBugs.length === 0) {
        bugsContainer.innerHTML = `
            <div class="bugs-empty">
                <i class="fa-solid fa-bug"></i>
                <p>No bugs found. ${bugs.length === 0 ? 'Click "Add Bug" to report one! 🐞' : 'Try changing the filter.'}</p>
            </div>
        `;
        return;
    }
    
    filteredBugs.forEach((bug, index) => {
        const card = document.createElement("div");
        card.className = "bug-card";
        card.style.animationDelay = `${index * 0.1}s`;
        
        const priorityLabels = {
            high: "🔴 High",
            medium: "🟡 Medium",
            low: "🟢 Low"
        };
        
        const statusLabels = {
            open: "🐛 Open",
            "in-progress": "🔄 In Progress",
            fixed: "✅ Fixed",
            closed: "🔒 Closed"
        };
        
        const realIndex = bugs.indexOf(bug);
        
        card.innerHTML = `
            <div class="bug-header">
                <span class="bug-title">${bug.title}</span>
                <span class="bug-priority ${bug.priority}">${priorityLabels[bug.priority]}</span>
            </div>
            <p class="bug-description">${bug.description}</p>
            <div class="bug-meta">
                <span class="bug-status ${bug.status}">${statusLabels[bug.status]}</span>
                <span class="bug-date">📅 ${bug.date || new Date().toLocaleDateString('fa-IR')}</span>
                <div class="bug-actions">
                    <button class="bug-status-btn" onclick="changeBugStatus(${realIndex})">
                        ⏩ Next
                    </button>
                    <button class="bug-delete-btn" onclick="deleteBug(${realIndex})">
                        🗑
                    </button>
                </div>
            </div>
        `;
        bugsContainer.appendChild(card);
    });
}

if (addBugBtn) {
    addBugBtn.addEventListener("click", () => {
        editBugId = null;
        editBugMode = false;
        document.getElementById("bug-modal-title").textContent = "🐞 Add New Bug";
        document.getElementById("bug-title").value = "";
        document.getElementById("bug-description").value = "";
        document.getElementById("bug-priority").value = "medium";
        document.getElementById("bug-status").value = "open";
        bugModal.classList.add("active");
        document.getElementById("bug-title").focus();
    });
}

if (closeBugModal) {
    closeBugModal.addEventListener("click", () => {
        bugModal.classList.remove("active");
    });
}

if (bugModal) {
    bugModal.addEventListener("click", (e) => {
        if (e.target === bugModal) {
            bugModal.classList.remove("active");
        }
    });
}

if (saveBugBtn) {
    saveBugBtn.addEventListener("click", () => {
        const title = document.getElementById("bug-title").value.trim();
        const description = document.getElementById("bug-description").value.trim();
        const priority = document.getElementById("bug-priority").value;
        const status = document.getElementById("bug-status").value;
        
        if (title === "" || description === "") {
            showToast("❌ Please fill in title and description!", "error");
            return;
        }
        
        if (editBugMode && editBugId !== null) {
            bugs[editBugId].title = title;
            bugs[editBugId].description = description;
            bugs[editBugId].priority = priority;
            bugs[editBugId].status = status;
            showToast("✅ Bug updated successfully!", "success");
        } else {
            bugs.push({
                title: title,
                description: description,
                priority: priority,
                status: status,
                date: new Date().toLocaleDateString('fa-IR')
            });
            showToast("🐞 Bug reported successfully!", "success");
        }
        
        localStorage.setItem("bugs", JSON.stringify(bugs));
        renderBugs(bugFilter.value);
        bugModal.classList.remove("active");
        
        if (typeof refreshAchievements === 'function') {
            setTimeout(refreshAchievements, 300);
        }
    });
}

function deleteBug(index) {
    if (confirm(`Delete bug "${bugs[index].title}"?`)) {
        const bugName = bugs[index].title;
        showToast(`🗑 Bug "${bugName}" deleted!`, "warning");
        bugs.splice(index, 1);
        localStorage.setItem("bugs", JSON.stringify(bugs));
        renderBugs(bugFilter.value);
        
        if (typeof refreshAchievements === 'function') {
            setTimeout(refreshAchievements, 300);
        }
    }
}

function changeBugStatus(index) {
    const statusCycle = ["open", "in-progress", "fixed", "closed"];
    const currentStatus = bugs[index].status;
    const currentIndex = statusCycle.indexOf(currentStatus);
    const nextIndex = (currentIndex + 1) % statusCycle.length;
    
    bugs[index].status = statusCycle[nextIndex];
    localStorage.setItem("bugs", JSON.stringify(bugs));
    renderBugs(bugFilter.value);
    
    const statusLabels = {
        open: "Open",
        "in-progress": "In Progress",
        fixed: "Fixed",
        closed: "Closed"
    };
    showToast(`🔄 Bug status changed to "${statusLabels[bugs[index].status]}"`, "info");
    
    if (typeof refreshAchievements === 'function') {
        setTimeout(refreshAchievements, 300);
    }
}

if (bugFilter) {
    bugFilter.addEventListener("change", () => {
        renderBugs(bugFilter.value);
    });
}

if (bugs.length === 0) {
    bugs = [
        {
            title: "Dashboard not loading on mobile",
            description: "When opening the dashboard on iPhone, the hero section doesn't load properly.",
            priority: "high",
            status: "open",
            date: new Date().toLocaleDateString('fa-IR')
        },
        {
            title: "Dark mode toggle not saving",
            description: "After refreshing the page, dark/light mode resets to default.",
            priority: "medium",
            status: "in-progress",
            date: new Date().toLocaleDateString('fa-IR')
        },
        {
            title: "Project progress bar bug",
            description: "Progress bar in project cards doesn't update after editing.",
            priority: "low",
            status: "fixed",
            date: new Date().toLocaleDateString('fa-IR')
        }
    ];
    localStorage.setItem("bugs", JSON.stringify(bugs));
}

renderBugs("all");

console.log(`🐞 Loaded ${bugs.length} bugs`);

// =========================
// Achievements System 🏆
// =========================

const ACHIEVEMENTS = [
    {
        id: 'first_project',
        name: '🚀 First Project',
        description: 'Create your first project',
        icon: '🚀',
        rarity: 'common',
        check: () => projects.length >= 1,
        progress: () => Math.min(projects.length, 1) / 1 * 100
    },
    {
        id: 'project_master',
        name: '💻 Project Master',
        description: 'Create 5 projects',
        icon: '💻',
        rarity: 'common',
        check: () => projects.length >= 5,
        progress: () => Math.min(projects.length, 5) / 5 * 100
    },
    {
        id: 'project_legend',
        name: '⭐ Project Legend',
        description: 'Create 10 projects',
        icon: '⭐',
        rarity: 'rare',
        check: () => projects.length >= 10,
        progress: () => Math.min(projects.length, 10) / 10 * 100
    },
    {
        id: 'bug_hunter',
        name: '🐞 Bug Hunter',
        description: 'Report your first bug',
        icon: '🐞',
        rarity: 'common',
        check: () => bugs.length >= 1,
        progress: () => Math.min(bugs.length, 1) / 1 * 100
    },
    {
        id: 'bug_squasher',
        name: '🔧 Bug Squasher',
        description: 'Fix 5 bugs (mark as Fixed/Closed)',
        icon: '🔧',
        rarity: 'rare',
        check: () => bugs.filter(b => b.status === 'fixed' || b.status === 'closed').length >= 5,
        progress: () => Math.min(bugs.filter(b => b.status === 'fixed' || b.status === 'closed').length, 5) / 5 * 100
    },
    {
        id: 'study_streak_7',
        name: '🔥 7-Day Streak',
        description: 'Study 7 days in a row',
        icon: '🔥',
        rarity: 'common',
        check: () => {
            const stats = loadStats();
            return stats.streak >= 7;
        },
        progress: () => {
            const stats = loadStats();
            return Math.min(stats.streak, 7) / 7 * 100;
        }
    },
    {
        id: 'study_streak_30',
        name: '⚡ 30-Day Streak',
        description: 'Study 30 days in a row',
        icon: '⚡',
        rarity: 'epic',
        check: () => {
            const stats = loadStats();
            return stats.streak >= 30;
        },
        progress: () => {
            const stats = loadStats();
            return Math.min(stats.streak, 30) / 30 * 100;
        }
    },
    {
        id: 'note_taker',
        name: '📝 Note Taker',
        description: 'Create 10 notes',
        icon: '📝',
        rarity: 'common',
        check: () => notes.length >= 10,
        progress: () => Math.min(notes.length, 10) / 10 * 100
    },
    {
        id: 'category_master',
        name: '📂 Category Master',
        description: 'Have projects in 3 different categories',
        icon: '📂',
        rarity: 'rare',
        check: () => {
            const categories = new Set(projects.map(p => p.category));
            return categories.size >= 3;
        },
        progress: () => {
            const categories = new Set(projects.map(p => p.category));
            return Math.min(categories.size, 3) / 3 * 100;
        }
    },
    {
        id: 'favorite_collector',
        name: '⭐ Favorite Collector',
        description: 'Have 3 favorite projects',
        icon: '⭐',
        rarity: 'rare',
        check: () => projects.filter(p => p.favorite === true).length >= 3,
        progress: () => Math.min(projects.filter(p => p.favorite === true).length, 3) / 3 * 100
    }
];

let unlockedAchievements = JSON.parse(localStorage.getItem('unlockedAchievements')) || [];
let achievementsData = JSON.parse(localStorage.getItem('achievementsData')) || {};

function checkAchievements() {
    let justUnlocked = [];
    
    ACHIEVEMENTS.forEach(achievement => {
        const isUnlocked = achievement.check();
        const wasUnlocked = unlockedAchievements.includes(achievement.id);
        
        if (isUnlocked && !wasUnlocked) {
            justUnlocked.push(achievement);
            unlockedAchievements.push(achievement.id);
            achievementsData[achievement.id] = {
                unlockedAt: new Date().toISOString(),
                progress: achievement.progress()
            };
        } else if (isUnlocked) {
            achievementsData[achievement.id] = {
                ...achievementsData[achievement.id],
                progress: achievement.progress()
            };
        } else {
            achievementsData[achievement.id] = {
                progress: achievement.progress()
            };
        }
    });
    
    if (justUnlocked.length > 0) {
        localStorage.setItem('unlockedAchievements', JSON.stringify(unlockedAchievements));
        localStorage.setItem('achievementsData', JSON.stringify(achievementsData));
        
        justUnlocked.forEach(ach => {
            showToast(`🏆 Achievement Unlocked: ${ach.name}!`, 'success');
            setTimeout(() => {
                const cards = document.querySelectorAll('.achievement-card');
                cards.forEach(card => {
                    if (card.querySelector('.achievement-name').textContent === ach.name) {
                        card.classList.add('unlocking');
                        setTimeout(() => card.classList.remove('unlocking'), 600);
                    }
                });
            }, 300);
        });
    }
    
    localStorage.setItem('unlockedAchievements', JSON.stringify(unlockedAchievements));
    localStorage.setItem('achievementsData', JSON.stringify(achievementsData));
    
    return { unlocked: unlockedAchievements, justUnlocked };
}

function renderAchievements() {
    const container = document.getElementById('achievements-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    checkAchievements();
    
    const unlockedCount = unlockedAchievements.length;
    const totalCount = ACHIEVEMENTS.length;
    const countElement = document.getElementById('achievement-count');
    if (countElement) {
        countElement.textContent = `${unlockedCount} / ${totalCount} Unlocked`;
    }
    
    ACHIEVEMENTS.forEach(achievement => {
        const isUnlocked = unlockedAchievements.includes(achievement.id);
        const progress = achievement.progress();
        const data = achievementsData[achievement.id] || { progress: 0 };
        
        const card = document.createElement('div');
        card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`;
        if (achievement.rarity && isUnlocked) {
            card.classList.add(achievement.rarity);
        }
        
        const statusText = isUnlocked ? '✅ Unlocked' : '🔒 Locked';
        const statusClass = isUnlocked ? 'unlocked' : 'locked';
        
        let dateText = '';
        if (isUnlocked && data.unlockedAt) {
            const date = new Date(data.unlockedAt);
            dateText = `<span style="font-size: 11px; color: var(--text-secondary); display: block; margin-top: 4px;">
                🎉 ${date.toLocaleDateString('fa-IR')}
            </span>`;
        }
        
        card.innerHTML = `
            <span class="achievement-icon">${achievement.icon}</span>
            <div class="achievement-name">${achievement.name}</div>
            <div class="achievement-desc">${achievement.description}</div>
            <div class="achievement-progress">
                <div class="achievement-fill" style="width: ${progress}%;"></div>
            </div>
            <span class="achievement-status ${statusClass}">${statusText}</span>
            ${dateText}
        `;
        
        container.appendChild(card);
    });
}

function refreshAchievements() {
    checkAchievements();
    renderAchievements();
}

if (saveBugBtn) {
    saveBugBtn.addEventListener('click', function() {
        setTimeout(refreshAchievements, 500);
    });
}

if (addNoteBtn) {
    addNoteBtn.addEventListener('click', function() {
        setTimeout(refreshAchievements, 500);
    });
}

if (startBtn) {
    startBtn.addEventListener('click', function() {
        setTimeout(refreshAchievements, 500);
    });
}

setTimeout(() => {
    renderAchievements();
    console.log(`🏆 ${unlockedAchievements.length}/${ACHIEVEMENTS.length} achievements unlocked`);
}, 100);

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(refreshAchievements, 200);
});

window.refreshAchievements = refreshAchievements;
window.achievements = {
    list: ACHIEVEMENTS,
    unlocked: () => unlockedAchievements,
    data: () => achievementsData,
    refresh: refreshAchievements
};

// =========================
// Keyboard Shortcuts
// =========================

document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "n") {
        e.preventDefault();
        if (addNoteBtn) {
            addNoteBtn.click();
        }
    }
    
    if (e.ctrlKey && e.key === "p") {
        e.preventDefault();
        const addBtn = document.getElementById("add-project");
        if (addBtn) {
            addBtn.click();
        }
    }
    
    if (e.ctrlKey && e.key === "t") {
        e.preventDefault();
        if (themeBtn) {
            themeBtn.click();
        }
    }
    
    if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        showToast("💾 All data saved automatically!", "info");
    }
    
    if (e.key === "Escape") {
        const modal = document.getElementById("project-modal");
        if (modal && modal.classList.contains("active")) {
            modal.classList.remove("active");
        }
        const bugModalEl = document.getElementById("bug-modal");
        if (bugModalEl && bugModalEl.classList.contains("active")) {
            bugModalEl.classList.remove("active");
        }
    }
});

// =========================
// Console Info
// =========================

console.log("🚀 Aida's Dev Hub V2 loaded successfully!");
console.log("💡 Shortcuts: Ctrl+N (Note), Ctrl+P (Project), Ctrl+T (Theme)");

// =========================
// Smooth Scroll
// =========================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === "#") return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// =========================
// Mobile Sidebar
// =========================

function handleMobileSidebar() {
    const sidebar = document.querySelector(".sidebar");
    
    if (window.innerWidth <= 768) {
        const existingToggle = document.querySelector(".mobile-menu-toggle");
        if (!existingToggle) {
            const toggle = document.createElement("button");
            toggle.className = "mobile-menu-toggle";
            toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
            toggle.style.cssText = `
                position: fixed;
                top: 15px;
                left: 15px;
                z-index: 1000;
                background: var(--primary);
                color: white;
                border: none;
                width: 45px;
                height: 45px;
                border-radius: 12px;
                font-size: 20px;
                cursor: pointer;
                box-shadow: 0 5px 20px rgba(59,130,246,0.4);
                display: flex;
                align-items: center;
                justify-content: center;
            `;
            
            toggle.addEventListener("click", () => {
                const sidebar = document.querySelector(".sidebar");
                if (sidebar.style.transform === "translateX(0%)") {
                    sidebar.style.transform = "translateX(-100%)";
                } else {
                    sidebar.style.transform = "translateX(0%)";
                }
            });
            
            document.body.prepend(toggle);
        }
        
        if (sidebar) {
            sidebar.style.position = "fixed";
            sidebar.style.top = "0";
            sidebar.style.right = "0";
            sidebar.style.height = "100vh";
            sidebar.style.zIndex = "999";
            sidebar.style.transform = "translateX(100%)";
            sidebar.style.transition = "transform 0.3s ease";
            sidebar.style.width = "280px";
            sidebar.style.background = "rgba(14,20,35,0.95)";
            sidebar.style.backdropFilter = "blur(20px)";
            sidebar.style.borderLeft = "1px solid var(--glass-border)";
        }
    } else {
        if (sidebar) {
            sidebar.style.position = "relative";
            sidebar.style.transform = "translateX(0)";
            sidebar.style.width = "270px";
            sidebar.style.height = "auto";
            sidebar.style.background = "rgba(14,20,35,0.85)";
        }
        
        const menuToggle = document.querySelector(".mobile-menu-toggle");
        if (menuToggle) {
            menuToggle.style.display = "none";
        }
    }
}

handleMobileSidebar();
window.addEventListener("resize", handleMobileSidebar);

document.querySelectorAll(".today-plan input[type='checkbox']").forEach(checkbox => {
    if (checkbox.checked) {
        const task = checkbox.closest(".task");
        if (task) {
            task.classList.add("completed");
        }
    }
});

console.log("✅ All systems ready!");