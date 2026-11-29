const BASE_URL = "https://6adfdcc38e42963c8d5e717d.mockapi.io/tasky";

async function request(endpoint, options = {}) {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);

    if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status} - ${response.statusText}`);
    }

    if (response.status === 204) {
        return null;
    }

    return await response.json();
}

// ==================== PROJETOS ====================

// GET /projects - Buscar coleção de projetos
export async function getProjects() {
    const projects = await request("/projects");
    // Normaliza caso o MockAPI utilize "title" (conforme exemplo em Definições.md) ou "name"
    return projects.map(project => ({
        ...project,
        name: project.name || project.title || "Sem título"
    }));
}

// GET /projects/:id - Buscar projeto específico
export async function getProjectById(id) {
    const project = await request(`/projects/${id}`);
    return {
        ...project,
        name: project.name || project.title || "Sem título"
    };
}

// POST /projects - Criar novo projeto
export async function createProject(projectData) {
    const payload = {
        name: projectData.name,
        title: projectData.name
    };

    const created = await request("/projects", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    return {
        ...created,
        name: created.name || created.title
    };
}

// PUT /projects/:id - Atualizar completamente um projeto
export async function updateProject(id, projectData) {
    const payload = {
        name: projectData.name,
        title: projectData.name
    };

    const updated = await request(`/projects/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    return {
        ...updated,
        name: updated.name || updated.title
    };
}

// DELETE /projects/:id - Remover projeto
export async function deleteProject(id) {
    return await request(`/projects/${id}`, {
        method: "DELETE"
    });
}

// ==================== TAREFAS ====================

// GET /tasks - Buscar todas as tarefas (e filtrar por projeto no cliente para evitar 404 do MockAPI em listas vazias)
export async function getTasks(projectId = null) {
    const tasks = await request("/tasks");
    if (projectId !== null && projectId !== undefined) {
        return tasks.filter(task => String(task.projectId) === String(projectId));
    }
    return tasks;
}

// GET /tasks/:id - Buscar tarefa específica
export async function getTaskById(id) {
    return await request(`/tasks/${id}`);
}

// POST /tasks - Criar nova tarefa
export async function createTask(taskData) {
    return await request("/tasks", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(taskData)
    });
}

// PUT /tasks/:id - Substituir/atualizar completamente uma tarefa
export async function updateTask(id, taskData) {
    return await request(`/tasks/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(taskData)
    });
}

// PATCH /tasks/:id - Atualização parcial de status (adaptado para CORS do MockAPI via PUT)
export async function patchTask(id, partialData) {
    const currentTask = await getTaskById(id);
    return await updateTask(id, { ...currentTask, ...partialData });
}

// DELETE /projects/:projectId/tasks/:id (ou /tasks/:id) - Remover tarefa
export async function deleteTask(id, projectId = null) {
    if (projectId) {
        return await request(`/projects/${projectId}/tasks/${id}`, {
            method: "DELETE"
        });
    }

    return await request(`/tasks/${id}`, {
        method: "DELETE"
    });
}   