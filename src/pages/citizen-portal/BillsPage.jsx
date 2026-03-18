import { useMemo, useState } from "react";
import { citizenBills, citizenPaymentHistory } from "../../data/dummyData";
import BillCard from "./components/BillCard";

const shellCard = "portal-card";

const BillsPage = () => {
  const [bills, setBills] = useState(citizenBills ?? []);
  const [payments, setPayments] = useState(citizenPaymentHistory ?? []);
  const [activeBill, setActiveBill] = useState(null);
  const [upiId, setUpiId] = useState("");
  const [payError, setPayError] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const openPayment = (bill) => {
    setActiveBill(bill);
    setUpiId("");
    setPayError("");
    setReceipt(null);
  };

  const closePayment = () => {
    setActiveBill(null);
    setUpiId("");
    setPayError("");
  };

  const handlePay = async () => {
    if (!activeBill) {
      return;
    }
    if (!upiId.trim() || !upiId.includes("@")) {
      setPayError("Enter a valid UPI ID (example: name@bank).");
      return;
    }
    setPayError("");
    setIsPaying(true);

    const transactionId = `TXN-${Date.now().toString(36).toUpperCase()}`;
    const paidOn = new Date().toISOString().slice(0, 10);

    const newPayment = {
      id: transactionId,
      service: activeBill.service,
      amount: activeBill.amount,
      date: paidOn,
      status: "Paid",
      upiId: upiId.trim(),
    };

    window.setTimeout(() => {
      setPayments((prev) => [newPayment, ...prev]);
      setReceipt(newPayment);
      setBills((prev) => prev.filter((bill) => bill.service !== activeBill.service));
      setIsPaying(false);
    }, 700);
  };

  const openUpiApp = () => {
    if (!activeBill) {
      return;
    }
    if (!upiId.trim() || !upiId.includes("@")) {
      setPayError("Enter a valid UPI ID before opening a UPI app.");
      return;
    }
    const amount = String(activeBill.amount).replace(/[^\d.]/g, "");
    const note = encodeURIComponent(`NagarSetu ${activeBill.service} payment`);
    const upiUrl = `upi://pay?pa=${encodeURIComponent(
      upiId.trim()
    )}&pn=${encodeURIComponent("NagarSetu")}&am=${amount}&cu=INR&tn=${note}`;
    window.location.href = upiUrl;
  };

  const openPaytm = () => {
    if (!activeBill) {
      return;
    }
    if (!upiId.trim() || !upiId.includes("@")) {
      setPayError("Enter a valid UPI ID before opening Paytm.");
      return;
    }
    const amount = String(activeBill.amount).replace(/[^\d.]/g, "");
    const note = encodeURIComponent(`NagarSetu ${activeBill.service} payment`);
    const paytmUrl = `paytmmp://pay?pa=${encodeURIComponent(
      upiId.trim()
    )}&pn=${encodeURIComponent("NagarSetu")}&am=${amount}&cu=INR&tn=${note}`;
    window.location.href = paytmUrl;
  };

  return (
    <div className="space-y-5">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {bills.map((bill) => (
          <BillCard key={bill.service} bill={bill} onPay={openPayment} />
        ))}
      </section>

      {activeBill ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center portal-overlay px-4 py-8">
          <div className={`${shellCard} w-full max-w-lg p-6`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="portal-label portal-text-secondary">UPI Payment</p>
                <h2 className="mt-2 portal-h2 portal-section-heading">Pay {activeBill.service}</h2>
                <p className="mt-1 text-sm portal-text-secondary">
                  Amount: <span className="portal-text-primary">{activeBill.amount}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={closePayment}
                className="portal-btn-secondary text-xs"
              >
                Close
              </button>
            </div>

            <div className="mt-5 grid gap-3">
              <label className="grid gap-2 text-sm portal-text-secondary">
                UPI ID
                <input
                  value={upiId}
                  onChange={(event) => setUpiId(event.target.value)}
                  className="portal-input h-11"
                  placeholder="example@bank"
                />
              </label>
              {payError ? (
                <p className="text-xs font-semibold portal-text-secondary">{payError}</p>
              ) : null}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={openUpiApp}
                  disabled={isPaying}
                  className="inline-flex w-full items-center justify-center portal-btn-secondary disabled:cursor-not-allowed disabled:opacity-70"
                >
                  Open UPI App
                </button>
                <button
                  type="button"
                  onClick={openPaytm}
                  disabled={isPaying}
                  className="inline-flex w-full items-center justify-center portal-btn-secondary disabled:cursor-not-allowed disabled:opacity-70"
                >
                  Pay with Paytm
                </button>
              </div>
              <button
                type="button"
                onClick={handlePay}
                disabled={isPaying}
                className="mt-1 inline-flex w-full items-center justify-center portal-btn-primary disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPaying ? "Processing..." : "Mark as Paid (Demo)"}
              </button>
            </div>

            {receipt ? (
              <div className="mt-5 portal-alert portal-alert--success">
                <p className="portal-label portal-text-secondary">Receipt</p>
                <p className="mt-2 text-sm">
                  Transaction ID:{" "}
                  <span className="portal-mono">{receipt.id}</span>
                </p>
                <p className="mt-1 text-sm">Service: {receipt.service}</p>
                <p className="mt-1 text-sm">Amount: {receipt.amount}</p>
                <p className="mt-1 text-sm">Paid via: {receipt.upiId}</p>
                <p className="mt-1 text-sm">Date: {receipt.date}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <section className={`${shellCard} p-6`}>
        <p className="portal-label portal-text-secondary">History</p>
        <h2 className="mt-2 portal-h2 portal-section-heading">Payment history</h2>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.16em] portal-text-secondary">
              <tr>
                <th className="pb-3 pr-5">Transaction</th>
                <th className="pb-3 pr-5">Service</th>
                <th className="pb-3 pr-5">Amount</th>
                <th className="pb-3 pr-5">Date</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-t border-[var(--border-subtle)] odd:bg-[rgba(255,255,255,0.015)]">
                  <td className="py-4 pr-5 portal-mono">{payment.id}</td>
                  <td className="py-4 pr-5 font-semibold portal-text-primary">{payment.service}</td>
                  <td className="py-4 pr-5 portal-text-secondary">{payment.amount}</td>
                  <td className="py-4 pr-5 portal-text-secondary">{payment.date}</td>
                  <td className="py-4">
                    <span className="portal-badge portal-badge--resolved">
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default BillsPage;
