/** @typedef {{withSuccessHandler:(fn:(result:unknown)=>void)=>GasRun,withFailureHandler:(fn:(error:unknown)=>void)=>GasRun,yutoriRpc:(request:unknown)=>void}} GasRun */
/** @returns {import('../api/index.mjs').Transport} */
export function privateTransport() {
  return (request) =>
    new Promise((resolve, reject) => {
      const w = /** @type {Window & {google?:{script?:{run?:GasRun}}}} */ (window);
      const run = w.google?.script?.run;
      if (!run) {
        reject(new Error('Private transport missing'));
        return;
      }
      // A timeout is not proof of failure. The draft retains its request ID for replay.
      const timer = window.setTimeout(() => reject(new Error('Response timeout')), 45000);
      try {
        run
          .withSuccessHandler((value) => {
            clearTimeout(timer);
            resolve(value);
          })
          .withFailureHandler(() => {
            clearTimeout(timer);
            reject(new Error('Private request failed'));
          })
          .yutoriRpc(request);
      } catch (error) {
        clearTimeout(timer);
        reject(error);
      }
    });
}
