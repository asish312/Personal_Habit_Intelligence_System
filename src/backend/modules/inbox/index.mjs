import { api } from '../../../contracts/api.mjs';
/** @typedef {{reconcile:()=>unknown}} InboxPort */
/** @param {InboxPort} port */
export function inboxRoutes(port) {
  return { 'inbox.reconcile': /** @param {unknown} raw */ raw => {
    api['inbox.reconcile'].input(raw);
    const result = port.reconcile();
    try { return api['inbox.reconcile'].output(result); } catch (_) { throw new Error('Invalid inbox receipt'); }
  }};
}

