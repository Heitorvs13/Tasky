export function renderProjectsList(projects, activeProjectId, onSelectProject) {
    const projectsList = document.querySelector(".projects-list");
    projectsList.innerHTML = "";

    if (!projects || projects.length === 0) {
        projectsList.innerHTML = `<li class="empty-projects">Nenhum projeto cadastrado</li>`;
        return;
    }

    projects.forEach(project => {
        const item = renderProjectOnList(project, String(project.id) === String(activeProjectId));
        item.addEventListener("click", () => {
            if (onSelectProject) onSelectProject(project);
        });
        projectsList.appendChild(item);
    });
}

export function renderProject(project) {
    const titleEl = document.querySelector("#menu-project-title");
    const editIcon = document.querySelector(".edit-project");

    if (project) {
        titleEl.textContent = project.name;
        if (editIcon) editIcon.removeAttribute("hidden");
    } else {
        titleEl.textContent = "Selecione ou crie um projeto";
        if (editIcon) editIcon.setAttribute("hidden", "");
    }
}

export function addCreationListener(onCreateSubmit) {
    const creationBtn = document.querySelector(".new-project");
    const creationModal = document.querySelector(".project-creation-modal");
    const creationForm = document.querySelector("#project-creation-form");

    creationBtn.addEventListener("click", (event) => {
        event.preventDefault();
        creationForm.reset();
        creationModal.showModal();
    });

    creationForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const input = creationForm.querySelector('[name="project-title"]');
        const name = input.value.trim();

        if (!name) {
            input.setCustomValidity("Informe um nome válido para o projeto.");
            input.reportValidity();
            return;
        }
        input.setCustomValidity("");

        const success = await onCreateSubmit(name);
        if (success) {
            creationForm.reset();
            creationModal.close();
        }
    });
}

export function addEditListener(getProject, onEditSubmit, onDeleteClick) {
    const editBtn = document.querySelector(".header-menu");
    const editModal = document.querySelector(".project-edition-modal");
    const editForm = document.querySelector("#project-edition-form");
    const deleteBtn = editForm.querySelector(".delete");

    editBtn.addEventListener("click", () => {
        const project = getProject();
        if (!project) return;

        updateEditionModal(editModal, project);
        editModal.showModal();
    });

    editForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const project = getProject();
        if (!project) return;

        const input = editForm.querySelector('[name="project-title"]');
        const name = input.value.trim();

        if (!name) {
            input.setCustomValidity("O nome do projeto não pode ficar vazio.");
            input.reportValidity();
            return;
        }
        input.setCustomValidity("");

        const success = await onEditSubmit(project.id, name);
        if (success) {
            editModal.close();
        }
    });

    deleteBtn.addEventListener("click", async (event) => {
        event.preventDefault();
        const project = getProject();
        if (!project) return;

        const confirmed = window.confirm(`Deseja realmente excluir o projeto "${project.name}"?`);
        if (!confirmed) return;

        const success = await onDeleteClick(project.id);
        if (success) {
            editModal.close();
        }
    });
}

export function addCloseEvent(modal) {
    const closeBtn = modal.querySelector(".close");
    closeBtn.addEventListener("click", (event) => {
        event.preventDefault();
        modal.close();
    });
}

function renderProjectOnList(project, isActive = false) {
    const projectEl = document.createElement("li");
    projectEl.className = isActive ? "project active" : "project";
    projectEl.tabIndex = 0;

    projectEl.innerHTML = `<img src="assets/svg/project.svg" alt="Ícone de pasta do projeto" class="project-svg">
                    <h2 class="project-name">${project.name}</h2>`;

    projectEl.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            projectEl.click();
        }
    });

    return projectEl;
}

function updateEditionModal(element, project) {
    element.querySelector("#title").textContent = project.name;
    element.querySelector('[name="project-title"]').value = project.name;
}