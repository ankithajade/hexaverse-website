/** Shown while a page's code is loading: a thin progress bar, no layout jump. */
export default function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span className="route-loader__bar" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
