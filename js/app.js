import * as project from "./projects/project-core.js";
import * as task from "./tasks/task-core.js";
import * as search from "./utils/taskSearch.js";

async function init() {
    // Inicializa listeners e estado das tarefas
    task.setup();

    // Conecta a barra de pesquisa aos dados dinâmicos atuais das tarefas
    search.setup(() => task.getCurrentTasks(), task.renderFiltered);

    // Carrega os projetos via GET /projects e dispara o carregamento das tarefas do projeto ativo
    await project.setup(async (selectedProject) => {
        await task.loadByProject(selectedProject ? selectedProject.id : null);
    });
}

init();