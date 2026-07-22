import React from 'react';
import { useApp } from '@/context/AppContext';
import { AdherenceTracker } from '@/components/dashboard/AdherenceTracker';
import { DoseCard } from '@/components/dashboard/DoseCard';
import { isToday, parseISO, isPast, isFuture, compareAsc, format } from 'date-fns';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertCircle, CheckCircle, Clock, Pill, CalendarDays, Lightbulb, Activity } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const HEALTH_TIPS = [
  'Take your medications at the same time each day for best results.',
  'Stay hydrated — aim for 8 glasses of water daily.',
  'A 15-minute walk after meals can help regulate blood sugar.',
  'Store medications away from heat and moisture to preserve effectiveness.',
  'Keep a medication journal to track how you feel on each prescription.',
  'Set a recurring alarm as a backup reminder for critical doses.',
];

export default function Dashboard() {
  const { doses, medications, user } = useApp();
  const todayDoses = doses
    .filter(d => isToday(parseISO(d.scheduledTime)))
    .sort((a, b) => compareAsc(parseISO(a.scheduledTime), parseISO(b.scheduledTime)));

  const upcoming = todayDoses.filter(d => ['pending', 'snoozed'].includes(d.status) && isFuture(parseISO(d.scheduledTime)));
  const missed = todayDoses.filter(d => d.status === 'pending' && isPast(parseISO(d.scheduledTime)));
  const completed = todayDoses.filter(d => ['taken', 'skipped'].includes(d.status));
  const getMed = (id: string) => medications.find(m => m.id === id);

  const today = new Date();
  const dayIndex = today.getDay();
  const tipOfDay = HEALTH_TIPS[dayIndex % HEALTH_TIPS.length];

  const nextDose = upcoming.length > 0 ? upcoming[0] : null;
  const totalTaken = todayDoses.filter(d => d.status === 'taken').length;
  const totalToday = todayDoses.length;

  return (
    <div className="space-y-6 p-4 md:p-6 pb-24">
      <header>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
          <CalendarDays className="h-4 w-4" />
          <span>{format(today, 'EEEE, MMMM d, yyyy')}</span>
        </div>
        <h1 className="text-3xl font-bold">Hi, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-muted-foreground">Your medication plan for today.</p>
      </header>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-blue-50 border-blue-100">
          <CardContent className="pt-4 pb-3 px-3 text-center">
            <Pill className="h-5 w-5 text-blue-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-blue-700">{medications.length}</p>
            <p className="text-xs text-blue-600">Active Meds</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-100">
          <CardContent className="pt-4 pb-3 px-3 text-center">
            <CheckCircle className="h-5 w-5 text-green-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-green-700">{totalTaken}/{totalToday}</p>
            <p className="text-xs text-green-600">Taken Today</p>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-100">
          <CardContent className="pt-4 pb-3 px-3 text-center">
            <Activity className="h-5 w-5 text-purple-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-purple-700">{upcoming.length}</p>
            <p className="text-xs text-purple-600">Remaining</p>
          </CardContent>
        </Card>
      </div>

      {/* Next Dose Banner */}
      {nextDose && (
        <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0">
          <CardContent className="pt-4 pb-4 px-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium opacity-80 uppercase tracking-wider">Next Dose</p>
              <p className="font-bold text-lg">{getMed(nextDose.medicationId)?.name}</p>
              <p className="text-sm opacity-90">{nextDose.dosage} {nextDose.unit} at {format(parseISO(nextDose.scheduledTime), 'p')}</p>
            </div>
            <Clock className="h-10 w-10 opacity-50" />
          </CardContent>
        </Card>
      )}

      <AdherenceTracker />

      {/* Daily Health Tip */}
      <Card className="bg-amber-50 border-amber-100">
        <CardContent className="pt-4 pb-4 px-4 flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Daily Health Tip</p>
            <p className="text-sm text-amber-700 mt-0.5">{tipOfDay}</p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {upcoming.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4"><Clock className="h-5 w-5"/> Upcoming</h2>
            <div className="space-y-3">{upcoming.map(d => <DoseCard key={d.id} dose={d} medication={getMed(d.medicationId)} />)}</div>
          </section>
        )}
        {missed.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4 text-destructive"><AlertCircle className="h-5 w-5"/> Missed</h2>
            <div className="space-y-3">{missed.map(d => <DoseCard key={d.id} dose={d} medication={getMed(d.medicationId)} />)}</div>
          </section>
        )}
        {completed.length > 0 && (
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="completed">
              <AccordionTrigger><h2 className="text-xl font-semibold flex items-center gap-2"><CheckCircle className="h-5 w-5"/> Completed Today</h2></AccordionTrigger>
              <AccordionContent className="space-y-3 pt-4">{completed.map(d => <DoseCard key={d.id} dose={d} medication={getMed(d.medicationId)} />)}</AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </div>
    </div>
  );
}
