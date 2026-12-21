// Next's own types, such as `next` on fetch, which next-env.d.ts gives once Next has run; CI checks before.
/// <reference types="next" />

// A stylesheet imported for its side effect, as the design catalog's parts import theirs. Next bundles it.
declare module '*.css';
