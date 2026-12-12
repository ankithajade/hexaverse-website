import './legacy.css';

/**
 * Wraps pages carried over from the HexaVerse CloudFest '26 event site
 * (admin console, payment status) so they keep their original styling.
 * Every rule in legacy.css is scoped under `.legacy-root`, so nothing here
 * leaks into the club website.
 */
export default function LegacyShell({ children, withPadding = false }) {
  return (
    <div className="legacy-root" style={withPadding ? { paddingTop: 24 } : undefined}>
      {children}
    </div>
  );
}
