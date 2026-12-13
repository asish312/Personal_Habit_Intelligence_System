/** @param {import('../../shared/api/index.mjs').Client} client @param {import('../../../contracts/api.mjs').Input<'capture.log'>} draft */
export function logActivity(client,draft){return client.call('capture.log',draft);}

