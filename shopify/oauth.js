import { existsSync } from 'node:fs';
import { styleText } from 'node:util';

if(existsSync('.env')) {
	process.loadEnvFile('.env');
}else {
	console.error(styleText('redBright', 'Missing .env file'));
	process.exitCode = 1;
}

const shop 				 = process.env.SHOPIFY_SHOP;
const clientID  	 = process.env.SHOPIFY_CLIENT_ID;
const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;


if(!shop) {
	console.error(styleText('redBright', 'Empty or Missing SHOPIFY_SHOP'));
	process.exitCode = 1;

}

if(!clientID) {
	console.error(styleText('redBright', 'Empty or Missing SHOPIFY_CLIENT_ID'));
	process.exitCode = 1;
}

if(!clientSecret) {
	console.error(styleText('redBright', 'Empty or Missing SHOPIFY_CLIENT_SECRET'));
	process.exitCode = 1;
}

let token = null; 
let tokenExpiration = 0;

export const getAccessToken = async() => {
	let isTokenExpired = Date.now() < tokenExpiration - 60_000;	

	if(token && !isTokenExpired) {
		return token;
	} 

	const response = await fetch(
		`https://${shop}.myshopify.com/admin/oauth/access_token`,
		{
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({
				grant_type: 'client_credentials',
				client_id: clientID,
				client_secret: clientSecret,
			}),
		}
	);

	if(!response.ok) {
		console.error(styleText('redBright', `Token request failed with status ${response.status}`));
	}

	const { access_token, expires_in } =  await response.json();
	
	token = access_token;
	tokenExpiration = Date.now() + expires_in * 1000;

	console.log(token)
	return token;
}

