import * as view from "./project-view.js"
import * as tasks from "../tasks/task-core.js"

export function setup(projects){
    
    view.creationSetup()

    view.renderProjectsList(projects)

    view.renderProject(projects[0])
}

export function updateList(){
    const projects = network.getProjects()

    view.renderProjectsList(projects)
}

export function changeProject(project){


    const taskList = network.getTasksByProjectId(project.id)

    tasks.update(taskList)
}