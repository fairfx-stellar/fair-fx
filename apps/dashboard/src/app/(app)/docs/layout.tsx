import type { ReactNode } from 'react';
import { version } from '../../../../package.json';
import { DocsFrame } from '../../../docs/docs-frame.tsx';
import { DOC_GROUPS } from '../../../docs/docs-index.ts';
import { docEntries } from '../../../docs/search.ts';

export default function DocsLayout({ children }: { children: ReactNode }) {
  return <DocsFrame entries={docEntries(DOC_GROUPS)} version={version}>{children}</DocsFrame>;
}
