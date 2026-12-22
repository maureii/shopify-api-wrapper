import { performOperation } from "./client.js";
import { GET_PRODUCTS_QUERY } from "./get-products-query.js";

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

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const runBulkQuery = async () => {
	const { data, errors } = await performOperation(RUN_BULK_QUERY, {
		query: GET_PRODUCTS_QUERY,
	});

	const bulkOperation = data?.bulkOperationRunQuery;
	const operationErrors = [
		...(errors ?? []),
		...(bulkOperation?.userErrors ?? []),
	];

	if (operationErrors.length || !bulkOperation?.bulkOperation) {
		throw new Error(
			operationErrors.map((error) => error.message).join("\n") ||
				"Failed to start bulk operation",
		);
	}

	const operationID = bulkOperation.bulkOperation.id;

	return waitForOperation(operationID);
};

const waitForOperation = async (operationID) => {
	for (let attempt = 0; attempt < 10; attempt++) {
		await wait(3000);

		const { data, errors } = await performOperation(GET_BULK_OPERATION, {
			id: operationID,
		});

		if (errors?.length) {
			throw new Error(errors.map((error) => error.message).join("\n"));
		}

		const operation = data?.bulkOperation;

		if (!operation) {
			throw new Error("Bulk operation not found");
		}

		if (operation.status === "COMPLETED") {
			return downloadResult(operation.url);
		}

		if (!["CREATED", "RUNNING"].includes(operation.status)) {
			throw new Error(
				`Bulk operation failed: ${operation.status} (${operation.errorCode})`,
			);
		}
	}

	throw new Error("Bulk operation timed out");
};

const downloadResult = async (url) => {
	if (!url) {
		throw new Error("Missing bulk operation download URL");
	}

	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(`Download failed: ${response.status}`);
	}

	return response.text();
};
