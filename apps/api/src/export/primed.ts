/**
 * `source` with its first item already read, so a source that fails from the start fails here and not
 * in whoever reads the items. Stopping the items stops `source`.
 */
export async function primed<Item>(source: AsyncIterable<Item>): Promise<AsyncGenerator<Item>> {
  const iterator = source[Symbol.asyncIterator]();

  return itemsFrom(await iterator.next(), iterator);
}

/** The item of `first`, then every item `iterator` has left. */
export async function* itemsFrom<Item>(first: IteratorResult<Item>, iterator: AsyncIterator<Item>): AsyncGenerator<Item> {
  try {
    for (let next = first; next.done !== true; next = await iterator.next()) {
      yield next.value;
    }
  } finally {
    await iterator.return?.();
  }
}
