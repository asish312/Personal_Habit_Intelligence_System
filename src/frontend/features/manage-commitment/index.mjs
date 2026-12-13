/** @param {import('../../shared/api/index.mjs').Client} client @param {import('../../../contracts/api.mjs').Input<'commitment.create'>} draft */
export function createCommitment(client,draft){return client.call('commitment.create',draft);}
/** @param {import('../../shared/api/index.mjs').Client} client @param {import('../../../contracts/api.mjs').Input<'commitment.status'>} draft */
export function changeCommitment(client,draft){return client.call('commitment.status',draft);}

