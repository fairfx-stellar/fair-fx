import type { GuardKey, GuardPolicy } from '@fair-fx/core';
import { PolicyWrite, type SentPolicy } from './matrix-case.types.ts';
import type { CasePorts, PolicyWriter } from './matrix.types.ts';

/**
 * Has `writer` set `policy` for `key`. A refusal by the guard and an authorization error the network
 * applied are outcomes; any other failure is thrown.
 */
export async function sendPolicy(ports: CasePorts, writer: PolicyWriter, key: GuardKey, policy: GuardPolicy): Promise<SentPolicy> {
  try {
    return { write: { kind: PolicyWrite.Applied }, transaction: await ports.setPolicy(writer, key, policy) };
  } catch (error) {
    const refused = ports.guardRefusal(error);
    if (refused !== undefined) {
      return { write: { kind: PolicyWrite.Refused, refusal: refused.refusal }, transaction: refused.sent };
    }

    const rejected = await ports.authRejection(error);
    if (rejected === undefined) {
      throw error;
    }

    return { write: { kind: PolicyWrite.AuthRejected }, transaction: rejected };
  }
}
