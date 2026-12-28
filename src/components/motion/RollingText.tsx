/** Text that rolls up to a duplicate on hover of the nearest `.group` ancestor. */
export function RollingText({ children }: { children: string }) {
  return (
    <span className="rolling-text">
      <span className="rolling-text__line">{children}</span>
      <span className="rolling-text__line" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}