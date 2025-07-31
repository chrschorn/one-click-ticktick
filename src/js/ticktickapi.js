import {storage} from '/js/store.js';
import {identity, getBrowser, xbrowser} from '/js/browser-compat.js';

export const ticktickApi = {
    // Browser-specific OAuth credentials
    getCredentials: () => {
        const browserType = getBrowser();
        if (browserType === 'firefox') {
            // Firefox-specific OAuth app
            return {
                clientId: 'E76XzI98lEnQlhDicU',
                clientSecret: '6#VZD49z#+%w63hnorzcm&)v$zVGG35c'
            };
        }
        // Chrome OAuth app (existing)
        return {
            clientId: 'TF8YKgsK67BA1htYrS',
            clientSecret: '&U2rl3Ci1(hl(zS!DVC6Dt^$#&v2cO07'
        };
    },
    authorized: async function() {
        let token = (await storage.get('token')).token;
        return !!token;
    },
    rest: async function(method, path, data) {
        const token = (await storage.get('token')).token;

        var config = {
            method: method,
            headers: {
                'Authorization': 'Bearer ' + token,
                'Content-Type': 'application/json'
            }
        }

        if (data)
            config.body = JSON.stringify(data);

        const response = await fetch('https://api.ticktick.com/open/v1/' + path, config);
        return response;
    },
    task: {
        create: async function(data) {
            return ticktickApi.rest('POST', 'task', data);
        },
        delete: async function(projectId, taskId) {
            return ticktickApi.rest('DELETE', `project/${projectId}/task/${taskId}`);
        }
    },
    logout: async function() {
        await storage.remove('token');
        await identity.clearAllCachedAuthTokens();
    },
    login: async function() {
        const credentials = this.getCredentials();

        // Use dynamic redirect URIs based on browser runtime
        const getRedirectUri = () => {
            const browserType = getBrowser();
            if (browserType === 'firefox') {
                // Use the actual Firefox extension redirect URI without trailing slash
                const actualRedirectUri = identity.getRedirectURL();
                console.log('Firefox actual redirect URI:', actualRedirectUri);
                // Remove trailing slash to match registered URI
                return actualRedirectUri.replace(/\/$/, '');
            }
            // Chrome uses runtime ID
            return `https://${xbrowser.runtime.id}.chromiumapp.org/`;
        };

        var redirectUri = getRedirectUri();
        var scope = 'tasks:write';

        var authURL = new URL('https://ticktick.com/oauth/authorize');
        authURL.searchParams.append('client_id', credentials.clientId);
        authURL.searchParams.append('scope', scope);
        authURL.searchParams.append('state', '');
        authURL.searchParams.append('redirect_uri', redirectUri);
        authURL.searchParams.append('response_type', 'code');

        console.log('Auth URL:', authURL.href);
        console.log('Redirect URI:', redirectUri);

        try {
            const data = await identity.launchWebAuthFlow({
                url: authURL.href,
                interactive: true
            });

            console.log('OAuth response:', data);
            var response = new URL(data);
            var authCode = response.searchParams.get('code');
            console.log("Auth Code: " + authCode);

            if (!authCode) {
                throw new Error("Authorization failed - no auth code received");
            }

            var tokenParams = {
                client_id: credentials.clientId,
                client_secret: credentials.clientSecret,
                code: authCode,
                grant_type: 'authorization_code',
                scope: scope,
                redirect_uri: redirectUri
            }

            console.log('Token request params:', tokenParams);

            const tokenResponse = await fetch('https://ticktick.com/oauth/token', {
                method: 'POST',
                body: new URLSearchParams(tokenParams)
            });

            if (!tokenResponse.ok) {
                const errorText = await tokenResponse.text();
                throw new Error(`Token request failed: ${tokenResponse.status} - ${errorText}`);
            }

            const tokenData = await tokenResponse.json();
            console.log("Token response:", tokenData);
            console.log("Access token:", tokenData.access_token);

            await storage.set({token: tokenData.access_token});
            return tokenData;

        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }
};
