let selectedTaskForEdit = null;
let onStatusChangeHandler = null;

export function renderTasks(tasks, onStatusChange = onStatusChangeHandler) {
    if (onStatusChange) {
        onStatusChangeHandler = onStatusChange;
    }

    const pendingList = document.querySelector(".pending-list");
    const doingList = document.querySelector(".doing-list");
    const doneList = document.querySelector(".done-list");

    pendingList.innerHTML = "";
    doingList.innerHTML = "";
    doneList.innerHTML = "";

    tasks.forEach((task) => {
        switch (task.status) {
            case "Pending":
                pendingList.appendChild(renderTask(task));
                break;
            case "Doing":
                doingList.appendChild(renderTask(task));
                break;
            case "Done":
                doneList.appendChild(renderTask(task));
                break;
            default:
                pendingList.appendChild(renderTask(task));
                break;
        }
    });
}

export function addCreationListener(onCreateSubmit) {
    const creationBtn = document.getElementById("create-task");
    const creationModal = document.querySelector("#task-creation");
    const creationForm = document.querySelector("#task-creation-form");

    addCloseEvent(creationModal);

    creationBtn.addEventListener("click", (event) => {
        event.preventDefault();
        creationForm.reset();
        creationModal.showModal();
    });

    creationForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = extractTaskFormData(creationForm);
        if (!formData) return;

        const success = await onCreateSubmit(formData);
        if (success) {
            creationForm.reset();
            creationModal.close();
        }
    });
}

export function addEditionListeners(onEditSubmit, onDeleteClick) {
    const editionModal = document.querySelector("#task-edition");
    const editionForm = document.querySelector("#task-edition-form");
    const deleteBtn = editionForm.querySelector(".delete");

    addCloseEvent(editionModal);

    editionForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!selectedTaskForEdit) return;

        const formData = extractTaskFormData(editionForm);
        if (!formData) return;

        const updatedTask = {
            ...selectedTaskForEdit,
            ...formData
        };

        const success = await onEditSubmit(updatedTask);
        if (success) {
            editionModal.close();
        }
    });

    deleteBtn.addEventListener("click", async (event) => {
        event.preventDefault();
        if (!selectedTaskForEdit) return;

        const confirmed = window.confirm(`Deseja excluir a tarefa "${selectedTaskForEdit.title}"?`);
        if (!confirmed) return;

        const success = await onDeleteClick(selectedTaskForEdit);
        if (success) {
            editionModal.close();
        }
    });
}

function extractTaskFormData(form) {
    const titleInput = form.querySelector('[name="task-title"]');
    const descriptionInput = form.querySelector('[name="task-description"]');
    const responsibleInput = form.querySelector('[name="task-responsible"]');
    const scheduleInput = form.querySelector('[name="task-schedule"]');
    const priorityInput = form.querySelector('input[name="priority"]:checked');

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const responsible = responsibleInput.value.trim();
    const rawDate = scheduleInput.value; // YYYY-MM-DD

    if (!title) {
        titleInput.setCustomValidity("Informe um título válido para a tarefa.");
        titleInput.reportValidity();
        return null;
    }
    titleInput.setCustomValidity("");

    if (!responsible) {
        responsibleInput.setCustomValidity("Informe o responsável pela tarefa.");
        responsibleInput.reportValidity();
        return null;
    }
    responsibleInput.setCustomValidity("");

    if (!rawDate) {
        scheduleInput.setCustomValidity("Selecione uma data de expiração.");
        scheduleInput.reportValidity();
        return null;
    }
    scheduleInput.setCustomValidity("");

    const formattedSchedule = rawDate.split("-").reverse().join("/");

    return {
        title,
        description,
        responsible,
        schedule: formattedSchedule,
        priority: priorityInput ? priorityInput.value : "Low"
    };
}

