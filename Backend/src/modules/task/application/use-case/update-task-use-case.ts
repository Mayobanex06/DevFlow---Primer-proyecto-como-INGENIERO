import { NotFoundError } from "../../../../shared/errors/not-found-error.js";
import { ValidationError } from "../../../../shared/errors/validation-error.js";
import { ActivityEntityType, ActivityType } from "../../../activities/domain/activities.entity.js";
import { ActivityRecorder } from "../../../activities/domain/activity-recorder.js";
import { ProjectAccessPolicy } from "../../../projects/domain/project.policy.js";
import { ProjectRepository } from "../../../projects/domain/project.repository.js";
import { Task } from "../../domain/task.entity.js";
import { TaskRepository } from "../../domain/task.repository.js";

interface UpdateTaskUseInput {
    id: number;
    name?: string;
    description?: string | null;
    userId: number;
}

export class UpdateTaskUseCase {
    constructor(
        private taskRepository: TaskRepository,
        private projectRepository: ProjectRepository,
        private projectAccessPolicy: ProjectAccessPolicy,
        private activityRecorder: ActivityRecorder
    ) { }

    async execute(input: UpdateTaskUseInput): Promise<Task> {

        const task = await this.taskRepository.findById(
            input.id
        )

        if (!task) {
            throw new NotFoundError(
                "TASK_NOT_FOUND",
                "Task not found"
            )
        }

        const project = await this.projectRepository.findById(task.projectId)

        if (!project){
            throw new NotFoundError(
                "PROJECT_NOT_FOUND",
                "Project not found"
            )
        }

        await this.projectAccessPolicy.ensureCanAccess(project, input.userId)

        if (input.name === undefined && input.description === undefined) {
            throw new ValidationError(
                "TASK_UPDATE_EMPTY",
                "No fields provided to update task"
            )
        }

        task.updateDetails({
            name: input.name,
            description: input.description
        })

        const updatedTask = await this.taskRepository.update(task)

        await this.activityRecorder.record({
            type: ActivityType.TASK_UPDATED,
            entityType: ActivityEntityType.TASK,
            entityId: updatedTask.id,
            projectId: updatedTask.projectId,
            userId: input.userId
        })

        return updatedTask
    }

}