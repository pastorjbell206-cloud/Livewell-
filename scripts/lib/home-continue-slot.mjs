/**
 * Home's Continue row in the static hero (prerender-heads.mjs): a slot of the
 * row's height, hidden, and a few lines for the head of "/" that show it as
 * the parser inserts it when this browser holds one of the keys in
 * shared/continue-keys.json, the same list Home reads (client/src/lib/
 * continueHint.ts). So a returning reader's hero has the row's room from the
 * first frame, the app's row arrives in it, and nothing under it moves; a
 * first-time visitor's hero is as it was. Only the names of the keys are
 * read, never what they hold. It never throws.
 */
import fs from "node:fs";
import path from "node:path";

export function continueKeys(root) {
  return JSON.parse(fs.readFileSync(path.join(root, "shared/continue-keys.json"), "utf8"));
}

/** The slot, hidden until the head script shows it. */
export function continueSlotHtml(keys, esc) {
  return `<div class="lw-continue lw-continue--slot" aria-hidden="true" hidden><p class="lw-continue__title">${esc(keys.title)}</p></div>`;
}

/** The head script's body (joined to the tonight slot's in one script element). */
export function continueSlotScript(keys) {
  const list = JSON.stringify({ exact: keys.exact, prefix: keys.prefix }).replace(/</g, "\\u003c");
  const out =
    "(function(){try{" +
    `var k=${list},s=window.localStorage,hit=false;` +
    "for(var i=0;i<s.length&&!hit;i++){var n=s.key(i)||\"\";if(k.exact.indexOf(n)>-1)hit=true;for(var j=0;j<k.prefix.length;j++)if(n.indexOf(k.prefix[j])===0)hit=true}" +
    "if(!hit)return;" +
    "var find=function(){var e=document.querySelector(\"#lw-shell .lw-continue--slot\");if(!e)return false;e.hidden=false;return true};" +
    "if(find())return;" +
    "var mo=new MutationObserver(function(){if(find())mo.disconnect()});" +
    "mo.observe(document.documentElement,{childList:true,subtree:true});" +
    "document.addEventListener(\"DOMContentLoaded\",function(){mo.disconnect()})" +
    "}catch(e){}})();";
  if (/<\/script|<!--/i.test(out)) throw new Error("home-continue-slot: the inline script would close its own element");
  return out;
}
