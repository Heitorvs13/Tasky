import * as view from "./project-view.js";
import * as network from "../network/api.js";
import { showLoading, showSuccess, showError, hideFeedback } from "../utils/feedback.js";

let projectsList = [];
let currentProject = null;
let onProjectChangeCallback = null;

export function getCurrentProject() {
    return currentProject;
}

export async function setup(onProjectChange) {
    onProjectChangeCallback = onProjectChange;

    const creationModal = document.querySelector("#project-creation");
    const editionModal = document.querySelector("#project-edition");

    view.addCloseEvent(creationModal);
    view.addCloseEvent(editionModal);

    view.addCreationListener(handleCreateProject);
    view.addEditListener(() => currentProject, handleEditProject, handleDeleteProject);

    await update();
}

export async function update(preferredProjectId = null) {
    try {
        showLoading("Carregando projetos...");
        projectsList = await network.getProjects();

        if (projectsList.length > 0) {
            const targetId = preferredProjectId || (currentProject && currentProject.id);
            currentProject = projectsList.find(p => String(p.id) === String(targetId)) || projectsList[0];
        } else {
            currentProject = null;
        }

        view.renderProjectsList(projectsList, currentProject ? currentProject.id : null, selectProject);
        view.renderProject(currentProject);
        hideFeedback();

        if (onProjectChangeCallback) {
            await onProjectChangeCallback(currentProject);
        }
    } catch (error) {
        console.error(error);
        showError("Falha ao carregar projetos da API.");
    }
}

async function selectProject(project) {
    currentProject = project;
    view.renderProjectsList(projectsList, currentProject.id, selectProject);
    view.renderProject(currentProject);

    if (onProjectChangeCallback) {
        await onProjectChangeCallback(currentProject);
    }
}

async function handleCreateProject(name) {
    try {
        showLoading("Criando projeto...");
        const created = await network.createProject({ name });
        await update(created.id);
        showSuccess("Projeto criado com sucesso!");
        return true;
    } catch (error) {
        console.error(error);
        showError("Erro ao criar projeto.");
        return false;
    }
}

async function handleEditProject(id, name) {
    try {
        showLoading("Atualizando projeto...");
        await network.updateProject(id, { name });
        await update(id);
        showSuccess("Projeto atualizado!");
        return true;
    } catch (error) {
        console.error(error);
        showError("Erro ao atualizar projeto.");
        return false;
    }
}

async function handleDeleteProject(id) {
    try {
        showLoading("Excluindo projeto...");
        await network.deleteProject(id);
        currentProject = null;
        await update();
        showSuccess("Projeto excluído!");
        return true;
    } catch (error) {
        console.error(error);
        showError("Erro ao excluir projeto.");
        return false;
    }
}