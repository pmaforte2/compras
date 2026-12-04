import { readFileSync } from 'node:fs';
import swaggerUi from 'swagger-ui-express';

const swagger = JSON.parse(readFileSync(new URL('../../swagger.json', import.meta.url), 'utf8'));

export function registrarRotasDocumentacao(app) {
  app.get('/swagger.json', (req, res) => res.json(swagger));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swagger));
}
