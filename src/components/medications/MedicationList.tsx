import { useApp } from "@/context/AppContext";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Edit, Trash2, Clock, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { format, parseISO, isBefore } from "date-fns";
import { toast } from 'sonner';

export function MedicationList({ onEdit }: { onEdit: (m: any) => void }) {
  const { medications, deleteMedication, doses } = useApp();
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {medications.map(med => {
        const medDoses = doses.filter(d => d.medicationId === med.id);
        const takenCount = medDoses.filter(d => d.status === 'taken').length;
        const missedCount = medDoses.filter(d => d.status === 'missed').length;
        const isExpiringSoon = med.endDate && isBefore(parseISO(med.endDate), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
        
        return (
          <Card key={med.id} className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div style={{backgroundColor: med.color, width: 12, height: 12, borderRadius: 6}} className="flex-shrink-0"/>
                  <CardTitle>{med.name}</CardTitle>
                </div>
                {isExpiringSoon && <Badge variant="destructive" className="text-xs">Ending Soon</Badge>}
              </div>
              <CardDescription>{med.dosage} {med.unit}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Clock className="h-4 w-4"/>{med.times.join(', ')}</div>
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4"/>{med.frequency === 'daily' ? 'Daily' : med.days?.join(', ')}</div>
              <div className="flex items-center gap-2 text-xs pt-1">
                <span className="flex items-center gap-1 text-green-600"><CheckCircle2 className="h-3 w-3"/>{takenCount} taken</span>
                {missedCount > 0 && <span className="flex items-center gap-1 text-red-500"><AlertCircle className="h-3 w-3"/>{missedCount} missed</span>}
              </div>
              {med.endDate && (
                <div className="text-xs pt-1">Ends: {format(parseISO(med.endDate), 'MMM d, yyyy')}</div>
              )}
            </CardContent>
            <div className="flex items-center justify-end p-4 border-t gap-2">
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete?</AlertDialogTitle><AlertDialogDescription>This will remove history too.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { deleteMedication(med.id); toast.success('Deleted'); }}>Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
              </AlertDialog>
              <Button variant="ghost" size="icon" onClick={() => onEdit(med)}><Edit className="h-4 w-4" /></Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
