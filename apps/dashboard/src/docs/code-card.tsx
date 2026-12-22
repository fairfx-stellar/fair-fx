import { CodeText } from './code-text.tsx';
import { CopyButton } from './copy-button.tsx';
import type { CodeSample } from './docs.types.ts';
import { phoneSample } from './narrow-command.ts';

const CODE = 'm-0 overflow-x-auto px-[20px] py-[14px] font-mono text-code leading-[24px] text-ink outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink rounded-b-box';

/** A sample with its name and a button that copies it. A phone has a narrower version of some, but copies the whole. */
export function CodeCard({ sample, className = '' }: { sample: CodeSample; className?: string }) {
  const { title, code, copy = code, language, measured } = sample;
  const phone = phoneSample(sample);
  const same = phone.title === title && phone.code === code;

  return (
    <figure className={`m-0 min-w-0 rounded-box border border-solid border-outline-low bg-bg ${className}`}>
      <figcaption className="flex min-h-[44px] items-center gap-3 border-0 border-b border-solid border-outline-low pr-1 pl-[20px]">
        <span className="flex min-w-0 grow items-center justify-between gap-x-3 max-md:flex-col max-md:items-start max-md:py-[8px]">
          <span className={`min-w-0 font-medium text-ink-2 ${same ? '' : 'max-md:hidden'}`}>{title}</span>
          {same ? null : <span className="min-w-0 font-medium text-ink-2 md:hidden">{phone.title}</span>}
          {measured === undefined ? null : <span className="text-caption whitespace-nowrap text-ink-2">Example of {measured}</span>}
        </span>
        <CopyButton text={copy} what={title} />
      </figcaption>
      <pre tabIndex={0} aria-label={title} className={`${CODE} ${same ? '' : 'max-md:hidden'}`}><code className="font-[inherit]"><CodeText code={code} language={language} /></code></pre>
      {same ? null : <pre tabIndex={0} aria-label={phone.title} className={`${CODE} md:hidden`}><code className="font-[inherit]"><CodeText code={phone.code} language={language} /></code></pre>}
    </figure>
  );
}
