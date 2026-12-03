/** Every page `pages` yields, in order. */
export async function allPages<Page>(pages: AsyncIterable<Page>): Promise<Page[]> {
  const read: Page[] = [];
  for await (const page of pages) {
    read.push(page);
  }

  return read;
}
