import { useState } from "react";

const ACCENTS = ["#7b5cff", "#00c6ff", "#ff006a", "#00ff88"];

export default function SettingsDrawer({
  open,
  onClose,
  visualEffects,
  onVisualEffectsChange,
  lightMode,
  onToggleTheme,
}) {
  const [aboutOpen, setAboutOpen] = useState(false);

  if (!open) return null;

  return (
    <div
      id="settingsDrawer"
      className="settings-drawer show"
      style={{ bottom: 0 }}
      role="presentation"
      onClick={onClose}
    >
      <div
        className="settings-box"
        id="settingsBox"
        role="dialog"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="settings-title">⚙ Settings</h3>

        <div className="setting-row">
          <label htmlFor="themeModeBtn">Theme</label>
          <button
            type="button"
            id="themeModeBtn"
            className="toggle-btn"
            onClick={onToggleTheme}
          >
            {lightMode ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>

        <div className="setting-row">
          <label htmlFor="visualEffects">Visual Effects</label>
          <input
            type="checkbox"
            id="visualEffects"
            checked={visualEffects}
            onChange={(e) => onVisualEffectsChange(e.target.checked)}
          />
        </div>

        <div className="setting-row">
          <label>Accent Color</label>
          <div className="color-palette">
            {ACCENTS.map((c) => (
              <button
                key={c}
                type="button"
                className="color-btn"
                data-color={c}
                style={{ background: c }}
                onClick={() => {
                  document.documentElement.style.setProperty("--accent", c);
                  localStorage.setItem("oni_accent", c);
                }}
                aria-label={`Accent ${c}`}
              />
            ))}
          </div>
        </div>

        <div className="setting-row">
          <label htmlFor="audioQuality">Audio Quality</label>
          <select
            id="audioQuality"
            defaultValue={
              typeof localStorage !== "undefined"
                ? localStorage.getItem("oni_aq") || "high"
                : "high"
            }
            onChange={(e) => {
              localStorage.setItem("oni_aq", e.target.value);
              window.alert(
                `Audio quality set to: ${e.target.value === "high" ? "High" : "Low"}`
              );
            }}
          >
            <option value="high">High (320kbps)</option>
            <option value="low">Low (128kbps)</option>
          </select>
        </div>

        <div className="setting-row">
          <label htmlFor="notifToggle">Notifications</label>
          <input
            type="checkbox"
            id="notifToggle"
            defaultChecked
            onChange={(e) =>
              window.alert(
                e.target.checked
                  ? "🔔 Notifications enabled (mock)"
                  : "🔕 Notifications disabled (mock)"
              )
            }
          />
        </div>

        <div className="setting-row">
          <h4
            id="aboutToggle"
            className="about-toggle"
            onClick={() => setAboutOpen((x) => !x)}
          >
            ℹ About OniTune
          </h4>
          <div
            id="aboutContent"
            className={`about-content ${aboutOpen ? "" : "hidden"}`}
          >
            <p>
              OniTune — Concept music app prototype.
              <br />
              Version 1.0. Built by Shaik. Shahid Jani.
            </p>
          </div>
        </div>

        <div className="setting-actions">
          <button
            type="button"
            id="closeSettings"
            className="close-btn"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
