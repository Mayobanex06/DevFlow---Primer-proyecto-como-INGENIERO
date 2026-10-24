import { FastifyReply, FastifyRequest } from "fastify"
import { CreateDocumentUseCase } from "../application/create-document.use-case.js"
import { DeleteDocumentUseCase } from "../application/delete-document.use-case.js"
import { GetDocumentUseCase } from "../application/get-document.use-case.js"
import { GetByProjectIdDocumentUseCase } from "../application/getByProjectId-document.use-case.js"
import { GetByTaskIdDocumentUseCase } from "../application/getByTaskId-document.use-case.js"
import { NotFoundError } from "../../../shared/errors/not-found-error.js"
import { DownloadDocumentUseCase } from "../application/download-document.use-case.js"

export interface IdParams {
    id: number
}

export interface ProjectIdParams {
    projectId: number
}

export interface TaskIdParams {
    taskId: number
}

export class DocumentController {
    constructor(
        private getDocumentUseCase: GetDocumentUseCase,
        private getByProjectIdDocumentUseCase: GetByProjectIdDocumentUseCase,
        private getByTaskIdDocumentUseCase: GetByTaskIdDocumentUseCase,
        private createDocumentUseCase: CreateDocumentUseCase,
        private deleteDocumentUseCase: DeleteDocumentUseCase,
        private downloadDocumentUseCase: DownloadDocumentUseCase
    ) {}

    async get(request: FastifyRequest<{
        Params: IdParams
    }>, reply: FastifyReply) {

        const id = request.params.id

        const document = await this.getDocumentUseCase.execute({
            id: id
        })

        if(!document){
            throw new NotFoundError(
                "DOCUMENT_NOT_FOUND",
                "Document not found"
            )
        }

        return reply.status(200).send({
            data: {
                id: Number(document.id),
                name: document.name,
                original_name: document.original_name,
                storage_path: document.storage_path,
                mime_type: document.mime_type,
                size: document.size,
                projectId: document.projectId,
                taskId: document.taskId
            }, 
            meta: {
                requestId: request.id
            }
        })
    }

    async getByProjectId(request: FastifyRequest<{
        Params: ProjectIdParams
    }>, reply: FastifyReply){

        const projectId = request.params.projectId

        const documents = await this.getByProjectIdDocumentUseCase.execute({
            projectId: projectId
        })

        return reply.status(200).send({
            data: documents.map(document => ({
                id: Number(document.id),
                name: document.name,
                original_name: document.original_name,
                storage_path: document.storage_path,
                mime_type: document.mime_type,
                size: document.size,
                projectId: document.projectId,
                taskId: document.taskId
            })),
            meta: {
                requestId: request.id
            }
        })
    }

    async getByTaskId(request: FastifyRequest<{
        Params: TaskIdParams
    }>, reply: FastifyReply){

        const taskId = request.params.taskId

        const documents = await this.getByTaskIdDocumentUseCase.execute({
            taskId: taskId
        })

        return reply.status(200).send({
            data: documents.map(document => ({
                id: Number(document.id),
                name: document.name,
                original_name: document.original_name,
                storage_path: document.storage_path,
                mime_type: document.mime_type,
                size: document.size,
                projectId: document.projectId,
                taskId: document.taskId
            })),
            meta: {
                requestId: request.id
            }
        })
    }

