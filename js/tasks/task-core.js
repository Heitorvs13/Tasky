import * as view from "./task-view.js";
import * as network from "../network/api.js";
import { getCurrentProject } from "../projects/project-core.js";
import { showLoading, showSuccess, showError, hideFeedback } from "../utils/feedback.js";

let currentTasks = [];

export function getCurrentTasks() {
    return currentTasks;
}

// Usada no app.js para iniciar a página com os listeners
export function setup() {
    view.addCreationListener(save);
    view.addEditionListeners(edit, remove);
}

// Carrega as tarefas do projeto selecionado (GET /tasks)
export async function loadByProject(projectId) {
    const searchInput = document.querySelector("#task-search");
    if (searchInput) searchInput.value = "";

    if (!projectId) {
        currentTasks = [];
        view.renderTasks([], changeStatus);
        return;
    }

    try {
        showLoading("Carregando tarefas...");
        currentTasks = await network.getTasks(projectId);
        view.renderTasks(currentTasks, changeStatus);
        hideFeedback();
    } catch (error) {
        console.error(error);
        showError("Falha ao buscar tarefas do projeto.");
    }
}

// Usada ao salvar nova tarefa (POST /tasks)
export async function save(taskData) {
    const activeProject = getCurrentProject();
    if (!activeProject) {
        showError("Crie ou selecione um projeto antes de adicionar uma tarefa.");
        return false;
    }

    const newTask = {
        ...taskData,
        status: "Pending",
        projectId: String(activeProject.id)
    };

    try {
        showLoading("Salvando tarefa...");
        await network.createTask(newTask);
        await loadByProject(activeProject.id);
        showSuccess("Tarefa criada com sucesso!");
        return true;
    } catch (error) {
        console.error(error);
        showError("Erro ao salvar nova tarefa.");
        return false;
    }
}

// Usada ao editar completamente uma tarefa existente (PUT /tasks/:id)
export async function edit(task) {
    try {
        showLoading("Atualizando tarefa...");
        await network.updateTask(task.id, task);
        await loadByProject(task.projectId);
        showSuccess("Tarefa atualizada com sucesso!");
        return true;
    } catch (error) {
        console.error(error);
        showError("Erro ao atualizar tarefa.");
        return false;
    }
}

// Usada ao mover a tarefa entre colunas (PATCH /tasks/:id - atualização parcial)
export async function changeStatus(task, newStatus) {
    try {
        showLoading("Movendo tarefa...");
        await network.patchTask(task.id, { status: newStatus });
        await loadByProject(task.projectId);
        showSuccess(`Status alterado para ${translateStatus(newStatus)}.`);
    } catch (error) {
        console.error(error);
        showError("Erro ao alterar status da tarefa.");
    }
}

// Usada ao excluir uma tarefa (DELETE /tasks/:id)
export async function remove(task) {
    try {
        showLoading("Excluindo tarefa...");
        await network.deleteTask(task.id, task.projectId);
        await loadByProject(task.projectId);
        showSuccess("Tarefa excluída com sucesso!");
        return true;
    } catch (error) {
        console.error(error);
        showError("Erro ao excluir tarefa.");
        return false;
    }
}

export function renderFiltered(filteredTasks) {
    view.renderTasks(filteredTasks, changeStatus);
}

function translateStatus(status) {
    const map = {
        Pending: "Pendentes",
        Doing: "Fazendo",
        Done: "Finalizadas"
    };
    return map[status] || status;
}