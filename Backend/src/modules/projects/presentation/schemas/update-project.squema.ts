export const updateProjectBodySchema = {
    type: "object",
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
        }
    }
}