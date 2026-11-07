export const updateTaskBodySchema = {
    type: "object",
    additionalProperties: false,
    properties: {
        name: {
            type: "string",
            minLength: 1,
            maxLength: 100
        },

        description: {
            type: ["string", "null"]
        },

        projectId: {
            type: "integer",
            minimum: 1
        },
    }
} as const