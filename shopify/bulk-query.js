import { setTimeout as sleep } from "node:timers/promises";
import { styleText } from "node:util";
import { performOperation } from "./client.js";
import { GET_PRODUCTS_QUERY } from "./graphql/get-products-query.js";

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 10;

const RUN_BULK_QUERY = `
  mutation($query: String!) {
    bulkOperationRunQuery(query: $query) {
      bulkOperation {
        id
        status
      }
      userErrors {
        message
      }
    }
  }
`;

const GET_BULK_OPERATION = `
  query($id: ID!) {
    bulkOperation(id: $id) {
      status
      errorCode
      objectCount
      url
    }
  }
`;

export const runBulkQuery = async () => {
	const operationId = await startBulkQuery();
	const resultUrl = await waitForResultUrl(operationId);

	return downloadResult(resultUrl);
};

const startBulkQuery = async () => {
	console.log(styleText("cyan", "Starting bulk query..."));

	const data = await request(RUN_BULK_QUERY, { query: GET_PRODUCTS_QUERY });
	const result = data?.bulkOperationRunQuery;

	throwIfErrors(result?.userErrors);

	if (!result?.bulkOperation) {
		throw new Error("Failed to start bulk operation");
	}

	console.log(styleText("green", "Bulk query started successfully"));

	return result.bulkOperation.id;
};

const waitForResultUrl = async (operationId) => {
	console.log(styleText("cyan", "Waiting for Shopify to process products..."));

	for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
		await sleep(POLL_INTERVAL_MS);

		const data = await request(GET_BULK_OPERATION, { id: operationId });
		const operation = data?.bulkOperation;

		if (!operation) {
			throw new Error("Bulk operation not found");
		}

		const { status, errorCode, objectCount, url } = operation;

		console.log(`Status: ${status} | Objects: ${objectCount ?? 0}`);

		if (status === "COMPLETED") {
			console.log(styleText("green", "Bulk query completed successfully"));
			console.log(`Operation URL: ${url}`);
			return url;
		}

		if (status !== "CREATED" && status !== "RUNNING") {
			throw new Error(`Bulk operation failed: ${status} (${errorCode})`);
		}
	}

	throw new Error("Bulk operation timed out");
};

const downloadResult = async (url) => {
	if (!url) {
		throw new Error("Missing bulk operation download URL");
	}

	console.log(styleText("cyan", "Downloading product data..."));

	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(`Download failed: ${response.status}`);
	}

	const content = await response.text();

	console.log(styleText("green", "Bulk product query completed"));

	return content;
};

const request = async (query, variables) => {
	const { data, errors } = await performOperation(query, variables);

	throwIfErrors(errors);

	return data;
};

const throwIfErrors = (errors) => {
	if (errors?.length) {
		throw new Error(errors.map((error) => error.message).join("\n"));
	}
};
