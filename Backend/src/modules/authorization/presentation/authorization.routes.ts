import type { FastifyInstance } from "fastify";
import { authorizationController } from "./authorization.container.js";

import type {
    RoleIdParams,
    RoleCodeParams,
    PermissionCodeParams
} from "./authorization.controller.js";

import { authorize } from "../../../shared/authorization/authorization-container.js";
import { PermissionCode } from "../domain/permission.js";
import { codeParamsSchema, idParamsSchema } from "../../../shared/http/schemas/params.schemas.js";
import { RoleCode } from "../domain/role.js";

export async function authorizationRoutes(
    fastify: FastifyInstance
) {

    fastify.get<{ Params: RoleIdParams }>(
        "/:id",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.ROLE_READ)
        },
        authorizationController.getRole.bind(authorizationController)
    );

    fastify.get(
        "/roles",
        {
            preHandler: authorize(PermissionCode.ROLE_READ)
        },
        authorizationController.listRoles.bind(authorizationController)
    );

    fastify.get<{ Params: RoleCodeParams }>(
        "/roles/:code",
        {
            schema: {
                params: codeParamsSchema("code", Object.values(RoleCode))
            },
            preHandler: authorize(PermissionCode.ROLE_READ)
        },
        authorizationController.getRoleByCode.bind(authorizationController)
    );

    fastify.get<{ Params: RoleCodeParams }>(
        "/roles/:code/permissions",
        {
            schema: {
                params: codeParamsSchema("code", Object.values(RoleCode))
            },
            preHandler: authorize(PermissionCode.PERMISSION_READ)
        },
        authorizationController.getPermissionByRoleCode.bind(authorizationController)
    );

    fastify.get<{ Params: PermissionCodeParams }>(
        "/permissions/:code",
        {
            schema: {
                params: codeParamsSchema("code", Object.values(PermissionCode))
            },
            preHandler: authorize(PermissionCode.PERMISSION_READ)
        },
        authorizationController.getPermissionByCode.bind(authorizationController)
    );
}