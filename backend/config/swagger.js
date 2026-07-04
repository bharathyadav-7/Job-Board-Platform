const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Job Board Platform API Documentation',
      version: '1.0.0',
      description: 'Production-ready REST API endpoints for candidate job hunting, employer hiring, and administrative verification workflows.',
      contact: {
        name: 'Developer Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./routes/*.js'], // Scan routes for JSDoc documentation
};

const swaggerDocs = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  swaggerDocs,
};
