import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Medication } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Pill, Calendar, Clock, AlertCircle } from 'lucide-react';
import { MedicationForm, MedicationFormValues } from '@/components/medications/MedicationForm';
import { MedicationList } from '@/components/medications/MedicationList';
import { formatISO, parseISO, format, isBefore } from 'date-fns';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Medications() {
  const { medications, addMedication, updateMedication } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);

  const handleSubmit = (values: MedicationFormValues) => {
    const data = { ...values, startDate: formatISO(values.startDate) };
    if (editing) {
      updateMedication({ ...data, id: editing.id, color: editing.color } as any);
      toast.success('Updated');
    } else {
      addMedication(data as any);
      toast.success('Added');
    }
    setIsOpen(false);
    setEditing(null);
  };

  const initialValues = editing ? { ...editing, startDate: parseISO(editing.startDate) } : undefined;

  // Calculate summary stats
  const activeMeds = medications.length;
  const dailyMeds = medications.filter(m => m.frequency === 'daily').length;
  const totalDosesPerDay = medications.reduce((sum, m) => sum + m.times.length, 0);
  const expiringSoon = medications.filter(m => m.endDate && isBefore(parseISO(m.endDate), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)));

  return (
    <div className="space-y-6 p-4 md:p-6 pb-24">
      <header className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold">Medications</h1><p className="text-muted-foreground">Manage your prescriptions.</p></div>
        <Button onClick={() => { setEditing(null); setIsOpen(true); }}><Plus className="mr-2 h-4 w-4" /> Add</Button>
      </header>

      {/* Summary Stats */}
      {medications.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="pt-3 pb-3 px-3 text-center">
              <Pill className="h-4 w-4 text-blue-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-blue-700">{activeMeds}</p>
              <p className="text-xs text-blue-600">Active</p>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-green-100">
            <CardContent className="pt-3 pb-3 px-3 text-center">
              <Clock className="h-4 w-4 text-green-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-green-700">{totalDosesPerDay}</p>
              <p className="text-xs text-green-600">Daily Doses</p>
            </CardContent>
          </Card>
          <Card className="bg-purple-50 border-purple-100">
            <CardContent className="pt-3 pb-3 px-3 text-center">
              <Calendar className="h-4 w-4 text-purple-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-purple-700">{dailyMeds}</p>
              <p className="text-xs text-purple-600">Daily Meds</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Expiring Soon Alert */}
      {expiringSoon.length > 0 && (
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-4 pb-4 px-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800">Expiring Soon</p>
              <p className="text-sm text-amber-700">
                {expiringSoon.map(m => m.name).join(', ')} {expiringSoon.length === 1 ? 'has' : 'have'} an end date within the next 30 days. Consider scheduling a refill.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Add'}</DialogTitle></DialogHeader>
          <MedicationForm onSubmit={handleSubmit} initialValues={initialValues} />
        </DialogContent>
      </Dialog>
      {medications.length > 0 ? <MedicationList onEdit={(m) => { setEditing(m); setIsOpen(true); }} /> : (
        <div className="text-center py-20 border-2 border-dashed rounded-lg">
          <Pill className="h-12 w-12 mx-auto text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No medications</h3>
          <p className="mt-2 text-sm text-muted-foreground">Add your first medication to start tracking your doses.</p>
          <Button onClick={() => setIsOpen(true)} className="mt-6">Add One</Button>
        </div>
      )}
    </div>
  );
}
