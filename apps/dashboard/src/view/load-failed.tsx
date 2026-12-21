import { Message } from '../anthing/components/message/message';

/** In the place of a page whose numbers could not be read from the API. */
export function LoadFailed({ what }: { what: string }) {
  return (
    <Message
      kind="error"
      title={`${what} could not be loaded`}
      text="The FairFX API did not answer. Reload the page in a minute."
    />
  );
}
