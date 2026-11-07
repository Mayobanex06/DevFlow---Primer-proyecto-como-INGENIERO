import type { FastifyInstance } from "fastify";
import { taskController } from "./task.container.js";

import type {
    IdParams,
    UserIdParams,
    AssignTaskParams,
    CreateTaskBody,
    UpdateTaskBody
} from "./task.controller.js";

import { authorize } from "../../../shared/authorization/authorization-container.js";
import { PermissionCode } from "../../authorization/domain/permission.js";
import { idParamsSchema } from "../../../shared/http/schemas/params.schemas.js";
import { createTaskBodySchema } from "./schemas/create-task.schema.js";
import { updateTaskBodySchema } from "./schemas/update-task.schema.js";

export async function taskRoutes(fastify: FastifyInstance) {

    fastify.get(
        "/",
        {
            preHandler: authorize(PermissionCode.TASK_READ)
        },
        taskController.list.bind(taskController)
    );

    fastify.get<{ Params: IdParams }>(
        "/:id",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.TASK_READ)
        },
        taskController.get.bind(taskController)
    );

    fastify.get<{ Params: UserIdParams }>(
        "/:userId/assigned",
        {
            schema: {
                params: idParamsSchema("userId")
            },
            preHandler: authorize(PermissionCode.TASK_READ)
        },
        taskController.listAssigned.bind(taskController)
    );

    fastify.post<{ Body: CreateTaskBody }>(
        "/",
        {
            schema: {
                body: createTaskBodySchema
            },
            preHandler: authorize(PermissionCode.TASK_CREATE)
        },
        taskController.create.bind(taskController)
    );

    fastify.patch<{
        Params: IdParams,
        Body: UpdateTaskBody
    }>(
        "/:id",
        {
            schema: {
                params: idParamsSchema("id"),
                body: updateTaskBodySchema
            },
            preHandler: authorize(PermissionCode.TASK_UPDATE)
        },
        taskController.update.bind(taskController)
    );

    fastify.patch<{ Params: AssignTaskParams }>(
        "/:taskId/assign/:userId",
        {
            schema: {
                params: idParamsSchema("taskId", "userId")
            },
            preHandler: authorize(PermissionCode.TASK_ASSIGN)
        },
        taskController.assignTask.bind(taskController)
    );

    fastify.patch<{ Params: IdParams }>(
        "/:id/complete",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.TASK_CHANGE_STATE)
        },
        taskController.complete.bind(taskController)
    );
}