import type { FastifyInstance } from "fastify";
import { teamController } from "./team.container.js";

import type {
    CreateTeamBody,
    IdParams,
    TeamIdParams,
    TeamUserIdParams
} from "./team.controller.js";

import { authorize } from "../../../shared/authorization/authorization-container.js";
import { PermissionCode } from "../../authorization/domain/permission.js";
import { idParamsSchema } from "../../../shared/http/schemas/params.schemas.js";
import { createTeamBodySchema } from "./schemas/create-team.schema.js";

export async function teamRoutes(
    fastify: FastifyInstance
) {

    fastify.get(
        "/",
        {
            preHandler: authorize(PermissionCode.TEAM_READ)
        },
        teamController.list.bind(teamController)
    );

    fastify.get<{ Params: IdParams }>(
        "/:id",
        {
            schema: {
                params: idParamsSchema("id")
            },
            preHandler: authorize(PermissionCode.TEAM_READ)
        },
        teamController.get.bind(teamController)
    );

    fastify.get<{ Params: TeamIdParams }>(
        "/:teamId/members",
        {
            schema: {
                params: idParamsSchema("teamId")
            },
            preHandler: authorize(PermissionCode.TEAM_READ)
        },
        teamController.listAllTeamMembers.bind(teamController)
    );

    fastify.post<{ Body: CreateTeamBody }>(
        "/",
        {
            schema: {
                body: createTeamBodySchema
            },
            preHandler: authorize(PermissionCode.TEAM_CREATE)
        },
        teamController.create.bind(teamController)
    );

    fastify.delete<{ Params: TeamUserIdParams }>(
        "/:teamId/members/:userId",
        {
            schema: {
                params: idParamsSchema("teamId", "userId")
            },
            preHandler: authorize(PermissionCode.TEAM_REMOVE_MEMBER)
        },
        teamController.removeMemberFromTeam.bind(teamController)
    );

    fastify.post<{ Params: TeamUserIdParams }>(
        "/:teamId/members/:userId",
        {
            schema: {
                params: idParamsSchema("teamId", "userId")
            },
            preHandler: authorize(PermissionCode.TEAM_ADD_MEMBER)
        },
        teamController.addMemberToTeam.bind(teamController)
    );
}