/** `pages` as a database read yields them, then `failure` in place of the next page. */
export async function* pagesFailingAfter<Page>(failure: Error, ...pages: Page[]): AsyncGenerator<Page> {
  yield* pages;
  throw failure;
}

/** `page` again and again, for as long as it is read. Calls `closed` once the reader stops. */
export async function* endlessPages<Page>(page: Page, closed: () => void): AsyncGenerator<Page> {
  try {
    for (;;) {
      yield page;
    }
  } finally {
    closed();
  }
}
