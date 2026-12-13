import { ApiError } from '../api/index.mjs';
/** @typedef {{withSuccessHandler:(fn:(result:unknown)=>void)=>GasRun,withFailureHandler:(fn:(error:unknown)=>void)=>GasRun,yutoriRpcJson:(request:unknown)=>void}} GasRun */
/** @returns {import('../api/index.mjs').Transport} */
export function privateTransport() {
  return (request) =>
    new Promise((resolve, reject) => {
      const w = /** @type {Window & {google?:{script?:{run?:GasRun}}}} */ (window);
      const run = w.google?.script?.run;
      if (!run) {
        reject(new ApiError('TRANSPORT_MISSING', 'unavailable'));
        return;
      }
      // Serialize across the Apps Script iframe boundary; decode in this browser realm.
      // A timeout is not proof of failure. Retain the same request ID for replay.
      const timer = window.setTimeout(
        () => reject(new ApiError('TRANSPORT_TIMEOUT', 'unavailable')),
        45000
      );
      try {
        run
          .withSuccessHandler((value) => {
            clearTimeout(timer);
            try {
              if (typeof value !== 'string') throw new Error('Expected JSON text');
              resolve(JSON.parse(value));
            } catch (_) {
              reject(new ApiError('INVALID_RESPONSE', 'unavailable'));
            }
          })
          .withFailureHandler(() => {
            clearTimeout(timer);
            reject(new ApiError('TRANSPORT_FAILED', 'unavailable'));
          })
          .yutoriRpcJson(request);
      } catch (_) {
        clearTimeout(timer);
        reject(new ApiError('TRANSPORT_FAILED', 'unavailable'));
      }
    });
}
