export const updateTeamBodySchema = {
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
        }
    }
} as const