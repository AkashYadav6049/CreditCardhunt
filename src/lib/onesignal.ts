/** OneSignal Web SDK v16 — init after VITE_ONESIGNAL_APP_ID is set (build-time env on Hostinger). */

type OneSignalClient = {
  init: (options: { appId: string; serviceWorkerPath?: string; serviceWorkerParam?: { scope: string } }) => Promise<void>;
};

declare global {
  interface Window {
    OneSignalDeferred?: Array<(oneSignal: OneSignalClient) => void | Promise<void>>;
  }
}

export function initOneSignal() {
  const appId = (import.meta.env.VITE_ONESIGNAL_APP_ID as string | undefined)?.trim();
  if (!appId) {
    return;
  }

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async (OneSignal) => {
    await OneSignal.init({
      appId,
      serviceWorkerPath: 'OneSignalSDKWorker.js',
      serviceWorkerParam: { scope: '/' },
    });
  });
}
