// =========================
// Aida Dev Hub V2
// Projects Manager
// =========================

// 🔥 projects قبلاً توی script.js تعریف شده، دیگه اینجا تعریف نکن!

let editMode = false;
let editingProjectId = null;
let currentCategory = 'all';
let showFavoritesOnly = false;

const projectsContainer = document.getElementById("projects-grid");
const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toast-message");
const modal = document.getElementById("project-modal");
const closeModal = document.getElementById("close-modal");
const saveBtn = document.getElementById("save-project-btn");

// ==========================================
// Load & Save
// ==========================================

function loadProjects() {
    const savedProjects = localStorage.getItem("projects");
    if (savedProjects) {
        projects = JSON.parse(savedProjects);
    } else {
        projects = [
            {
                id: 1,
                title: "Developer Dashboard",
                description: "Personal dashboard for learning and productivity.",
                tags: ["HTML", "CSS"],
                category: "frontend",
                progress: 70,
                status: "In Progress",
                image: "https://picsum.photos/400/220?random=1",
                favorite: false,
                order: 0
            },
            {
                id: 2,
                title: "Tic Tac Toe",
                description: "Python console game.",
                tags: ["Python"],
                category: "python",
                progress: 100,
                status: "Completed",
                image: "https://picsum.photos/400/220?random=2",
                favorite: true,
                order: 1
            }
        ];
        saveProjects();
        if (typeof updateStats === 'function') {
            setTimeout(updateStats, 100);
        }
    }
}

function saveProjects() {
    localStorage.setItem("projects", JSON.stringify(projects));
}

// ==========================================
// Show Toast
// ==========================================

function showToast(message) {
    if (toastMessage && toast) {
        toastMessage.textContent = message;
        toast.classList.add("show");
        setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
    }
}

// ==========================================
// Render
// ==========================================

function renderProjects(category = currentCategory) {
    if (!projectsContainer) return;
    projectsContainer.innerHTML = "";
    
    // 🔥 ایمنی
    if (!projects || !Array.isArray(projects)) {
        projects = [];
    }
    
    let filteredProjects = projects;
    if (category !== 'all') {
        filteredProjects = filteredProjects.filter(p => p.category === category);
    }
    
    if (showFavoritesOnly) {
        filteredProjects = filteredProjects.filter(p => p.favorite === true);
    }
    
    filteredProjects.sort((a, b) => (a.order || 0) - (b.order || 0));
    
    if (filteredProjects.length === 0) {
        let message = 'No projects yet. Click "Add Project" to create one! 💻';
        if (projects.length > 0 && showFavoritesOnly) {
            message = '⭐ No favorite projects yet. Star a project to see it here!';
        } else if (projects.length > 0 && category !== 'all') {
            message = '📂 No projects in this category.';
        }
        projectsContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">
                <i class="fa-solid fa-code" style="font-size: 48px; margin-bottom: 15px; display: block;"></i>
                <p>${message}</p>
            </div>
        `;
        return;
    }
    
    filteredProjects.forEach((project, index) => {
        const card = document.createElement("div");
        card.className = "project-card";
        card.draggable = true;
        card.dataset.id = project.id;
        card.dataset.index = index;
        
        const categoryLabels = {
            frontend: "🎨 Frontend",
            backend: "⚙️ Backend",
            fullstack: "🌐 Fullstack",
            python: "🐍 Python",
            other: "📦 Other"
        };
        
        const isFavorite = project.favorite || false;
        const starClass = isFavorite ? 'active' : '';
        const starIcon = isFavorite ? '⭐' : '☆';
        const tags = project.tags && Array.isArray(project.tags) ? project.tags : [];
        
        card.innerHTML = `
            <div class="drag-handle">
                <i class="fa-solid fa-grip-lines"></i>
            </div>
            <img src="${project.image || 'https://picsum.photos/400/220?random=' + Date.now()}" alt="${project.title}">
            <div class="project-content">
                <div class="project-header">
                    <h3>${project.title}</h3>
                    <button class="favorite-btn ${starClass}" onclick="toggleFavorite(${project.id})" title="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}">
                        ${starIcon}
                    </button>
                </div>
                <p>${project.description || ''}</p>
                <div class="project-tags">
                    ${tags.map(tag => `<span>${tag}</span>`).join("")}
                </div>
                <span class="project-category ${project.category || 'other'}">${categoryLabels[project.category] || '📦 Other'}</span>
                <div class="progress-bar" style="margin-top: 12px;">
                    <div class="progress-fill" style="width:${project.progress || 0}%"></div>
                </div>
                <br>
                <div class="project-footer">
                    <span>${project.status || 'In Progress'}</span>
                    <div>
                        <button class="edit-btn" onclick="editProject(${project.id})">
                            ✏️ Edit
                        </button>
                        <button class="delete-btn" onclick="deleteProject(${project.id})">
                            🗑 Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
        projectsContainer.appendChild(card);
    });
    
    setupDragDrop();
}

