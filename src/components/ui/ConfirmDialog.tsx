import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <p className="text-sm leading-relaxed text-[#66717D]">{description}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button type="button" onClick={onClose} className="btn-secondary">
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
            destructive
              ? 'bg-[#C84A42] hover:bg-[#A93932]'
              : 'bg-[#2457A7] hover:bg-[#1B4383]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
