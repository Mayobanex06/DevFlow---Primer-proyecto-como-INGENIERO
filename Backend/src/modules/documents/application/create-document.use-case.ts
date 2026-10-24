import { ProjectRepository } from "../../projects/domain/project.repository.js";
import { DocumentRepository } from "../domain/document.repository.js";
import { TaskRepository } from "../../task/domain/task.repository.js";
import { Document } from "../domain/document.entity.js";
import { NotFoundError } from "../../../shared/errors/not-found-error.js";
import { ConflictError } from "../../../shared/errors/conflict-error.js";
import { ActivityRecorder } from "../../activities/domain/activity-recorder.js";
import { ActivityEntityType, ActivityType } from "../../activities/domain/activities.entity.js";
import { FileStorage } from "../domain/file_storage.js";
import { randomUUID } from "node:crypto";
import { DefaultProjectAccessPolicy } from "../../projects/application/policies/default-project-access.policy.js";
import { ProjectAccessPolicy } from "../../projects/domain/project.policy.js";

interface CreateDocumentInput {
    name: string,
    original_name: string,
    content: Buffer,
    mime_type: string,
    size: number,
    projectId: number,
    taskId: number | null
    userId: number
}

export class CreateDocumentUseCase {
    constructor(
        private documentRepository: DocumentRepository,
        private projectRepository: ProjectRepository,
        private projectAccessPolicy: ProjectAccessPolicy,
        private taskRepository: TaskRepository,
        private activityRecorder: ActivityRecorder,
        private fileStorage: FileStorage
    ) {}

    async execute(input: CreateDocumentInput): Promise<Document> {

        const project = await this.projectRepository.findById(input.projectId)

        if(!project){
            throw new NotFoundError(
                "PROJECT_NOT_FOUND",
                "Project not found"
            )
        }

        await this.projectAccessPolicy.ensureCanAccess(project, input.userId)

        if (input.taskId !== null) {
            const task = await this.taskRepository.findById(input.taskId);

            if (!task) {
                throw new NotFoundError(
                    "TASK_NOT_FOUND",
                    "Task not found"
                );
            }

            if (task.projectId !== input.projectId) {
                throw new ConflictError(
                    "TASK_NOT_BELONG_PROJECT",
                    "Task does not belong to project"
                );
            }
        }
        
        const UUIDCode = randomUUID()
        const storagePath = `documents/${UUIDCode}`
        let createdDocument: Document

        await this.fileStorage.save(storagePath, input.content)

        try { 

            const document = Document.create({
                name: input.name,
                original_name: input.original_name,
                storage_path: storagePath,
                mime_type: input.mime_type,
                size: input.size,
                projectId: input.projectId,
                taskId: input.taskId
            })

            createdDocument = await this.documentRepository.create(document)

        } catch(error){

            try {
                await this.fileStorage.delete(storagePath)
            } catch(cleanupError){
                console.error(cleanupError)
            }

            throw error
        }

        await this.activityRecorder.record({
            type: ActivityType.DOCUMENT_ATTACHED,
            entityType: ActivityEntityType.DOCUMENT,
            entityId: createdDocument.id,
            projectId: createdDocument.projectId,
            userId: input.userId
        })

        return createdDocument
    }
} 