// ==========================================
// Drag & Drop
// ==========================================

let draggedId = null;

function setupDragDrop() {
    const cards = document.querySelectorAll('.project-card');
    
    cards.forEach(card => {
        card.addEventListener('dragstart', (e) => {
            draggedId = parseInt(card.dataset.id);
            card.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', card.dataset.id);
        });
        
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            document.querySelectorAll('.project-card.drag-over').forEach(el => {
                el.classList.remove('drag-over');
            });
        });
        
        card.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });
        
        card.addEventListener('dragenter', (e) => {
            e.preventDefault();
            if (parseInt(card.dataset.id) !== draggedId) {
                card.classList.add('drag-over');
            }
        });
        
        card.addEventListener('dragleave', () => {
            card.classList.remove('drag-over');
        });
        
        card.addEventListener('drop', (e) => {
            e.preventDefault();
            card.classList.remove('drag-over');
            
            const draggedId = parseInt(e.dataTransfer.getData('text/plain'));
            const targetId = parseInt(card.dataset.id);
            
            if (draggedId !== targetId) {
                reorderProjects(draggedId, targetId);
            }
        });
    });
}

// 🔥 تابع تو اینجاست - کاملاً درسته
function reorderProjects(draggedId, targetId) {
    const draggedIndex = projects.findIndex(p => p.id === draggedId);
    const targetIndex = projects.findIndex(p => p.id === targetId);
    
    if (draggedIndex === -1 || targetIndex === -1) return;
    
    const [draggedItem] = projects.splice(draggedIndex, 1);
    projects.splice(targetIndex, 0, draggedItem);
    
    projects.forEach((p, index) => {
        p.order = index;
    });
    
    saveProjects();
    renderProjects(currentCategory);
    if (typeof updateStats === 'function') {
        setTimeout(updateStats, 100);
    }
    showToast('📦 Project reordered!');
}

// ==========================================
// Toggle Favorite
// ==========================================

function toggleFavorite(id) {
    const project = projects.find(p => p.id === id);
    if (project) {
        project.favorite = !project.favorite;
        saveProjects();
        renderProjects(currentCategory);

        if (typeof updateStats === 'function') {
            setTimeout(updateStats, 100);
        }

        const message = project.favorite ? '⭐ Added to favorites!' : '☆ Removed from favorites';
        showToast(message);
        
        if (typeof window.refreshAchievements === 'function') {
            setTimeout(window.refreshAchievements, 300);
        }
    }
}

// ==========================================
// Show Favorites Only
// ==========================================

function toggleFavoritesFilter() {
    showFavoritesOnly = !showFavoritesOnly;
    const btn = document.getElementById('show-favorites');
    if (btn) {
        btn.classList.toggle('active');
        btn.textContent = showFavoritesOnly ? '⭐ All Projects' : '⭐ Favorites';
    }
    renderProjects(currentCategory);
    if (typeof updateStats === 'function') {
        setTimeout(updateStats, 100);
    }
}

// ==========================================
// Delete Project
// ==========================================

function deleteProject(id) {
    if (confirm("Delete this project?")) {
        const projectName = projects.find(p => p.id === id)?.title || "Project";
        projects = projects.filter(project => project.id !== id);
        saveProjects();
        renderProjects(currentCategory);

        if (typeof updateStats === 'function') {
            setTimeout(updateStats, 100);
        }

        showToast(`🗑 "${projectName}" deleted!`);
        
        if (typeof window.refreshAchievements === 'function') {
            setTimeout(window.refreshAchievements, 300);
        }
    }
}

// ==========================================
// Edit Project
// ==========================================

function editProject(id) {
    const project = projects.find(p => p.id === id);
    if (!project) return;
    
    editMode = true;
    editingProjectId = id;
    
    document.getElementById("modal-title").textContent = "✏️ Edit Project";
    document.getElementById("project-title").value = project.title || "";
    document.getElementById("project-description").value = project.description || "";
    document.getElementById("project-tags").value = (project.tags && Array.isArray(project.tags)) ? project.tags.join(",") : "";
    document.getElementById("project-progress").value = project.progress || 0;
    document.getElementById("project-category").value = project.category || "other";
    
    if (project.image && !project.image.startsWith('blob:')) {
        const preview = document.getElementById('image-preview');
        const img = document.getElementById('image-preview-img');
        img.src = project.image;
        preview.style.display = 'block';
    }
    
    modal.classList.add("active");
}

// ==========================================
// Clear Modal
// ==========================================

function clearModal() {
    document.getElementById("modal-title").textContent = "Add New Project";
    document.getElementById("project-title").value = "";
    document.getElementById("project-description").value = "";
    document.getElementById("project-tags").value = "";
    document.getElementById("project-progress").value = "";
    document.getElementById("project-category").value = "frontend";
    document.getElementById("project-image").value = "";
    document.getElementById("image-preview").style.display = "none";
    document.getElementById("image-preview-img").src = "";
}

