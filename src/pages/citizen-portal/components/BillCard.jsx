import { CreditCard } from "lucide-react";

const BillCard = ({ bill, onPay }) => {
  return (
    <div className="portal-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] portal-text-secondary">
            {bill.service}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight portal-text-primary">
            {bill.amount}
          </p>
          <p className="mt-2 text-xs portal-text-secondary">Due: {bill.dueDate}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg-glass-light)] portal-text-primary">
          <CreditCard className="h-5 w-5" />
        </div>
      </div>

      <button
        type="button"
        onClick={() => onPay?.(bill)}
        className="mt-4 w-full portal-btn-primary"
      >
        Pay now
      </button>
    </div>
  );
};

export default BillCard;
