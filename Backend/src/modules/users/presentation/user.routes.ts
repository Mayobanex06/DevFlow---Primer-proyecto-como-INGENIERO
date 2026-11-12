import type { FastifyInstance } from "fastify";
import { userController } from "./user.container.js";

import type {
    UserIdParams,
    UserAuthIdParams,
    CreateUserBody
} from "./user.controller.js";

import { authorize } from "../../../shared/authorization/authorization-container.js";
import { PermissionCode } from "../../authorization/domain/permission.js";
import { idParamsSchema, uuidParamsSchema } from "../../../shared/http/schemas/params.schemas.js";
import { createUserBodySchema } from "./schemas/create-user.schema.js";

export async function userRoutes(
    fastify: FastifyInstance
) {

    fastify.get(
        "/",
        {
            preHandler: authorize(PermissionCode.USER_READ)
        },
        userController.list.bind(userController)
    );

    fastify.get<{ Params: UserIdParams }>(
        "/:id",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.USER_READ)
        },
        userController.get.bind(userController)
    );

    fastify.get<{
        Querystring: {
            projectId: number
        }
    }>(
        "/assignable",
        {
            preHandler: authorize(PermissionCode.USER_READ)
        },
        userController.listAssignable.bind(userController)
    );

    fastify.get<{ Params: UserAuthIdParams }>(
        "/auth/:authUserId",
        {
            schema: {
                params: uuidParamsSchema("authUserId")
            },
            preHandler: authorize(PermissionCode.USER_READ)
        },
        userController.getByAuthUserId.bind(userController)
    );

    fastify.post<{ Body: CreateUserBody }>(
        "/",
        {
            schema: {
                body: createUserBodySchema
            },
            preHandler: authorize(PermissionCode.USER_CREATE)
        },
        userController.create.bind(userController)
    );
}
