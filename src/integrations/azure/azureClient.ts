import * as azdev from "azure-devops-node-api";
import dotenv from "dotenv";

dotenv.config();

const orgUrl = process.env.AZURE_ORG_URL || process.env.AZURE_ORGANIZATION || '';
const token = process.env.AZURE_PAT || process.env.AZURE_PERSONAL_ACCESS_TOKEN || '';

const authHandler = azdev.getPersonalAccessTokenHandler(token);

export const connection = new azdev.WebApi(
  orgUrl,
  authHandler
);