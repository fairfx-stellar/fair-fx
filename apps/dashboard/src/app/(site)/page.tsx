import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { Answers, MeasuredAnswers } from '../../landing/answers.tsx';
import { BuildPart } from '../../landing/build-part.tsx';
import { Closing } from '../../landing/closing.tsx';
import { Hero } from '../../landing/hero.tsx';
import { landingNumbers } from '../../landing/landing-numbers.ts';
import { LandingFoot } from '../../landing/landing-foot.tsx';
import { LandingTop } from '../../landing/landing-top.tsx';
import { LimitPart } from '../../landing/limit-part.tsx';
import { loadLanding } from '../../landing/load-landing.ts';
import { MeasuredReach, Reach } from '../../landing/reach.tsx';

export const metadata: Metadata = {
  title: 'FairFX: is this rate fair?',
  description: 'What each Stellar venue pays for USDC and EURC against the FX rate, for every size, every 5 minutes. And a limit that undoes a swap that pays too little.',
};

/**
 * The landing page. It is drawn anew for each visitor, since a page kept from an hour ago would show an old
 * rate as today's. The words are sent at once and the numbers follow, so a slow API holds nothing back.
 */
export default async function LandingPage() {
  await connection();
  const landing = loadLanding().then((answers) => (answers === undefined ? undefined : landingNumbers(answers, new Date())));

  return (
    <div className="overflow-x-clip">
      <LandingTop />
      <main>
        <Hero landing={landing} />
        <Suspense fallback={<Answers numbers="loading" />}><MeasuredAnswers landing={landing} /></Suspense>
        <Suspense fallback={<Reach numbers="loading" />}><MeasuredReach landing={landing} /></Suspense>
        <LimitPart landing={landing} />
        <BuildPart landing={landing} />
        <Closing />
      </main>
      <LandingFoot />
    </div>
  );
}
