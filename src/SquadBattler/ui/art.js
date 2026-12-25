/**
 * @file ui/art.js
 * @description Chooses between a picture and its small copy (tools/small-art.mjs).
 */

/** The longer side of a small copy, in pixels. Sharp on a phone at a third of this. */
export const SMALL_SIDE = 384;
export const smallArt = (art) => art.replace('/images/', '/images/small/');

/** `shown` is the longer side it is drawn at, in CSS pixels. A tenth too few pixels is not seen. */
export const artFor = (art, shown) => (shown * (globalThis.devicePixelRatio ?? 1) <= SMALL_SIDE * 1.1 ? smallArt(art) : art);
