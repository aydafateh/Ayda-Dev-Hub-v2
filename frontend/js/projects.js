/**
 * Aida Dev Hub — project manager
 * Handles project CRUD, filtering, search and favorites through the Flask API.
 */
(() => {
    "use strict";

    const API_URL = "/api/v1/projects";
    const state = {
        projects: [],
        category: "all",
        favoritesOnly: false,
        editingId: null,
    };

    const elements = {
        container: document.getElementById("projects-grid"),
        modal: document.getElementById("project-modal"),
        modalTitle: document.getElementById("modal-title"),
        closeModal: document.getElementById("close-modal"),
        saveButton: document.getElementById("save-project-btn"),
        addButton: document.getElementById("add-project"),
        favoritesButton: document.getElementById("show-favorites"),
        searchInput: document.querySelector(".search input"),
        title: document.getElementById("project-title"),
        description: document.getElementById("project-description"),
        tags: document.getElementById("project-tags"),
        category: document.getElementById("project-category"),
        progress: document.getElementById("project-progress"),
    };

    const categoryLabels = {
        frontend: "🎨 Frontend",
        backend: "⚙️ Backend",
        fullstack: "🌐 Fullstack",
        python: "🐍 Python",
        other: "📦 Other",
    };

    function notify(message, type = "success") {
        if (typeof window.showToast === "function") {
            window.showToast(message, type);
        }
    }

    async function request(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            headers: {
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...options.headers,
            },
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || `Request failed (${response.status}).`);
        }
        return payload;
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function getTags(project) {
        if (Array.isArray(project.tags)) return project.tags;
        if (typeof project.tags !== "string") return [];
        return project.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
    }

    function createProjectCard(project) {
        const card = createElement("article", "project-card");
        card.dataset.id = String(project.id);

        if (project.image && /^https?:\/\//i.test(project.image)) {
            const image = createElement("img", "project-image");
            image.src = project.image;
            image.alt = `${project.title} preview`;
            image.loading = "lazy";
            image.referrerPolicy = "no-referrer";
            image.addEventListener("error", () => image.remove(), { once: true });
            card.appendChild(image);
        }

        const content = createElement("div", "project-content");
        const header = createElement("div", "project-header");
        header.appendChild(createElement("h3", "project-title", project.title));

        const favoriteButton = createElement(
            "button",
            `favorite-btn${Number(project.favorite) === 1 ? " active" : ""}`,
            Number(project.favorite) === 1 ? "★" : "☆"
        );
        favoriteButton.type = "button";
        favoriteButton.dataset.action = "favorite";
        favoriteButton.setAttribute("aria-label", "Toggle favorite");
        favoriteButton.setAttribute("aria-pressed", String(Number(project.favorite) === 1));
        header.appendChild(favoriteButton);
        content.appendChild(header);

        if (project.description) {
            content.appendChild(createElement("p", "project-description", project.description));
        }

        const tags = createElement("div", "project-tags");
        getTags(project).forEach((tag) => tags.appendChild(createElement("span", "", tag)));
        if (tags.childElementCount) content.appendChild(tags);

        content.appendChild(
            createElement(
                "span",
                `project-category ${project.category || "other"}`,
                categoryLabels[project.category] || categoryLabels.other
            )
        );

        const progressGroup = createElement("div", "project-progress-group");
        const progressBar = createElement("div", "progress-bar");
        const progressFill = createElement("div", "progress-fill");
        const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
        progressFill.style.width = `${progress}%`;
        progressBar.appendChild(progressFill);
        progressGroup.append(progressBar, createElement("span", "project-progress-label", `${progress}%`));
        content.appendChild(progressGroup);

        const footer = createElement("div", "project-footer");
        footer.appendChild(createElement("span", "project-status", project.status || "In Progress"));
        const actions = createElement("div", "project-actions");
        const editButton = createElement("button", "btn btn-secondary btn-sm", "Edit");
        editButton.type = "button";
        editButton.dataset.action = "edit";
        const deleteButton = createElement("button", "btn btn-danger btn-sm", "Delete");
        deleteButton.type = "button";
        deleteButton.dataset.action = "delete";
        actions.append(editButton, deleteButton);
        footer.appendChild(actions);
        content.appendChild(footer);
        card.appendChild(content);
        return card;
    }

    function renderProjects() {
        if (!elements.container) return;
        elements.container.replaceChildren();

        const query = elements.searchInput?.value.trim().toLocaleLowerCase() || "";
        const visibleProjects = state.projects.filter((project) => {
            const matchesCategory = state.category === "all" || project.category === state.category;
            const matchesFavorite = !state.favoritesOnly || Number(project.favorite) === 1;
            const searchableText = `${project.title} ${project.description || ""} ${project.tags || ""}`.toLocaleLowerCase();
            return matchesCategory && matchesFavorite && searchableText.includes(query);
        });

        if (visibleProjects.length === 0) {
            const emptyState = createElement("div", "projects-empty");
            emptyState.appendChild(createElement("i", "fa-solid fa-code"));
            emptyState.appendChild(
                createElement(
                    "p",
                    "",
                    state.projects.length === 0
                        ? "No projects yet. Use Add Project to create your first one."
                        : "No projects match the selected filters."
                )
            );
            elements.container.appendChild(emptyState);
        } else {
            visibleProjects.forEach((project) => elements.container.appendChild(createProjectCard(project)));
        }

        window.updateStats?.();
        window.refreshAchievements?.();
    }

    async function loadProjects() {
        try {
            state.projects = await request(API_URL);
            renderProjects();
            return state.projects;
        } catch (error) {
            console.error("Unable to load projects:", error);
            state.projects = [];
            renderProjects();
            notify(`Could not load projects: ${error.message}`, "error");
            return [];
        }
    }

    function openModal(project = null) {
        if (!elements.modal) return;
        state.editingId = project ? project.id : null;
        elements.modalTitle.textContent = project ? "Edit Project" : "Add New Project";
        elements.title.value = project?.title || "";
        elements.description.value = project?.description || "";
        elements.tags.value = Array.isArray(project?.tags) ? project.tags.join(", ") : (project?.tags || "");
        elements.category.value = project?.category || "other";
        elements.progress.value = project?.progress ?? 0;
        elements.modal.classList.add("active");
        elements.modal.setAttribute("aria-hidden", "false");
        elements.title.focus();
    }

    function closeModal() {
        if (!elements.modal) return;
        elements.modal.classList.remove("active");
        elements.modal.setAttribute("aria-hidden", "true");
        state.editingId = null;
    }

    async function saveProject() {
        const title = elements.title.value.trim();
        const progress = Number(elements.progress.value);
        if (!title) {
            notify("Project title is required.", "error");
            elements.title.focus();
            return;
        }
        if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
            notify("Progress must be a whole number between 0 and 100.", "error");
            elements.progress.focus();
            return;
        }

        const projectData = {
            title,
            description: elements.description.value.trim(),
            tags: elements.tags.value.trim(),
            category: elements.category.value,
            progress,
            status: progress === 100 ? "Completed" : "In Progress",
            language: "Python",
        };

        const isEditing = state.editingId !== null;
        const url = isEditing ? `${API_URL}/${state.editingId}` : API_URL;
        const method = isEditing ? "PUT" : "POST";

        elements.saveButton.disabled = true;
        try {
            await request(url, { method, body: JSON.stringify(projectData) });
            closeModal();
            await loadProjects();
            notify(isEditing ? "Project updated." : "Project created.");
        } catch (error) {
            notify(`Could not save project: ${error.message}`, "error");
        } finally {
            elements.saveButton.disabled = false;
        }
    }

    async function toggleFavorite(projectId) {
        const project = state.projects.find((item) => item.id === projectId);
        if (!project) return;
        try {
            await request(`${API_URL}/${projectId}`, {
                method: "PUT",
                body: JSON.stringify({ favorite: Number(project.favorite) === 1 ? 0 : 1 }),
            });
            await loadProjects();
        } catch (error) {
            notify(`Could not update favorite: ${error.message}`, "error");
        }
    }

    async function deleteProject(projectId) {
        const project = state.projects.find((item) => item.id === projectId);
        if (!project || !window.confirm(`Delete “${project.title}”?`)) return;
        try {
            await request(`${API_URL}/${projectId}`, { method: "DELETE" });
            await loadProjects();
            notify("Project deleted.", "success");
        } catch (error) {
            notify(`Could not delete project: ${error.message}`, "error");
        }
    }

    function handleProjectAction(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const card = button.closest(".project-card");
        const projectId = Number(card?.dataset.id);
        if (!projectId) return;

        const action = button.dataset.action;
        if (action === "favorite") toggleFavorite(projectId);
        if (action === "delete") deleteProject(projectId);
        if (action === "edit") {
            const project = state.projects.find((item) => item.id === projectId);
            if (project) openModal(project);
        }
    }

    function initialize() {
        elements.addButton?.addEventListener("click", () => openModal());
        elements.closeModal?.addEventListener("click", closeModal);
        elements.saveButton?.addEventListener("click", saveProject);
        elements.modal?.addEventListener("click", (event) => {
            if (event.target === elements.modal) closeModal();
        });
        elements.container?.addEventListener("click", handleProjectAction);
        elements.searchInput?.addEventListener("input", renderProjects);

        document.querySelectorAll(".category-btn").forEach((button) => {
            button.addEventListener("click", () => {
                document.querySelectorAll(".category-btn").forEach((item) => item.classList.remove("active"));
                button.classList.add("active");
                state.category = button.dataset.category || "all";
                renderProjects();
            });
        });

        elements.favoritesButton?.addEventListener("click", () => {
            state.favoritesOnly = !state.favoritesOnly;
            elements.favoritesButton.classList.toggle("active", state.favoritesOnly);
            elements.favoritesButton.textContent = state.favoritesOnly ? "Show All" : "⭐ Favorites";
            renderProjects();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && elements.modal?.classList.contains("active")) closeModal();
        });

        loadProjects();
    }

    window.projectManager = {
        getProjects: () => [...state.projects],
        loadProjects,
        renderProjects,
    };

    document.addEventListener("DOMContentLoaded", initialize, { once: true });
})();
