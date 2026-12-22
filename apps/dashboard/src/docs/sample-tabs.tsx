'use client';

import { type ReactNode, useState } from 'react';
import { Segments } from '../view/segments.tsx';

/** The same thing in the CLI, in TypeScript or over HTTP: the panels come drawn from the server, and one shows. */
export function SampleTabs({ labels, panels }: { labels: readonly string[]; panels: readonly ReactNode[] }) {
  const [shown, show] = useState(labels[0]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 max-md:gap-3">
      <div className="max-md:grid md:justify-self-start"><Segments label="How to do it" options={labels.map((label) => ({ id: label, label }))} value={shown} onChoose={show} /></div>
      {panels.map((panel, at) => (
        <div key={labels[at]} className={labels[at] === shown ? 'grid grid-cols-[minmax(0,1fr)] gap-5 max-md:gap-3' : 'hidden'}>{panel}</div>
      ))}
    </div>
  );
}
