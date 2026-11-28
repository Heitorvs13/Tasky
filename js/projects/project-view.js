export function renderProjectsList(projects) {

    const projectsList = document.querySelector(".projects-list")

    projectsList.innerHTML = ""

    projects.forEach(project => {

        const projectEl = document.createElement("li")
        projectEl.classList = "project"

        projectEl.innerHTML = `<img src="assets/svg/project.svg" alt="icon" class="project-svg">
                    <h2 class="project-name">${project.name}</h2>`

        projectsList.appendChild(projectEl)
    });

}

export function renderProject(project) {
    const titleEl = document.querySelector("#menu-project-title")

    if (project) {
        titleEl.textContent = project.name
    } else {
        titleEl.textContent = "N/A"
        console.log("Erro ao renderizar projeto: " + project)
    }

    const editBtn = document.querySelector(".header-menu")

    editBtn.addEventListener("click", () => {
        const editModal = document.querySelector(".project-edition-modal")
        const closeBtn = editModal.querySelector(".close")

        editModal.querySelector("#title").textContent = project.name
        editModal.querySelector("#project-title").value = project.name

        closeBtn.addEventListener("click", event => {
            event.preventDefault
            editModal.close()
        })

        editModal.showModal()
    })
}

export function creationSetup() {
    const creationBtn = document.querySelector(".new-project")

    creationBtn.addEventListener("click", event => {
        event.preventDefault

        const creationModal = document.querySelector(".project-creation-modal")
        const closeBtn = creationModal.querySelector(".close")

        closeBtn.addEventListener("click", event => {
            event.preventDefault
            creationModal.close()
        })

        creationModal.showModal()
    })
}

export function addCloseEvent(modal) {
    const closeBtn = modal.querySelector(".close")

    closeBtn.addEventListener("click", event => {
        event.preventDefault
        modal.close()
    })
}