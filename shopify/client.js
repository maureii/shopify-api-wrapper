import { existsSync } from 'node:fs';
import { styleText } from 'node:util';
import { getAccessToken } from './oauth.js';
import { createAdminApiClient } from '@shopify/admin-api-client';


if(existsSync('.env')) {
	process.loadEnvFile('.env');
}else {
	console.error(styleText('redBright', 'Missing .env file'));
	process.exitCode = 1;
}

const storeDomain = process.env.SHOPIFY_STORE_URL;
const apiVersion  = process.env.SHOPIFY_API_VERSION;
const accessToken = await getAccessToken();


if(!storeDomain) {
	console.error(styleText('redBright', 'Empty or Missing SHOPIFY_STORE_URL'));
	process.exitCode = 1;

}

if(!apiVersion) {
	console.error(styleText('redBright', 'Empty or Missing SHOPIFY_API_VERSION'));
	process.exitCode = 1;
}

if(!accessToken) {
	console.error(styleText('redBright', 'Empty or Missing ACCESS_TOKEN'));
	process.exitCode = 1;
}


const client = createAdminApiClient({ storeDomain, apiVersion, accessToken });


export const performOperation = async(operation, variables = {}) => {
	const response  = await client.request(operation, {variables});
	
	if(response.errors) {
		console.error(styleText(response.errors.map(error => error.message).join('\n')));
	}

}

