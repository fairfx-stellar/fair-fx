import { ApiPath } from '@fair-fx/api-schema';
import { MEASURED } from '../docs.constants.ts';
import type { DocPage } from '../docs.types.ts';
import { requestSample } from '../request-sample.ts';
import { BAD_REQUEST, INTERNAL } from './answers.constants.ts';

export const CSV_EXPORT: DocPage = {
  slug: 'csv-export',
  title: 'CSV export',
  endpoint: ApiPath.Export,
  lead: 'Every stored quote of a pair as CSV, over at most 31 days: both directions, every venue and every size.',
  blocks: [
    {
      kind: 'terms',
      title: 'Parameters, all required',
      terms: [
        { name: 'pair', text: 'USDC/EURC' },
        { name: 'from', text: 'The start: a day, which begins at midnight UTC, or a time such as `2026-12-22T08:00:00Z`' },
        { name: 'to', text: 'The end, written the same way and not included. At most 31 days after from' },
      ],
    },
    {
      kind: 'terms',
      title: 'When it cannot answer',
      tone: 'danger',
      terms: [
        BAD_REQUEST,
        { name: '429', text: 'Over 10 exports an hour. Wait `retry-after` seconds' },
        INTERNAL,
        { name: '503', text: 'Too many exports are under way. Try again once one ends' },
      ],
    },
    {
      kind: 'terms',
      title: 'What a line says',
      terms: [
        { name: 'slot', text: 'The 5 minutes the run belongs to. started_at is when it really began' },
        { name: 'amount_in', text: 'What is paid, in the smallest unit of the token: 1000000000 is 100 USDC, which has 7 decimals' },
        { name: 'amount_out', text: 'What the venue would pay, in the smallest unit too. Empty unless status is ok' },
        { name: 'status', text: 'ok, no_route or error, the last two with a cause and a reason' },
        { name: 'shortfall_bps', text: 'How much less than the FX rate that is: 100 is 1%. Below zero it is more' },
        { name: 'reference_price', text: 'The FX rate, as a whole number with reference_decimals decimals' },
      ],
    },
    {
      kind: 'text',
      paragraphs: ['A range with no run is the first line alone. A month is about 124 MB and is sent as it is read, so a download that breaks off leaves part of a file: take it again. [Download the last 31 days](/csv) without a command.'],
    },
  ],
  aside: [
    requestSample(ApiPath.Export, { pair: 'USDC/EURC', from: '2026-12-22T08:00:00Z', to: '2026-12-22T08:05:00Z' }, { save: 'quotes.csv' }),
    {
      kind: 'code',
      title: '200, the first two lines',
      language: 'csv',
      measured: MEASURED,
      code: `slot,started_at,ledger,reference_state,pair,direction,venue,amount_in,amount_out,status,cause,reason,shortfall_bps,quoted_at,reference_symbol,reference_status,reference_price,reference_decimals,reference_oracle_time,reference_expires_at
2026-12-22T08:00:00.000Z,2026-12-22T08:01:14.221Z,66127015,fresh,USDC/EURC,base_to_quote,aquarius,1000000000,934802814,ok,,,10,2026-12-22T08:01:14.611Z,EUR,ok,106876133857734,14,2026-12-22T08:00:00.000Z,2027-01-27T03:40:16.000Z`,
    },
  ],
};
