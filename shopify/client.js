import { existsSync } from "node:fs";
import { styleText } from "node:util";
import { createAdminApiClient } from "@shopify/admin-api-client";
import { getAccessToken } from "./oauth.js";

if (existsSync(".env")) {
	process.loadEnvFile(".env");
} else {
	console.error(styleText("redBright", "Missing .env file"));
	process.exit(1);
}

const storeDomain = process.env.SHOPIFY_STORE_URL;
const apiVersion = process.env.SHOPIFY_API_VERSION;

if (!storeDomain) {
	console.error(styleText("redBright", "Missing SHOPIFY_STORE_URL"));
	process.exit(1);
}

if (!apiVersion) {
	console.error(styleText("redBright", "Missing SHOPIFY_API_VERSION"));
	process.exit(1);
}

const accessToken = await getAccessToken();

if (!accessToken) {
	console.error(styleText("redBright", "Missing ACCESS_TOKEN"));
	process.exit(1);
}

const client = createAdminApiClient({ storeDomain, apiVersion, accessToken });

export const performOperation = async (operation, variables = {}) => {
	const response = await client.request(operation, { variables });

	if (response.errors?.length) {
		throw new Error(response.errors.map((error) => error.message).join("\n"));
	}

	return response;
};
