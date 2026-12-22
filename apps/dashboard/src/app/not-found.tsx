import { LinkButton } from '../view/link-button.tsx';
import { AppShell } from '../view/app-shell.tsx';
import { PageFrame } from '../view/page-frame.tsx';
import { UnlitMessage } from '../view/unlit-message.tsx';

/** An address with no page, such as a pair the collector does not quote. */
export default function NotFound() {
  return (
    <AppShell>
      <PageFrame title="Nothing here" phone="place" status={null}>
        <UnlitMessage title="This page does not exist" text="FairFX does not measure that pair, or the address is wrong.">
          <LinkButton href="/overview" icon="dashboard">Go to the overview</LinkButton>
        </UnlitMessage>
      </PageFrame>
    </AppShell>
  );
}
