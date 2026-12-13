/** @param {import('../../shared/api/index.mjs').Client} client @param {import('../../../contracts/api.mjs').Input<'intelligence.propose'>} input */
export function prepareCapture(client,input){return client.call('intelligence.propose',input);}
/** @param {import('../../shared/api/index.mjs').Client} client @param {string[]} ids */
export function approveCapture(client,ids){return client.call('intelligence.confirm',{ids});}

