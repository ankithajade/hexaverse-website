import LegacyShell from './LegacyShell';
import PaymentStatusPage from './PaymentStatusPage';

/** HexaVerse payment return page, unchanged, at /payment-status. */
export default function PaymentStatusRoute() {
  return (
    <LegacyShell withPadding>
      <PaymentStatusPage />
    </LegacyShell>
  );
}
