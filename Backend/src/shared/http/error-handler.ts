import type { FastifyInstance } from "fastify";
import { NotFoundError } from "../errors/not-found-error.js";
import { ConflictError } from "../errors/conflict-error.js";
import { ValidationError } from "../errors/validation-error.js";
import { UnauthorizedError } from "../errors/unauthorized-error.js";
import { ForbiddenError } from "../errors/forbidden-error.js";

export function configureErrorHandler(
    fastify: FastifyInstance
) {
    fastify.setErrorHandler((error, request, reply) => {

        if (error instanceof NotFoundError) {
            return reply.status(404).send({
                error: {
                    code: error.code,
                    message: error.message,
                    details: null
                },
                meta: {
                    requestId: request.id
                }
            });
        }

        if (error instanceof ConflictError) {
            return reply.status(409).send({
                error: {
                    code: error.code,
                    message: error.message,
                    details: null
                },
                meta: {
                    requestId: request.id
                }
            })
        }

        if (error instanceof ValidationError) {
            return reply.status(400).send({
                error: {
                    code: error.code,
                    message: error.message,
                    details: null
                },
                meta: {
                    requestId: request.id
                }
            });
        }

        if (error instanceof ForbiddenError) {
            return reply.status(403).send({
                error: {
                    code: error.code,
                    message: error.message,
                    details: null
                },
                meta: {
                    requestId: request.id
                }
            });
        }

        if (error instanceof UnauthorizedError) {
            return reply.status(401).send({
                error: {
                    code: error.code,
                    message: error.message,
                    details: null
                },
                meta: {
                    requestId: request.id
                }
            });
        }

        if (
            typeof error === "object" &&
            error !== null &&
            "validation" in error &&
            Array.isArray(error.validation)
        ) {
            return reply.status(400).send({
                error: {
                    code: "VALIDATION_ERROR",
                    message: "Invalid request parameters",
                    details: error.validation
                },
                meta: {
                    requestId: request.id
                }
            });
        }

        request.log.error(error);

        return reply.status(500).send({
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "Internal server error",
                details: null
            },
            meta: {
                requestId: request.id
            }
        });
    });
}