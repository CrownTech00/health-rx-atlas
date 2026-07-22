import { useApp } from '@/context/AppContext';
import { toast } from 'sonner';
import { format, parseISO, differenceInSeconds } from 'date-fns';
import { useEffect } from 'react';

export function NotificationSimulation() {
  const { doses, updateDoseStatus, medications } = useApp();
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      doses.forEach(dose => {
        if (dose.status === 'pending') {
          const diff = differenceInSeconds(parseISO(dose.scheduledTime), now);
          if (diff > 0 && diff < 10) {
            const med = medications.find(m => m.id === dose.medicationId);
            if (med) {
              toast.info(`Time for ${med.name}!`, {
                description: `${med.dosage} ${med.unit} - ${format(parseISO(dose.scheduledTime), 'p')}`,
                action: { label: 'Take', onClick: () => updateDoseStatus(dose.id, 'taken') },
              });
            }
          }
        }
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [doses, medications, updateDoseStatus]);
  return null;
}
