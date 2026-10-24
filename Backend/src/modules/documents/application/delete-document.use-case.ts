import { NotFoundError } from "../../../shared/errors/not-found-error.js";
import { ActivityEntityType, ActivityType } from "../../activities/domain/activities.entity.js";
import { ActivityRecorder } from "../../activities/domain/activity-recorder.js";
import { ProjectAccessPolicy } from "../../projects/domain/project.policy.js";
import { ProjectRepository } from "../../projects/domain/project.repository.js";
import { DocumentRepository } from "../domain/document.repository.js";
import { FileStorage } from "../domain/file_storage.js";

interface DeleteDocumentInput {
    id: number,
    userId: number
}

export class DeleteDocumentUseCase {
    constructor(
        private documentRepository: DocumentRepository,
        private projectRepository: ProjectRepository,
        private projectAccessPolicy: ProjectAccessPolicy,
        private activityRecorder: ActivityRecorder,
        private fileStorage: FileStorage
    ) {}

    async execute(input: DeleteDocumentInput): Promise<void> {

        const document = await this.documentRepository.findById(input.id)

        if(!document){
            throw new NotFoundError(
                "DOCUMENT_NOT_FOUND",
                "Document not found"
            )
        }

        const project = await this.projectRepository.findById(document.projectId)

        if (!project){
            throw new NotFoundError(
                "PROJECT_NOT_FOUND",
                "Project not found"
            )
        }

        await this.projectAccessPolicy.ensureCanAccess(project, input.userId)

        const content = await this.fileStorage.read(document.storage_path)
        await this.fileStorage.delete(document.storage_path)

        try { 
            await this.documentRepository.delete(input.id) 
        } catch(error){
            try { 
                await this.fileStorage.save(document.storage_path, content)
            } catch(saveError){
                console.error(saveError)
            }
            throw error
        }

        await this.activityRecorder.record({
            type: ActivityType.DOCUMENT_DELETED,
            entityType: ActivityEntityType.DOCUMENT,
            entityId: document.id,
            projectId: document.projectId,
            userId: input.userId
        })
    }
}