import { CodeCard } from './code-card.tsx';
import type { DocBlock } from './docs.types.ts';
import { InlineText } from './inline-text.tsx';
import { SampleTabs } from './sample-tabs.tsx';
import { SectionTitle } from './section-title.tsx';
import { Terms } from './terms.tsx';

/** The blocks of a page, each drawn by its part. `names` is the width the names of a list take. */
export function DocBlocks({ blocks, names }: { blocks: readonly DocBlock[]; names: string }) {
  return blocks.map((block, at) => <Block key={at} block={block} names={names} />);
}

export function Block({ block, names }: { block: DocBlock; names: string }) {
  switch (block.kind) {
    case 'code':
      return <CodeCard sample={block} />;
    case 'terms':
      return <Terms list={block} names={names} />;
    case 'text':
      return (
        <section className="grid max-w-[760px] gap-2">
          {block.title === undefined ? null : <SectionTitle title={block.title} />}
          {block.paragraphs.map((paragraph) => <p key={paragraph} className="m-0 text-[15px] leading-[1.6] text-pretty text-ink-2"><InlineText text={paragraph} /></p>)}
        </section>
      );
    case 'tabs':
      return (
        <SampleTabs
          labels={block.tabs.map(({ label }) => label)}
          panels={block.tabs.map(({ label, blocks }) => <DocBlocks key={label} blocks={blocks} names={names} />)}
        />
      );
  }
}