function renderTask(task) {
    const taskEl = document.createElement("article");
    taskEl.className = "task";

    let priorityTitle = "Prioridade Baixa";
    switch (task.priority) {
        case "Low":
            priorityTitle = "Prioridade Baixa";
            break;
        case "Medium":
            priorityTitle = "Prioridade Média";
            break;
        case "High":
            priorityTitle = "Prioridade Alta";
            break;
    }

    const displayDate = formatDisplayDate(task.schedule);

    taskEl.innerHTML = `<h3 class="task-title">${task.title}</h3>
                        <hr>
                        <p class="task-description">${task.description || "Sem descrição"}</p>
                        <p class="task-responsible">Responsável: ${task.responsible}</p>
                        <p class="task-schedule">Expira em: <time datetime="${displayDate}">${displayDate}</time></p>
                        <div class="task-footer">
                            <div class="task-priority">
                                <svg class="priority-icon" priority="${task.priority}" height="50" width="50">
                                    <circle cx="25" cy="25" r="25" />
                                </svg>
                                <p class="priority-title">${priorityTitle}</p>
                            </div>
                            <div class="task-status-actions"></div>
                        </div>`;

    const actionsContainer = taskEl.querySelector(".task-status-actions");
    appendStatusButtons(actionsContainer, task);

    taskEl.addEventListener("click", (event) => {
        if (event.target.closest(".status-btn")) return;
        event.preventDefault();
        renderEditionModal(task);
    });

    return taskEl;
}

function appendStatusButtons(container, task) {
    const flow = ["Pending", "Doing", "Done"];
    const labels = {
        Pending: "Pendentes",
        Doing: "Fazendo",
        Done: "Finalizadas"
    };
    const currentIndex = flow.indexOf(task.status);

    if (currentIndex > 0) {
        const prevStatus = flow[currentIndex - 1];
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "status-btn";
        prevBtn.title = `Mover para ${labels[prevStatus]}`;
        prevBtn.setAttribute("aria-label", `Mover para ${labels[prevStatus]}`);
        prevBtn.textContent = "←";
        prevBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (onStatusChangeHandler) onStatusChangeHandler(task, prevStatus);
        });
        container.appendChild(prevBtn);
    }

    if (currentIndex !== -1 && currentIndex < flow.length - 1) {
        const nextStatus = flow[currentIndex + 1];
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "status-btn";
        nextBtn.title = `Mover para ${labels[nextStatus]}`;
        nextBtn.setAttribute("aria-label", `Mover para ${labels[nextStatus]}`);
        nextBtn.textContent = "→";
        nextBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (onStatusChangeHandler) onStatusChangeHandler(task, nextStatus);
        });
        container.appendChild(nextBtn);
    }
}

function renderEditionModal(task) {
    selectedTaskForEdit = task;
    const editionModal = document.querySelector("#task-edition")
    const taskActionsEl = editionModal.querySelector(".task-actions")

    taskActionsEl.innerHTML = ""

    switch (task.status) {
        case "Pending":
            taskActionsEl.innerHTML = `<p class="spacer"></p>
                <h2 class="actual-phase">Pendente</h2>
                <button class="move-forward" data-target="Doing">Fazendo →</button>`;
            break
        case "Doing":
            taskActionsEl.innerHTML = `
                <button class="move-backward" data-target="Pending">← Pendente</button>
                <h2 class="actual-phase">Fazendo</h2>
                <button class="move-forward" data-target="Done">Feito →</button>`
            break
        case "Done":
            taskActionsEl.innerHTML = `
                <button class="move-backward" data-target="Doing">← Fazendo</button>
                <h2 class="actual-phase">Feito</h2>
                <p class="spacer"></p>`

    }
    updateEditionModal(editionModal, task)
    addCloseEvent(editionModal)
    editionModal.showModal()
}

function addCloseEvent(modal) {
    const closeBtn = modal.querySelector(".close");
    closeBtn.addEventListener("click", (event) => {
        event.preventDefault();
        modal.close();
    });
}

function updateEditionModal(element, task) {
    const inputDate = formatInputDate(task.schedule);

    element.querySelector("#title").innerText = task.title;
    element.querySelector('[name="task-title"]').value = task.title;
    element.querySelector('[name="task-description"]').value = task.description || "";
    element.querySelector('[name="task-responsible"]').value = task.responsible;
    element.querySelector('[name="task-schedule"]').value = inputDate;

    const radio = element.querySelector(`input[name="priority"][value="${task.priority}"]`);
    if (radio) radio.checked = true;
}

function formatDisplayDate(schedule) {
    if (!schedule) return "Sem data";
    if (typeof schedule === "number") {
        const date = new Date(schedule * 1000);
        return date.toLocaleDateString("pt-BR", { timeZone: "UTC" });
    }
    if (typeof schedule === "string" && schedule.includes("-")) {
        return schedule.split("-").reverse().join("/");
    }
    return schedule;
}

function formatInputDate(schedule) {
    if (!schedule) return "";
    if (typeof schedule === "number") {
        const date = new Date(schedule * 1000);
        return date.toISOString().split("T")[0];
    }
    if (typeof schedule === "string" && schedule.includes("/")) {
        return schedule.split("/").reverse().join("-");
    }
    return schedule;
}