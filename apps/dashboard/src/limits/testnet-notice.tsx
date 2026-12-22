import { Notice } from '../view/notice.tsx';
import { useWallet } from '../wallet/index.ts';

/** Said while the wallet is set to another network: it could not sign for a limit. */
export function TestnetNotice() {
  const { app, wrongNetwork } = useWallet();

  return wrongNetwork ? <Notice kind="warning" title="Your wallet is not on Testnet" text={`Limits are set on Testnet for now. Switch the network in ${app?.name ?? 'your wallet'}, and this page follows by itself.`} /> : null;
}
