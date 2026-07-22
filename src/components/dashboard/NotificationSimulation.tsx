import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pill, X, Bell } from 'lucide-react';
import * as Sonner from 'sonner';

export default function NotificationSimulation() {
  const [show, setShow] = useState(false);
  const { medications, updateDoseStatus, doses } = useApp();
  const [targetDose, setTargetDose] = useState<any>(null);

  useEffect(() => {
    // Show a notification simulation 5 seconds after mount
    const timer = setTimeout(() => {
      const pendingDose = doses.find(d => d.status === 'pending');
      if (pendingDose) {
        setTargetDose(pendingDose);
        setShow(true);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [doses]);

  if (!show || !targetDose) return null;

  const med = medications.find(m => m.id === targetDose.medicationId);
  if (!med) return null;

  const handleAction = (status: 'taken' | 'snoozed' | 'skipped') => {
    updateDoseStatus(targetDose.id, status);
    setShow(false);
    Sonner.toast.success(`Action recorded: ${status}`);
  };

  return (
    <div className="fixed top-4 left-4 right-4 z-50 animate-in slide-in-from-top-full duration-500">
      <Card className="shadow-2xl border-primary/20 bg-background/95 backdrop-blur">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="bg-primary/10 p-2 rounded-full">
              <Bell className="h-6 w-6 text-primary animate-bounce" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-lg leading-none">Reminder: {med.name}</h4>
                <button onClick={() => setShow(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Time to take {med.dosage} {med.unit}.</p>
              
              <div className="flex gap-2 mt-4">
                <Button size="sm" className="flex-1" onClick={() => handleAction('taken')}>Take</Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => handleAction('snoozed')}>Snooze</Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleAction('skipped')}>Skip</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
