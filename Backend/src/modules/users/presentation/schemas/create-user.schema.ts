export const createUserBodySchema = {
    type: "object",
    required: ["authUserId", "name", "roleId"],
    additionalProperties: false,
    properties: {
        authUserId: {
            type: "string",
            format: "uuid"
        },

        name: {
            type: "string",
            minLength: 1,
            maxLength: 150
        },

        roleId: {
            type: "integer",
            minimum: 1
        },

        clientId: {
            type: ["integer", "null"],
            minimum: 1
        }
    }
} as const;