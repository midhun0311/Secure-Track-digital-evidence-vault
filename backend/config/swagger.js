const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi    = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title:       'SecureTrack: Digital Evidence Vault API',
      version:     '1.0.0',
      description: 'Cybersecurity DBMS for managing digital forensic evidence with strict integrity and access control.',
      contact: { name: 'SecureTrack Team', email: 'admin@securetrack.gov' },
    },
    servers: [{ url: '/api', description: 'SecureTrack API v1' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./routes/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };
