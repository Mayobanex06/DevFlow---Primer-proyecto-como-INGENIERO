import { RecordActivityUseCase } from "../../activities/application/record-activity.use-case.js";
import { PostgresActivityRepository } from "../../activities/infrastructure/postgres-activity.repository.js";
import { PostgresRoleRepository } from "../../authorization/infrastructure/postgres-role.repository.js";
import { DefaultProjectAccessPolicy } from "../../projects/application/policies/default-project-access.policy.js";
import { PostgresProjectRepository } from "../../projects/infrastructure/postgres-project.repository.js";
import { PostgresTaskRepository } from "../../task/infrastructure/postgres-task.repository.js";
import { PostgresUserRepository } from "../../users/infrastructure/postgres-user.repository.js";
import { CreateDocumentUseCase } from "../application/create-document.use-case.js";
import { DeleteDocumentUseCase } from "../application/delete-document.use-case.js";
import { DownloadDocumentUseCase } from "../application/download-document.use-case.js";
import { GetDocumentUseCase } from "../application/get-document.use-case.js";
import { GetByProjectIdDocumentUseCase } from "../application/getByProjectId-document.use-case.js";
import { GetByTaskIdDocumentUseCase } from "../application/getByTaskId-document.use-case.js";
import { LocalFileStorage } from "../infrastructure/local-file-storage.js";
import { PostgresDocumentRepository } from "../infrastructure/postgres-document.repository.js";
import { DocumentController } from "./document.controller.js";

const documentRepository = new PostgresDocumentRepository()
const projectRepository = new PostgresProjectRepository()
const taskRepository = new PostgresTaskRepository()
const activityRepository = new PostgresActivityRepository()
const userRepository = new PostgresUserRepository()
const roleRepository = new PostgresRoleRepository()
const fileStorage = new LocalFileStorage("./storage")

const activityRecorder = new RecordActivityUseCase(activityRepository)
const projectAccessPolicy = new DefaultProjectAccessPolicy(
    userRepository,
    roleRepository,
    projectRepository
)

const getDocumentUseCase = new GetDocumentUseCase(documentRepository)
const getByProjectIdDocumentUseCase = new GetByProjectIdDocumentUseCase(
    documentRepository,
    projectRepository
)
const getByTaskIdDocumentUseCase = new GetByTaskIdDocumentUseCase(
    documentRepository,
    taskRepository
)
const createDocumentUseCase = new CreateDocumentUseCase(
    documentRepository,
    projectRepository,
    projectAccessPolicy,
    taskRepository,
    activityRecorder,
    fileStorage
)
const deleteDocumentUseCase = new DeleteDocumentUseCase(
    documentRepository,
    projectRepository,
    projectAccessPolicy,
    activityRecorder,
    fileStorage
)

const downloadDocumentUseCase = new DownloadDocumentUseCase(
    documentRepository,
    projectAccessPolicy,
    projectRepository,
    fileStorage
)

export const documentController = new DocumentController(
    getDocumentUseCase,
    getByProjectIdDocumentUseCase,
    getByTaskIdDocumentUseCase,
    createDocumentUseCase,
    deleteDocumentUseCase,
    downloadDocumentUseCase
)