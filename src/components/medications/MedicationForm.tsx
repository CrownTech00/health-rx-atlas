import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DayOfWeek } from '@/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Plus, Trash2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2),
  dosage: z.string().min(1),
  unit: z.enum(['mg', 'ml', 'tablet', 'g', 'mcg']),
  frequency: z.enum(['daily', 'specific_days', 'custom']),
  days: z.array(z.string()).optional(),
  times: z.array(z.string()).min(1),
  startDate: z.date(),
  reminders: z.boolean(),
});

export type MedicationFormValues = z.infer<typeof schema>;

const DAYS: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function MedicationForm({ onSubmit, initialValues }: { onSubmit: (v: MedicationFormValues) => void; initialValues?: any }) {
  const form = useForm<MedicationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues || { name: '', dosage: '', unit: 'tablet', frequency: 'daily', times: ['09:00'], startDate: new Date(), reminders: true },
  });
  const frequency = form.watch('frequency');
  const times = form.watch('times');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} placeholder="e.g. Lisinopril"/></FormControl><FormMessage/></FormItem>
        )}/>
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="dosage" render={({ field }) => (
            <FormItem><FormLabel>Dosage</FormLabel><FormControl><Input type="number" {...field}/></FormControl><FormMessage/></FormItem>
          )}/>
          <FormField control={form.control} name="unit" render={({ field }) => (
            <FormItem><FormLabel>Unit</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="mg">mg</SelectItem><SelectItem value="ml">ml</SelectItem><SelectItem value="tablet">tablet</SelectItem></SelectContent></Select><FormMessage/></FormItem>
          )}/>
        </div>
        <FormField control={form.control} name="frequency" render={({ field }) => (
          <FormItem><FormLabel>Frequency</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="daily">Daily</SelectItem><SelectItem value="specific_days">Specific Days</SelectItem></SelectContent></Select><FormMessage/></FormItem>
        )}/>
        {frequency === 'specific_days' && (
          <FormField control={form.control} name="days" render={({ field }) => (
            <FormItem><FormLabel>Days</FormLabel><div className="flex flex-wrap gap-2">{DAYS.map(d => <Button type="button" key={d} variant={field.value?.includes(d) ? 'default' : 'outline'} onClick={() => { const val = field.value || []; field.onChange(val.includes(d) ? val.filter(x => x !== d) : [...val, d]); }}>{d.substring(0,3)}</Button>)}</div></FormItem>
          )}/>
        )}
        <div className="space-y-2">
          <div className="flex justify-between items-center"><FormLabel>Times</FormLabel><Button type="button" variant="ghost" size="sm" onClick={() => form.setValue('times', [...times, '09:00'])}><Plus className="h-4 w-4 mr-1"/>Add</Button></div>
          {times.map((_, i) => (
            <FormField key={i} control={form.control} name={`times.${i}` as any} render={({ field }) => (
              <div className="flex gap-2"><Input type="time" {...field}/><Button type="button" variant="ghost" size="icon" onClick={() => form.setValue('times', times.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4"/></Button></div>
            )}/>
          ))}
        </div>
        <FormField control={form.control} name="startDate" render={({ field }) => (
          <FormItem className="flex flex-col"><FormLabel>Start Date</FormLabel><Popover><PopoverTrigger asChild><Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50"/></Button></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus/></PopoverContent></Popover></FormItem>
        )}/>
        <Button type="submit" className="w-full">Save</Button>
      </form>
    </Form>
  );
}
