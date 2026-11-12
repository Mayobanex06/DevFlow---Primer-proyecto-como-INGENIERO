export const createProjectBodySchema = {
    type: "object",
    required: ["name", "clientId", "projectIdManager"],
    additionalProperties: false,
    properties: {
        name: {
            type: "string",
            minLength: 1,
            maxLength: 150
        },

        description: {
            type: ["string", "null"]
        },

        clientId: {
            type: "integer",
            minimum: 1
        },

        projectId: {
            type: "integer",
            minimum: 1
        }
    }
} as const 