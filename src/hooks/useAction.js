import { useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';

// Runs a save or delete request once, and reports the result as a notification.
export default function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const run = async (task, successMessage) => {
    setBusy(true);
    try {
      const result = await task();
      if (successMessage) toast.success(successMessage);
      return result ?? true;
    } catch (error) {
      toast.error(error.message);
      return null;
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
