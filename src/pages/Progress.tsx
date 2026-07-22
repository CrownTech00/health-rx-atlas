import React, { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { format, subDays, eachDayOfInterval, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, Target, Flame, Award, Calendar } from 'lucide-react';

export default function ProgressPage() {
  const { doses, medications } = useApp();
  const [period, setPeriod] = useState<'week' | 'month'>('week');

  const data = useMemo(() => {
    const range = period === 'week' 
      ? eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() })
      : eachDayOfInterval({ start: startOfMonth(new Date()), end: endOfMonth(new Date()) });
    
    return range.map(date => {
      const dayStr = format(date, 'yyyy-MM-dd');
      const dayDoses = doses.filter(d => d.scheduledTime.startsWith(dayStr));
      const taken = dayDoses.filter(d => d.status === 'taken').length;
      const total = dayDoses.filter(d => ['taken', 'missed', 'skipped'].includes(d.status)).length;
      return { day: format(date, period === 'week' ? 'EEE' : 'd'), rate: total > 0 ? Math.round((taken / total) * 100) : 0, date };
    });
  }, [doses, period]);

  const getMedName = (id: string) => medications.find(m => m.id === id)?.name || 'Unknown';

  // Calculate stats
  const totalTaken = doses.filter(d => d.status === 'taken').length;
  const totalMissed = doses.filter(d => d.status === 'missed').length;
  const totalSkipped = doses.filter(d => d.status === 'skipped').length;
  const avgRate = data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.rate, 0) / data.filter(d => d.rate > 0).length) : 0;
  const bestDay = data.length > 0 ? data.reduce((best, d) => d.rate > best.rate ? d : best, data[0]) : null;

  // Calculate streak (consecutive days with 100% adherence)
  const streak = useMemo(() => {
    let count = 0;
    const sorted = [...data].reverse();
    for (const day of sorted) {
      if (day.rate === 100) count++;
      else break;
    }
    return count;
  }, [data]);

  return (
    <div className="space-y-6 p-4 md:p-6 pb-24">
      <header className='flex justify-between items-center'>
        <div>
          <h1 className="text-3xl font-bold">Progress</h1>
          <p className="text-muted-foreground text-sm">Track your medication adherence journey</p>
        </div>
        <Tabs value={period} onValueChange={(v: any) => setPeriod(v)}>
          <TabsList><TabsTrigger value="week">Weekly</TabsTrigger><TabsTrigger value="month">Monthly</TabsTrigger></TabsList>
        </Tabs>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-xs font-medium text-green-700">Current Streak</span>
            </div>
            <p className="text-3xl font-bold text-green-800">{streak} <span className="text-sm font-normal">days</span></p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-4 w-4 text-blue-500" />
              <span className="text-xs font-medium text-blue-700">Avg. Adherence</span>
            </div>
            <p className="text-3xl font-bold text-blue-800">{avgRate}<span className="text-sm font-normal">%</span></p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-100">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Award className="h-4 w-4 text-purple-500" />
              <span className="text-xs font-medium text-purple-700">Total Taken</span>
            </div>
            <p className="text-3xl font-bold text-purple-800">{totalTaken}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-100">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-amber-500" />
              <span className="text-xs font-medium text-amber-700">Best Day</span>
            </div>
            <p className="text-3xl font-bold text-amber-800">{bestDay?.rate || 0}<span className="text-sm font-normal">%</span></p>
            <p className="text-xs text-amber-600">{bestDay ? format(bestDay.date, 'EEE, MMM d') : 'N/A'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Adherence Chart */}
      <Card>
        <CardHeader><CardTitle>{period === 'week' ? 'Weekly Trend' : 'Monthly Adherence'}</CardTitle><CardDescription>Adherence percentage over time.</CardDescription></CardHeader>
        <CardContent className="h-64">
          <div className="flex items-end gap-1 h-full w-full pt-4">
            {data.map((entry, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-xs text-muted-foreground">{entry.rate}%</span>
                <div
                  className="w-full rounded-t-sm transition-all"
                  style={{
                    height: `${Math.max(entry.rate, 2)}%`,
                    backgroundColor: entry.rate > 80 ? '#22c55e' : entry.rate > 50 ? '#eab308' : '#ef4444',
                  }}
                />
                <span className="text-xs text-muted-foreground">{entry.day}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Breakdown Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Dose Breakdown</CardTitle>
          <CardDescription>Summary of all recorded doses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <span className="text-sm font-medium">Taken</span>
              </div>
              <span className="text-sm font-bold">{totalTaken}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <span className="text-sm font-medium">Missed</span>
              </div>
              <span className="text-sm font-bold">{totalMissed}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-gray-400" />
                <span className="text-sm font-medium">Skipped</span>
              </div>
              <span className="text-sm font-bold">{totalSkipped}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Medication History Table */}
      <Card>
        <CardHeader><CardTitle>Medication History</CardTitle><CardDescription>Detailed log of recent doses.</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Medication</TableHead><TableHead>Time</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {doses.slice(-15).reverse().map(d => (
                <TableRow key={d.id} className="cursor-pointer hover:bg-muted/50"><TableCell className="font-medium">{getMedName(d.medicationId)}</TableCell><TableCell>{format(parseISO(d.scheduledTime), 'MMM d, p')}</TableCell><TableCell><Badge variant={d.status === 'taken' ? 'default' : d.status === 'missed' ? 'destructive' : 'outline'} className="capitalize">{d.status}</Badge></TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
