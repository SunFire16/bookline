import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const spec = YAML.load(path.join(__dirname, "../../docs/openapi.yaml"));

export function mountSwagger(app) {
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec, {
    swaggerOptions: { persistAuthorization: true },
    customSiteTitle: "Bookline API Docs"
  }));
}
