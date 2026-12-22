import { toast } from '../anthing/components/toast/toast';
import { LinkButton } from '../view/link-button.tsx';
import { PlainButton } from '../view/plain-button.tsx';
import { FUND_HREF } from './swap.constants.ts';
import { type Situation, Stage } from './swap.types.ts';

/** What helps with a thing the page cannot do for the person: get XLM, or add a token in the wallet. */
export function StageAid({ stage, tokens: { input, output } }: { stage: Stage; tokens: Situation['tokens'] }) {
  if (stage === Stage.NoAccount || stage === Stage.NoFee) {
    return <LinkButton href={FUND_HREF} icon="open_in_new" kind="text">Get Testnet XLM in the Stellar Lab</LinkButton>;
  }

  if (stage !== Stage.NoPaidToken && stage !== Stage.NoGotToken) {
    return null;
  }

  const token = stage === Stage.NoPaidToken ? input : output;
  const copy = async () => {
    await navigator.clipboard.writeText(token.issuer);
    toast(`Issuer of ${token.code} copied`);
  };

  return <PlainButton icon="content_copy" onClick={() => void copy()}>Copy the issuer of {token.code}</PlainButton>;
}
