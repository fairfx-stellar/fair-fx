import { Freshness } from './freshness.tsx';
import { PageFrame } from './page-frame.tsx';
import { TryAgain } from './try-again.tsx';
import { UnlitMessage } from './unlit-message.tsx';

/** In the place of a page whose numbers could not be read from the API. `what` starts the sentence: "The rates". */
export function PageFailed({ title, what }: { title: string; what: string }) {
  return (
    <PageFrame title={title} status={<Freshness tone="failed" words="No answer from the API" />}>
      <UnlitMessage title={`${what} could not be loaded`} text="The FairFX API did not answer. Try again in a minute.">
        <TryAgain />
      </UnlitMessage>
    </PageFrame>
  );
}
