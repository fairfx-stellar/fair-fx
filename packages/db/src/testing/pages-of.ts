/** `pages` as the async pages a database read yields. */
export async function* pagesOf<Page>(...pages: Page[]): AsyncGenerator<Page> {
  yield* pages;
}
