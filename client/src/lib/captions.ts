/**
 * Captions for the site's hosted videos: where each film's WebVTT file is,
 * and whether this device wants captions shown.
 *
 * The files are written by scripts/build-captions.mjs from the films' own
 * timings (client/public/captions/<kind>/<id>.vtt), one for every film the
 * site lists; its --check, in CI, holds that. The player attaches the file
 * as a real captions track when the video element is made.
 *
 * Every film already draws its spoken words in the picture, so captions
 * start off: turned on, they set the same words over the film in the
 * viewer's own caption style (larger, on a dark band). The choice is kept on
 * the device and holds for every film (livewell-captions-v1).
 */
import { readStoredJSON, writeStoredJSON } from "./storage";

export type CaptionKind = "films" | "shorts" | "remakes";

export const captionsFor = (kind: CaptionKind, id: string): string => `/captions/${kind}/${encodeURIComponent(id)}.vtt`;

export const CAPTIONS_KEY = "livewell-captions-v1";
/** What a device that has never chosen gets. */
export const CAPTIONS_START_ON = false;

const isChoice = (x: unknown): x is boolean => typeof x === "boolean";

export function readCaptionsOn(): boolean {
  return readStoredJSON(CAPTIONS_KEY, isChoice, CAPTIONS_START_ON);
}

/** Keep the choice; false when the device would not (a private window, say). */
export function saveCaptionsOn(on: boolean): boolean {
  return writeStoredJSON(CAPTIONS_KEY, on);
}