    async create(request: FastifyRequest, reply: FastifyReply) {

    const file = await request.file();

    if (!file) {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("El archivo es obligatorio");
    }

    const content = await file.toBuffer();

    const nameField = file.fields["name"];

    if (!nameField || Array.isArray(nameField)) {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("El nombre del documento es obligatorio");
    }

    if (nameField.type !== "field") {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("name debe ser un campo de texto");
    }

    if (typeof nameField.value !== "string") {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("El nombre debe ser un string");
    }

    const name = nameField.value.trim();

    if (name === "") {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("El nombre no puede estar vacío");
    }

    const projectField = file.fields["projectId"];

    if (!projectField || Array.isArray(projectField)) {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("El campo projectId es obligatorio");
    }

    if (projectField.type !== "field") {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("projectId debe ser un campo de texto");
    }

    if (typeof projectField.value !== "string") {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("projectId debe ser un string");
    }

    const projectIdText = projectField.value.trim();

    if (!/^[0-9]+$/.test(projectIdText)) {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("projectId debe ser un número entero positivo");
    }

    const projectId = Number(projectIdText);

    if (!Number.isSafeInteger(projectId) || projectId <= 0) {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("projectId debe ser un número entero positivo");
    }

    const taskField = file.fields["taskId"];

    let taskId: number | null = null;

    if (taskField !== undefined) {

        if (Array.isArray(taskField)) {
            // TODO [FASE DE ERRORES]: devolver HTTP 400.
            throw new Error("taskId no puede contener múltiples valores");
        }

        if (taskField.type !== "field") {
            // TODO [FASE DE ERRORES]: devolver HTTP 400.
            throw new Error("taskId debe ser un campo de texto");
        }

        if (typeof taskField.value !== "string") {
            // TODO [FASE DE ERRORES]: devolver HTTP 400.
            throw new Error("taskId debe ser un string");
        }

        const taskIdText = taskField.value.trim();

        if (taskIdText !== "") {

            if (!/^[0-9]+$/.test(taskIdText)) {
                // TODO [FASE DE ERRORES]: devolver HTTP 400.
                throw new Error("taskId debe ser un número entero positivo");
            }

            const parsedTaskId = Number(taskIdText);

            if (
                !Number.isSafeInteger(parsedTaskId) ||
                parsedTaskId <= 0
            ) {
                // TODO [FASE DE ERRORES]: devolver HTTP 400.
                throw new Error("taskId debe ser un número entero positivo");
            }

            taskId = parsedTaskId;
        }
    }

    if (content.length === 0) {
        // TODO [FASE DE ERRORES]: devolver HTTP 400.
        throw new Error("El archivo no puede estar vacío");
    }

    const allowedMimeTypes = new Set([
        "application/pdf",
        "image/png",
        "image/jpeg",
        "text/plain",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ]);

    if (!allowedMimeTypes.has(file.mimetype)) {
        // TODO [FASE DE ERRORES]: devolver HTTP 400 o 415.
        throw new Error("El tipo de archivo no está permitido");
    }

    // TODO [SEGURIDAD]: verificar el contenido real del archivo,
    // no confiar únicamente en el MIME enviado por el cliente.

    // TODO [AUTORIZACIÓN]: confirmar que el caso de uso verifica
    // el acceso del usuario al proyecto antes de guardar el archivo.
    const document = await this.createDocumentUseCase.execute({
        name,
        original_name: file.filename,
        content,
        mime_type: file.mimetype,
        size: content.length,
        projectId,
        taskId,
        userId: request.user.id
    });

    return reply.status(201).send({
        data: {
            id: document.id,
            name: document.name,
            original_name: document.original_name,
            mime_type: document.mime_type,
            size: document.size,
            projectId: document.projectId,
            taskId: document.taskId
        },
        meta: {
            requestId: request.id
        }
    });
}

    async delete(request: FastifyRequest<{
        Params: IdParams
    }>, reply: FastifyReply){

        const id = request.params.id

        await this.deleteDocumentUseCase.execute({
            id: id,
            userId: request.user.id
        })

        return reply.status(200).send({
            data: {
                success: true
            },
            meta: {
                requestId: request.id
            }
        })
    }

    async download(request: FastifyRequest<{
        Params: IdParams    
    }>, reply: FastifyReply){

        const id = request.params.id

        const result = await this.downloadDocumentUseCase.execute({
            id: id,
            userId: request.user.id
        })

        reply.headers({
            "content-type": result.mimeType,
            "content-disposition": `attachment; filename="${result.originalName}"`
        })

        reply.status(200).send(result.content)

    }
}