// ==========================================
// Search Projects
// ==========================================

function searchProjects(value) {
    const cards = document.querySelectorAll(".project-card");
    cards.forEach(card => {
        const title = card.querySelector("h3").textContent.toLowerCase();
        if (title.includes(value.toLowerCase())) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
}

// ==========================================
// Image Preview
// ==========================================

function setupImagePreview() {
    const fileInput = document.getElementById('project-image');
    const preview = document.getElementById('image-preview');
    const previewImg = document.getElementById('image-preview-img');
    
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    previewImg.src = event.target.result;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
}

// ==========================================
// Modal Events
// ==========================================

if (closeModal) {
    closeModal.addEventListener("click", () => {
        clearModal();
        editMode = false;
        editingProjectId = null;
        modal.classList.remove("active");
    });
}

if (modal) {
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            clearModal();
            editMode = false;
            editingProjectId = null;
            modal.classList.remove("active");
        }
    });
}

// ==========================================
// Save Project
// ==========================================

function saveProjectWithAchievements() {
    const title = document.getElementById("project-title").value.trim();
    const description = document.getElementById("project-description").value.trim();
    const tagsInput = document.getElementById("project-tags").value.trim();
    const progress = Number(document.getElementById("project-progress").value) || 0;
    const category = document.getElementById("project-category").value;
    const imageFile = document.getElementById("project-image").files[0];
    const previewImg = document.getElementById('image-preview-img');
    
    if (title === "") {
        showToast("❌ Project title is required!");
        return;
    }
    
    const tags = tagsInput ? tagsInput.split(",").map(t => t.trim()).filter(t => t !== "") : [];
    
    function saveOrUpdate(imageUrl) {
        if (editMode) {
            const project = projects.find(p => p.id === editingProjectId);
            if (project) {
                project.title = title;
                project.description = description;
                project.tags = tags;
                project.progress = progress;
                project.category = category;
                project.status = progress >= 100 ? "Completed" : "In Progress";
                if (imageUrl) project.image = imageUrl;
                showToast("✅ Project updated successfully!");
            }
        } else {
            projects.push({
                id: Date.now(),
                title: title,
                description: description,
                tags: tags,
                category: category,
                progress: progress,
                status: progress >= 100 ? "Completed" : "In Progress",
                image: imageUrl || `https://picsum.photos/400/220?random=${Date.now()}`,
                favorite: false,
                order: projects.length
            });
            showToast("✅ Project saved successfully!");
        }
        
        saveProjects();
        renderProjects(currentCategory);

        if (typeof updateStats === 'function') {
            setTimeout(updateStats, 100);
        }

        clearModal();
        editMode = false;
        editingProjectId = null;
        modal.classList.remove("active");
        
        if (typeof window.refreshAchievements === 'function') {
            setTimeout(window.refreshAchievements, 300);
        }
    }
    
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = (event) => {
            saveOrUpdate(event.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else if (previewImg.src && previewImg.src !== window.location.href) {
        saveOrUpdate(previewImg.src);
    } else {
        saveOrUpdate(null);
    }
}

// ==========================================
// Save Button
// ==========================================

if (saveBtn) {
    saveBtn.addEventListener("click", saveProjectWithAchievements);
}

// ==========================================
// Category Filter
// ==========================================

function setupCategoryFilter() {
    const buttons = document.querySelectorAll(".category-btn");
    
    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const category = btn.dataset.category;
            currentCategory = category;
            
            if (showFavoritesOnly) {
                showFavoritesOnly = false;
                const favBtn = document.getElementById('show-favorites');
                if (favBtn) {
                    favBtn.classList.remove('active');
                    favBtn.textContent = '⭐ Favorites';
                }
            }
            
            renderProjects(category);
            if (typeof updateStats === 'function') {
                setTimeout(updateStats, 100);
            }
        });
    });
}

// ==========================================
// Initialize
// ==========================================

function initProjects() {
    // 🔥 ایمنی
    if (typeof projects === 'undefined') {
        window.projects = [];
        projects = window.projects;
    }
    
    loadProjects();
    renderProjects('all');
    setupCategoryFilter();
    setupImagePreview();
    
    const favBtn = document.getElementById('show-favorites');
    if (favBtn) {
        favBtn.addEventListener('click', toggleFavoritesFilter);
    }
    
    const searchInput = document.querySelector(".search input");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            searchProjects(e.target.value);
        });
    }
    
    const addBtn = document.getElementById("add-project");
    if (addBtn) {
        addBtn.addEventListener("click", () => {
            editMode = false;
            editingProjectId = null;
            clearModal();
            modal.classList.add("active");
        });
    }
}

// ==========================================
// Auto Start
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    initProjects();
});