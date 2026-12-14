/**
 * GET /api/ebook/status
 * The buy button reads this so a flag change does not need a client rebuild.
 */
import { json, statusBody } from "../_ebookLib.js";

export async function GET(): Promise<Response> {
  return json(200, statusBody());
}
