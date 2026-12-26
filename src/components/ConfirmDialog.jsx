import { useRef } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import Button from './ui/Button';

export default function ConfirmDialog({
  isOpen, title = 'Confirm action', message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm', cancelLabel = 'Cancel', isDestructive = false, isLoading = false,
  onConfirm, onCancel,
}) {
  const origin = useRef(null);

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={(open) => { if (!open && !isLoading) onCancel(); }}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="overlay-backdrop" />
        <AlertDialog.Content
          onOpenAutoFocus={() => { origin.current = document.activeElement; }}
          onEscapeKeyDown={(event) => { if (isLoading) event.preventDefault(); }}
          onCloseAutoFocus={(event) => {
            if (!origin.current?.isConnected) return;
            event.preventDefault();
            origin.current.focus();
          }}
          className="fixed top-1/2 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-5 shadow-overlay"
        >
          <AlertDialog.Title className="section-title">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-muted-foreground">{message}</AlertDialog.Description>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <AlertDialog.Cancel asChild><Button disabled={isLoading}>{cancelLabel}</Button></AlertDialog.Cancel>
            <Button variant={isDestructive ? 'destructive' : 'primary'} onClick={onConfirm} disabled={isLoading}>{isLoading ? 'Processing…' : confirmLabel}</Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
