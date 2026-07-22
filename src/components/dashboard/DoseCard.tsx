import { Dose, Medication } from "@/types";
import { useApp } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CheckCircle2, Clock, MoreVertical, AlarmClockOff, XCircle, Utensils } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from 'sonner';

const MED_INSTRUCTIONS: Record<string, string> = {
  'Lisinopril': 'Take on empty stomach',
  'Metformin': 'Take with food',
  'Atorvastatin': 'Take in the evening',
  'Omeprazole': 'Take 30 min before meal',
  'Vitamin D3': 'Take with fatty meal',
};

export function DoseCard({ dose, medication }: { dose: Dose; medication?: Medication }) {
  const { updateDoseStatus, snoozeDose } = useApp();
  if (!medication) return null;
  const isPending = ['pending', 'snoozed'].includes(dose.status);
  const statusIcons = {
      taken: <CheckCircle2 className="h-5 w-5 text-green-500" />,
      pending: <Clock className="h-5 w-5 text-blue-500" />,
      snoozed: <AlarmClockOff className="h-5 w-5 text-orange-500" />,
      skipped: <XCircle className="h-5 w-5 text-gray-500" />,
      missed: <XCircle className="h-5 w-5 text-red-500" />,
  };

  const instruction = MED_INSTRUCTIONS[medication.name];

  return (
    <Card className={`transition-all ${!isPending ? 'opacity-70 bg-muted/50' : 'hover:shadow-md'}`}>
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div style={{color: medication.color}}>{statusIcons[dose.status]}</div>
          <div>
            <h4 className="font-bold">{medication.name}</h4>
            <p className="text-sm text-muted-foreground">{medication.dosage} {medication.unit} &bull; {format(parseISO(dose.scheduledTime), 'p')}</p>
            {instruction && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <Utensils className="h-3 w-3" />{instruction}
              </p>
            )}
          </div>
        </div>
        {isPending ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { updateDoseStatus(dose.id, 'taken'); toast.success(`Taken ${medication.name}`); }}>Take</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => snoozeDose(dose.id)}>Snooze</DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateDoseStatus(dose.id, 'skipped')}>Skip</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : <Badge variant={dose.status === 'taken' ? 'default' : 'outline'} className="capitalize">{dose.status}</Badge>}
      </CardContent>
    </Card>
  );
}
