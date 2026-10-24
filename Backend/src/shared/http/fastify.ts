import Fastify from "fastify";
import { apiRoutes } from "./api.routes.js";
import { configureErrorHandler } from "./error-handler.js";
import { storage } from "../auth/auth-context.js";
import fastifyCookie from "@fastify/cookie";
import fastifyMultipart from "@fastify/multipart";
import { authRoutes } from "../auth/auth.routes.js";

export const fastify = Fastify({
    logger: true
});

configureErrorHandler(fastify)

fastify.addHook("onRequest", async (request, reply) => {
    storage.enterWith({
        request: request,
        reply: reply
    })
})

fastify.register(fastifyCookie)

const limits = {
    fileSize: 10 * 1024 * 1024,
    files: 1,
    fields: 3
}

fastify.register(fastifyMultipart, {
    limits
})

fastify.register(authRoutes, {
    prefix: "/api/auth"
})

fastify.register(apiRoutes, {
    prefix: "/api/v1"
});