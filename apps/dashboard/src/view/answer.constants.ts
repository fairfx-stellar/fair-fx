/*
 * The top of the overview, with its numbers or without: the answer and its picture on one card. On a phone
 * the answer stands on the page and only its picture has the card. The way to try the swap is under the amount.
 */
export const ANSWER = 'px-6 py-5 max-md:rounded-none max-md:bg-transparent max-md:p-0';
export const ANSWER_PARTS = 'grid grid-cols-[430px_minmax(0,1fr)] items-center gap-x-[40px] gap-y-4 @max-[960px]/card:grid-cols-1 max-md:gap-y-4 max-md:pt-3';
export const ANSWER_PICTURE = 'col-start-2 row-span-2 row-start-1 min-w-0 @max-[960px]/card:col-start-1 @max-[960px]/card:row-span-1 @max-[960px]/card:row-start-auto max-md:rounded-card max-md:bg-surface-1 max-md:p-4';
