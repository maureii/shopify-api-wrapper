import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

let cachedToken = null;
let tokenExpiresAt = 0;

export async function getAccessToken() {
  const shop = process.env.SHOPIFY_SHOP;
  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;

  if (!shop || !clientId || !clientSecret) {
    throw new Error('Missing SHOPIFY_SHOP, SHOPIFY_CLIENT_ID, or SHOPIFY_CLIENT_SECRET.');
  }

  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  try {
    const response = await fetch(
      `https://${shop}.myshopify.com/admin/oauth/access_token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Token request failed with status ${response.status}`);
    }

    const { access_token, expires_in } = await response.json();
    if (!access_token) {
      throw new Error('Missing access_token in Shopify response.');
    }

    cachedToken = access_token;
    tokenExpiresAt = Date.now() + expires_in * 1000;

    return cachedToken;
  } catch (error) {
    throw new Error(`Shopify token fetch failed: ${error.message}`, { cause: error });
  }
}