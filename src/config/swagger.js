import swaggerJsdoc from "swagger-jsdoc";
import "dotenv/config";


const options = {
    definition: {
        openapi: "3.0.3",
        info: {
            title: "Goat Health Tracker API",
            version: "1.0.0",
            description: "API documentation and interactive testing for the Goat Health Tracker.",
        },
        servers: [
            {
                url: `http://localhost:${process.env.PORT || 3000}`,
                description: "Local development server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },  
            }
        },
    },
    apis: ["./src/**/*.js"],
};


export const swaggerSpec = swaggerJsdoc(options);