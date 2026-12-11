import { existsSync } from 'node:fs';
import { createAdminApiClient } from '@shopify/admin-api-client';
import { getAccessToken } from './shopify-oauth';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export async function performOperation(operation, variables = {}) {
  if (!operation) {
    throw new Error('GraphQL operation is required.');
  }

  const storeDomain = process.env.SHOPIFY_STORE_URL;
  const apiVersion = process.env.SHOPIFY_API_VERSION;
  if (!storeDomain || !apiVersion) {
    throw new Error('Missing SHOPIFY_STORE_URL or SHOPIFY_API_VERSION.');
  }

  const accessToken = await getAccessToken();
  const client = createAdminApiClient({ storeDomain, apiVersion, accessToken });

  try {
    const response = await client.request(operation, { variables });
    if (response?.errors) {
      throw new Error(`Shopify GraphQL errors: ${JSON.stringify(response.errors)}`);
    }
    return response;
  } catch (error) {
    throw new Error(`Shopify Admin API request failed: ${error.message}`, {
      cause: error,
    });
  }
}