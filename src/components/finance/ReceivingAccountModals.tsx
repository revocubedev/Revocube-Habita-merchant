import LoadingState from '@/components/ui/LoadingState';
import Select from '@/components/ui/Select';
import { useEffect, useState } from 'react';
import { Plus, Landmark, Trash2 } from "lucide-react";
import Modal, { Field, inputCls } from '@/components/ui/Modal';
import {
  useCreateReceivingAccount,
  useGetReceivingAccounts,
  useGetReceivingBanks,
  useResolveBankAccount,
  useRequestReceivingAccountOtp,
  ReceivingAccount,
} from '@/api/api_controllers/receivingAccountController';
import DeleteModal from "@/components/ui/DeleteModal";

/** "Add Bank Account Details" popup. */
export const AddBankAccountModal = ({
  isOpen,
  onClose,
  onCreated,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (acc: ReceivingAccount) => void;
}) => {
  const { createAccount, isLoading } = useCreateReceivingAccount();
  const { requestOtp, isLoading: requestingOtp } =
    useRequestReceivingAccountOtp();
  const [otpDelivery, setOtpDelivery] = useState<{
    email: string;
    expiresInMinutes: number;
  } | null>(null);
  const [otp, setOtp] = useState('');
  const [form, setForm] = useState({
    accountNumber: '',
    bankCode: '',
  });
  const shouldResolve = /^\d{10}$/.test(form.accountNumber) && !!form.bankCode;
  const {
    banks,
    isLoading: banksLoading,
    isError: banksError,
  } = useGetReceivingBanks(isOpen);
  const {
    refetch: retryResolution,
    resolvedAccount,
    isFetching: resolving,
    isError: resolveError,
    isSuccess: resolveSucceeded,
  } = useResolveBankAccount(
    form.accountNumber,
    form.bankCode,
    isOpen && shouldResolve
  );

  useEffect(() => {
    if (isOpen) {
      setForm({ accountNumber: '', bankCode: '' });
      setOtpDelivery(null);
      setOtp('');
    }
  }, [isOpen]);

  const valid = /^\d{10}$/.test(form.accountNumber) && !!form.bankCode;
  const confirmed =
    shouldResolve &&
    resolveSucceeded &&
    !resolving &&
    resolvedAccount?.accountNumber === form.accountNumber;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || requestingOtp) return;
    try {
      if (!otpDelivery) {
        const bank = banks.find((item) => item.code === form.bankCode);
        if (!valid || !confirmed || !bank) return;
        const response = await requestOtp({
          accountNumber: form.accountNumber,
          bankName: bank.name,
        });
        setOtpDelivery(response.data);
        return;
      }
      if (!/^\d{6}$/.test(otp)) return;
      const res = await createAccount({ otp });
      onCreated?.(res?.data);
      onClose();
    } catch {
      /* toast shown by api manager */
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Bank Account Details"
      size="md"
    >
      <form onSubmit={submit} className="space-y-5" autoComplete="off">
        {otpDelivery ? (
          <>
            <p className="text-sm text-muted-foreground">
              Enter the 6-digit code sent to {otpDelivery.email}. It expires in{' '}
              {otpDelivery.expiresInMinutes} minutes.
            </p>
            <Field label="Verification Code">
              <input
                className={inputCls}
                placeholder="Enter 6-digit code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                required
                autoFocus
              />
            </Field>
          </>
        ) : (
          <>
            <Field label="Account Number">
              <input
                className={inputCls}
                placeholder="Enter account no"
                inputMode="numeric"
                maxLength={10}
                value={form.accountNumber}
                onChange={(e) => {
                  setForm({
                    ...form,
                    accountNumber: e.target.value.replace(/\D/g, ''),
                  });
                }}
              />
              {form.accountNumber && form.accountNumber.length !== 10 && (
                <span className="text-xs text-destructive mt-1 block">
                  Account number must be 10 digits
                </span>
              )}
            </Field>
            <Field label="Bank">
              <Select
                className={inputCls}
                value={form.bankCode}
                onChange={(e) => {
                  setForm({ ...form, bankCode: e.target.value });
                }}
                disabled={banksLoading}
              >
                <option value="">
                  {banksLoading ? 'Loading banks...' : 'Select bank'}
                </option>
                {banks.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </Select>
            </Field>
            {banksError && (
              <p className="text-sm text-destructive">Could not load banks.</p>
            )}
            {resolving && (
              <p role="status" className="text-sm text-muted-foreground">
                Verifying account...
              </p>
            )}
            {resolveError && shouldResolve && (
              <div role="alert" className="text-sm text-danger">
                Could not verify this account. Check the details or{' '}
                <button
                  type="button"
                  onClick={() => void retryResolution()}
                  className="font-medium underline"
                >
                  try again
                </button>
                .
              </div>
            )}
            {confirmed && (
              <p className="text-sm text-foreground">
                Account name: {resolvedAccount.accountName}
              </p>
            )}
          </>
        )}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={
              isLoading ||
              requestingOtp ||
              (otpDelivery ? !/^\d{6}$/.test(otp) : !valid || !confirmed)
            }
            className="px-8 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-50"
            style={{ backgroundColor: '#f30100' }}
          >
            {requestingOtp
              ? 'Sending code...'
              : isLoading
                ? 'Saving...'
                : otpDelivery
                  ? 'Verify & Save'
                  : 'Next'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/** Receiving account picker list + "Add New Account" link (used in invoice forms). */
export const ReceivingAccountPicker = ({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (id: string) => void;
}) => {
  const { accounts, isLoading, isError } = useGetReceivingAccounts();
  const [addOpen, setAddOpen] = useState(false);
  const [deleting, setDeleting] = useState<ReceivingAccount | null>(null);

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {isLoading && (
          <p className="p-4 text-sm text-muted-foreground">
            <LoadingState label="Loading accounts..." />
          </p>
        )}
        {isError && (
          <p className="p-4 text-sm text-destructive">
            Couldn't load receiving accounts.
          </p>
        )}
        {!isLoading && !isError && accounts.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">
            No receiving account yet. Add one below.
          </p>
        )}
        {accounts.map((a) => (
          <label
            key={a.id}
            className="flex items-center gap-4 p-4 cursor-pointer hover:bg-muted/50"
          >
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {a.accountName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {a.accountNumber}, {a.bankName} · {a.gateway}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Delete ${a.accountName}`}
              title="Delete account"
              onClick={(e) => {
                // inside a <label>: don't let this click also select the radio
                e.preventDefault();
                e.stopPropagation();
                setDeleting(a);
              }}
              className="p-2 rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-[#f30100]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {onChange && (
              <input
                type="radio"
                name="receivingAccount"
                checked={value === a.id}
                onChange={() => onChange(a.id)}
                className="w-4 h-4"
                style={{ accentColor: "#f30100" }}
              />
            )}
          </label>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setAddOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium"
        style={{ color: "#f30100" }}
      >
        <Plus className="w-4 h-4" /> Add New Account
      </button>
      <AddBankAccountModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={(acc) => acc?.id && onChange?.(acc.id)}
      />
      {deleting && (
        <DeleteModal
          key={deleting.id}
          isOpen
          onClose={() => setDeleting(null)}
          endpoint={`receive-payments/${deleting.id}`}
          queryKey={["get_receiving_accounts"]}
          entity="Receiving Account"
          itemName={`${deleting.accountName} (${deleting.accountNumber})`}
          // if the deleted account was the selected one, clear the selection
          onSuccess={() => {
            if (value === deleting.id) onChange?.("");
          }}
        />
      )}
    </div>
  );
};

/** Standalone popup to view/add receiving accounts from the Invoices page. */
export const ReceivingAccountsModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Receiving Accounts" size="md">
    <ReceivingAccountPicker />
  </Modal>
);
