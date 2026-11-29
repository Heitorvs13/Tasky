let timer;

export function setup(getTasksFn, updateFunction) {
    const searchField = document.querySelector("#task-search");

    searchField.addEventListener("input", (event) => {
        const term = event.target.value;

        clearTimeout(timer);

        timer = setTimeout(() => {
            const currentTasks = typeof getTasksFn === "function" ? getTasksFn() : getTasksFn;
            updateFunction(filter(currentTasks, term));
        }, 400);
    });
}

function filter(tasks, term) {
    const normalized = term.trim().toLowerCase();
    if (!normalized) return tasks;

    return tasks.filter(task =>
        (task.title && task.title.toLowerCase().includes(normalized)) ||
        (task.responsible && task.responsible.toLowerCase().includes(normalized)) ||
        (task.description && task.description.toLowerCase().includes(normalized))
    );
}