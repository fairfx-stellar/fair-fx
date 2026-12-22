import { VenueId } from '@fair-fx/core';

/** The size the example of a limit starts with, in USDC. */
export const EXAMPLE_SIZE = '5000';

/** The venues a swap can go through today. Aquarius is quoted only, so no example shows a swap there. */
export const SWAP_VENUES: readonly string[] = [VenueId.Soroswap, VenueId.Sdex];

/** The room beside the page, and its widest. */
export const ROOM = 'mx-auto box-border w-full max-w-[1440px] px-[80px] max-xl:px-6 max-md:px-4';

/** The space between two parts of the page. */
export const PART = 'pt-[128px] max-md:pt-[88px]';
