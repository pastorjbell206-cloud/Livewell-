/**
 * ToolHead: the top of every tool page. The kit's PageHead at the inner size
 * (art/InnerHead), with the tool's plain name and one line on what it does.
 * The two facts a reader may want before starting (about how long it takes,
 * and what it keeps on this device) sit in one closed row under the line,
 * which opens in place, so the tool itself is in the first screen. For a
 * self-check, `notDiagnosis` puts the not-a-diagnosis line here, once, and
 * it is never folded away.
 *
 * `result` is for a tool's results screen: the head is then only the tool's
 * name (and the not-a-diagnosis line), so the result is drawn first and the
 * introduction is not drawn again.
 */
import { useId, useState, type ReactNode } from "react";
import { ChevronDown, Clock, HardDrive } from "lucide-react";
import InnerHead from "@/components/art/InnerHead";
import type { PlateName } from "@/components/art/Plate";

export interface ToolHeadProps {
  /** The tool's own address, so the label names its door. */
  path: string;
  /** The tool's one plain name. */
  title: string;
  /** One sentence on what the tool does. */
  line: ReactNode;
  /** "About 5 minutes", "As long as you need". */
  time: string;
  /** What stays on this device, in plain words. */
  keeps: string;
  /** A self-check's not-a-diagnosis line. */
  notDiagnosis?: string;
  plate?: PlateName;
  /** The tool is showing its result: draw the name alone, not the introduction again. */
  result?: boolean;
  children?: ReactNode;
}

export default function ToolHead({ path, title, line, time, keeps, notDiagnosis, plate, result = false, children }: ToolHeadProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (result) {
    return (
      <InnerHead path={path} title={title} className="ts-head--result">
        {notDiagnosis && <p className="ts-note">{notDiagnosis}</p>}
      </InnerHead>
    );
  }
  return (
    <InnerHead path={path} title={title} line={line} plate={plate}>
      <div className="ts-about">
        <button type="button" className="ts-about__row" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>How long, and what this keeps</span>
          <ChevronDown className="ts-about__chev" size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <dl className="ts-facts" id={id} hidden={!open}>
          <div className="ts-fact">
            <dt>
              <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>How long</span>
            </dt>
            <dd>{time}</dd>
          </div>
          <div className="ts-fact">
            <dt>
              <HardDrive size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>What this keeps</span>
            </dt>
            <dd>{keeps}</dd>
          </div>
        </dl>
      </div>
      {notDiagnosis && <p className="ts-note">{notDiagnosis}</p>}
      {children}
    </InnerHead>
  );
}
