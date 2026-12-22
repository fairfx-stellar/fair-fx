import { countWords } from '../display/index.ts';
import { closedUntil, mostMinutes, rateAgeMinutes } from './market-words.ts';
import { issuerWords } from './stage-words.ts';
import { type Situation, Stage } from './swap.types.ts';

/** What must be known before the numbers. */
export interface StageNotice {
  readonly kind: 'info' | 'warning';
  readonly title: string;
  readonly text: string;
}

/** Why no swap can be held to the FX rate now, with its age where that is the reason. */
export function rateNotice({ reading, policy }: Situation): StageNotice {
  const age = reading === null ? null : rateAgeMinutes(reading.report);
  const until = 'The guard refuses every swap until a new one comes.';
  if (age === null || policy === null || policy === undefined || age < mostMinutes(policy)) {
    return { kind: 'warning', title: 'There is no FX rate to protect you', text: `The feed gave none that can be used. ${until}` };
  }

  return {
    kind: 'warning',
    title: 'The FX rate is too old to protect you',
    text: `The last one is ${countWords(age, 'minute')} old and your limit asks for ${mostMinutes(policy)} at most. ${until}`,
  };
}

/** The notice over the cards, `null` where the page says enough by itself. */
export function noticeOf(stage: Stage, now: Situation, walletName: string): StageNotice | null {
  const { input, output } = now.tokens;
  switch (stage) {
    case Stage.WrongNetwork:
      return { kind: 'warning', title: 'Your wallet is on another network', text: `Swaps run on Testnet for now. Switch the network in ${walletName}, and this page follows by itself.` };
    case Stage.NoAccount:
      return { kind: 'warning', title: 'Your account does not exist on Testnet yet', text: 'An account starts with some XLM. On Testnet the Stellar Lab gives it out for free.' };
    case Stage.NoPaidToken:
      return { kind: 'warning', title: `Your wallet has no ${input.code} to pay with`, text: `This page swaps ${issuerWords(input.code, input.issuer)} on Testnet. FairFX cannot hand it out.` };
    case Stage.NoGotToken:
      return { kind: 'warning', title: `Your wallet cannot receive ${output.code} yet`, text: `A Stellar account only gets tokens it has added. Add ${issuerWords(output.code, output.issuer)} in ${walletName}, on Testnet.` };
    case Stage.NoFee:
      return { kind: 'warning', title: 'Your account has no XLM', text: 'The network takes its fee in XLM. On Testnet the Stellar Lab gives it out for free.' };
    case Stage.Paused:
      return { kind: 'info', title: 'Your limit lets no swap through', text: `It is paused for ${input.code} to ${output.code}. Set how much one swap may pay to go on.` };
    case Stage.LimitBroken:
      return { kind: 'warning', title: 'The guard cannot work with your limit', text: 'It refuses every swap under it. Set the limit again to go on.' };
    case Stage.MarketClosed:
      return { kind: 'info', title: 'Your limit refuses swaps while the FX market is closed', text: `It opens on ${closedUntil(now.policy)}. For the weekend you can set a wider one.` };
    case Stage.NoRate:
      return rateNotice(now);
    case Stage.NoAnswer:
      return { kind: 'warning', title: 'Testnet does not answer', text: 'Your balance, your limit or the quotes could not be read. This page asks again by itself.' };
    default:
      return null;
  }
}
