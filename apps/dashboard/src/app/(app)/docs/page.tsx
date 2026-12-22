import { redirect } from 'next/navigation';
import { DOCS_PATH } from '../../../docs/docs.constants.ts';
import { DOC_PAGES } from '../../../docs/docs-index.ts';

/** The documentation opens at its first page. */
export default function DocsPage() {
  redirect(`${DOCS_PATH}/${DOC_PAGES[0].slug}`);
}
