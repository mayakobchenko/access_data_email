import 'dotenv/config';
// Zammad address and authentication, shared by all files that call the Zammad API.
// The support desk moved from support.humanbrainproject.eu to support.ebrains.eu. The old address answers
// "301 Moved Permanently", and node-fetch drops the Authorization header when it follows a redirect to another
// host, so calls to the old address end with 401/403. ZAMMAD_BASE_URL can override the address (no trailing slash).
export const zammadBaseUrl = (process.env.ZAMMAD_BASE_URL || 'https://support.ebrains.eu').replace(/\/+$/, '');

// Zammad personal access tokens are sent as "Authorization: Token token=<token>".
// The token is trimmed so that a stray space or newline in the secret does not break the call.
export function zammadAuthHeader() {
    return `Token token=${String(process.env.MAYA_ZAMMAD_TOKEN || '').trim()}`;
}
