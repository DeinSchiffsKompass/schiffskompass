/* Service Worker für Nutzer, die Benachrichtigungen aktiviert haben.
   Lädt den Push-Teil von OneSignal und den Offline-Speicher (sw-cache.js). */
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
importScripts("sw-cache.js");
importScripts("sw-badge.js?v=3");
