/**
 * Cross-browser compatibility layer for WebExtensions
 * Provides unified API for Chrome and Firefox
 */

// Detect browser and create unified namespace
export const xbrowser = (() => {
    if (typeof browser !== 'undefined') {
        return browser; // Firefox, Safari
    } else if (typeof chrome !== 'undefined') {
        return chrome; // Chrome, Edge
    } else {
        throw new Error('WebExtension API not available');
    }
})();

// Detect current browser
export const getBrowser = () => {
    if (typeof browser !== 'undefined') {
        return 'firefox';
    } else if (typeof chrome !== 'undefined') {
        return 'chrome';
    }
    return 'unknown';
};

// Unified identity API
export const identity = {
    getRedirectURL: () => {
        return xbrowser.identity.getRedirectURL();
    },
    
    launchWebAuthFlow: (options) => {
        return new Promise((resolve, reject) => {
            xbrowser.identity.launchWebAuthFlow(options, (result) => {
                if (xbrowser.runtime.lastError) {
                    reject(new Error(xbrowser.runtime.lastError.message));
                } else {
                    resolve(result);
                }
            });
        });
    },
    
    clearAllCachedAuthTokens: () => {
        return new Promise((resolve) => {
            if (typeof xbrowser.identity.clearAllCachedAuthTokens === 'function') {
                xbrowser.identity.clearAllCachedAuthTokens(() => resolve());
            } else {
                // Firefox doesn't support this, but we can resolve immediately
                resolve();
            }
        });
    }
};

// Unified notifications API
export const notifications = {
    create: (notificationId, options) => {
        return new Promise((resolve, reject) => {
            xbrowser.notifications.create(notificationId, options, (id) => {
                if (xbrowser.runtime.lastError) {
                    reject(new Error(xbrowser.runtime.lastError.message));
                } else {
                    resolve(id);
                }
            });
        });
    },
    
    update: (notificationId, options) => {
        return new Promise((resolve, reject) => {
            xbrowser.notifications.update(notificationId, options, (wasUpdated) => {
                if (xbrowser.runtime.lastError) {
                    reject(new Error(xbrowser.runtime.lastError.message));
                } else {
                    resolve(wasUpdated);
                }
            });
        });
    },
    
    clear: (notificationId) => {
        return new Promise((resolve, reject) => {
            xbrowser.notifications.clear(notificationId, (wasCleared) => {
                if (xbrowser.runtime.lastError) {
                    reject(new Error(xbrowser.runtime.lastError.message));
                } else {
                    resolve(wasCleared);
                }
            });
        });
    },
    
    onButtonClicked: xbrowser.notifications.onButtonClicked
};

// Export browser namespace for backward compatibility
export { xbrowser as chrome };
export { xbrowser as browser };