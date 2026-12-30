import serverless from 'serverless-http';
import { createSite } from './site.js';

// Lets AWS Lambda call the Express app. Lambda sends an event, not a real HTTP request.
export function createLambdaHandler(api, publicFolder) {
  // binary: true sends every response as base64, so fonts are not damaged.
  const handle = serverless(createSite(api, publicFolder), { binary: true });

  return async (event, context) => {
    const response = await handle(event, context);
    // Lambda expects cookies in their own list. The adapter does this only
    // when there are two or more, so move a single cookie there.
    const { 'set-cookie': cookie, ...headers } = response.headers;
    return cookie ? { ...response, headers, cookies: [cookie] } : response;
  };
}
