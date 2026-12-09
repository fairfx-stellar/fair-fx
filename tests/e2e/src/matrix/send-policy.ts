import type { GuardKey, GuardPolicy } from '@fair-fx/core';
import { PolicyWrite, type SentPolicy } from './matrix-case.types.ts';
import type { CasePorts, PolicyWriter } from './matrix.types.ts';

/** Has `writer` set `policy` for `key`. Any failure but an authorization error the network applied is thrown. */
export async function sendPolicy(ports: CasePorts, writer: PolicyWriter, key: GuardKey, policy: GuardPolicy): Promise<SentPolicy> {
  try {
    return { write: PolicyWrite.Applied, transaction: await ports.setPolicy(writer, key, policy) };
  } catch (error) {
    const rejected = await ports.authRejection(error);
    if (rejected === undefined) {
      throw error;
    }

    return { write: PolicyWrite.AuthRejected, transaction: rejected };
  }
}
