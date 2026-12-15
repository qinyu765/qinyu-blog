/** A fixed, low-contrast crescent keeps the midnight setting without competing with text. */
export function BackgroundEffect() {
  return (
    <div className="midnight-backdrop" aria-hidden="true">
      <div className="midnight-moon" />
      <svg className="midnight-current" viewBox="0 0 1400 320" preserveAspectRatio="none">
        <path d="M-200 230C180 120 380 300 720 184S1150 16 1580 114M-200 272C180 162 390 344 731 220S1175 61 1580 163M-200 304C180 194 400 376 744 264S1185 110 1580 206" />
      </svg>
    </div>
  );
}
