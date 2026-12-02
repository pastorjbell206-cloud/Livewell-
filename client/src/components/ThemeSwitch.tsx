import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemeChoice } from "@/contexts/ThemeContext";

const OPTIONS: { id: ThemeChoice; name: string; Icon: typeof Sun }[] = [
  { id: "system", name: "System", Icon: Monitor },
  { id: "light", name: "Light", Icon: Sun },
  { id: "dark", name: "Dark", Icon: Moon },
];

/**
 * The footer's quiet light-or-dark switch: follow the device (the default),
 * or keep light or dark on this device. The chips are the site's one chip
 * part (.lw-chip), drawn for a dark ground under .lw-footer in index.css.
 */
export default function ThemeSwitch() {
  const { choice, setChoice, saved } = useTheme();
  return (
    <div className="lw-theme" role="group" aria-labelledby="lw-theme-label">
      <span id="lw-theme-label" className="lw-theme__label">Appearance</span>
      <div className="lw-theme__chips">
        {OPTIONS.map(({ id, name, Icon }) => (
          <button key={id} type="button" className="lw-chip" aria-pressed={choice === id} onClick={() => setChoice(id)}>
            <Icon size={14} aria-hidden="true" />
            {name}
          </button>
        ))}
      </div>
      {!saved && (
        <p role="status" className="lw-theme__note">
          Couldn't save to this browser. This choice will not survive a reload.
        </p>
      )}
    </div>
  );
}
