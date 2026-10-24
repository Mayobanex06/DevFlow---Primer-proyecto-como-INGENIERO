import { NotFoundError } from "../../../shared/errors/not-found-error.js";
import { DefaultProjectAccessPolicy } from "../../projects/application/policies/default-project-access.policy.js";
import { ProjectRepository } from "../../projects/domain/project.repository.js";
import { DocumentRepository } from "../domain/document.repository.js";
import { FileStorage } from "../domain/file_storage.js";

interface DownloadDocumentInput {
    id: number,
    userId: number
}

interface DownloadDocumentOutput {
    content: Buffer,
    originalName: string,
    mimeType: string
}

export class DownloadDocumentUseCase {
    constructor(
        private documentRepository: DocumentRepository,
        private projectAcessPolicy: DefaultProjectAccessPolicy,
        private projectRepository: ProjectRepository,
        private fileStorage: FileStorage
    ) {}

    async execute(input: DownloadDocumentInput): Promise<DownloadDocumentOutput> {

        const document = await this.documentRepository.findById(input.id)
        
        if (!document){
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

        await this.projectAcessPolicy.ensureCanAccess(project, input.userId)

        const content = await this.fileStorage.read(document.storage_path)

        return {
            content: content,
            originalName: document.original_name,
            mimeType: document.mime_type
        }
    }
}