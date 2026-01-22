/**
 * Confirmation dialog component
 */

import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { useUIStore } from '../../stores/ui-store';
import { Button } from './Button';

export function ConfirmationDialog() {
  const { dialogs, hideConfirmation } = useUIStore();
  const { open, title, message, onConfirm } = dialogs.confirmation;

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    hideConfirmation();
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={(open) => !open && hideConfirmation()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface-elevated border border-surface-overlay rounded-lg shadow-xl p-6 w-full max-w-md z-50">
          <AlertDialog.Title className="text-lg font-semibold text-gray-100">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="text-sm text-gray-400 mt-2">
            {message}
          </AlertDialog.Description>
          <div className="flex justify-end gap-3 mt-6">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary">Cancel</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant="danger" onClick={handleConfirm}>
                Confirm
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
