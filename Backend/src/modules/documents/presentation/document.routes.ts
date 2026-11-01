import type { FastifyInstance } from "fastify";
import { documentController } from "./document.container.js";

import {
    type IdParams,
    type ProjectIdParams,
    type TaskIdParams,
    DocumentController
} from "./document.controller.js";

import { authorize } from "../../../shared/authorization/authorization-container.js";
import { PermissionCode } from "../../authorization/domain/permission.js";
import { idParamsSchema } from "../../../shared/http/schemas/params.schemas.js";

export async function documentRoutes(
    fastify: FastifyInstance
) {

    fastify.get<{ Params: IdParams }>(
        "/:id",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.DOCUMENT_READ)
        },
        documentController.get.bind(documentController)
    );

    fastify.get<{ Params: ProjectIdParams }>(
        "/:projectId/project",
        {
            schema: {
                params: idParamsSchema("projectId")
            },
            preHandler: authorize(PermissionCode.DOCUMENT_READ)
        },
        documentController.getByProjectId.bind(documentController)
    );

    fastify.get<{ Params: TaskIdParams }>(
        "/:taskId/task",
        {
            schema: {
                params: idParamsSchema("taskId")
            },
            preHandler: authorize(PermissionCode.DOCUMENT_READ)
        },
        documentController.getByTaskId.bind(documentController)
    );

    fastify.post(
        "/",
        {
            preHandler: authorize(PermissionCode.DOCUMENT_CREATE)
        },
        documentController.create.bind(documentController)
    );

    fastify.delete<{ Params: IdParams }>(
        "/:id/delete",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.DOCUMENT_DELETE)
        },
        documentController.delete.bind(documentController)
    );

    fastify.get<{ Params: IdParams }>(
        "/:id/download",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.DOCUMENT_READ)
        },
        documentController.download.bind(documentController)
    )
}