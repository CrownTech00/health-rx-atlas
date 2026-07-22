import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Search, BookOpen, Stethoscope, Newspaper, ChevronRight, Share2, Info, Clock, User, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';

export default function HealthHub() {
  const { diseases, symptoms, healthArticles } = useApp();
  const [search, setSearch] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  const filteredDiseases = useMemo(() => diseases.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.description.toLowerCase().includes(search.toLowerCase())), [search, diseases]);

  return (
    <div className="space-y-6 p-4 md:p-6 pb-24">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Health Hub</h1>
        <p className="text-muted-foreground">Expert advice and tools for your health journey.</p>
      </header>
      <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"/><Input placeholder="Search health topics..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)}/></div>
      <Tabs defaultValue="articles" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="articles"><Newspaper className="mr-2 h-4 w-4 hidden sm:inline"/>Blog</TabsTrigger>
          <TabsTrigger value="diseases"><BookOpen className="mr-2 h-4 w-4 hidden sm:inline"/>Library</TabsTrigger>
          <TabsTrigger value="symptoms"><Stethoscope className="mr-2 h-4 w-4 hidden sm:inline"/>Symptom</TabsTrigger>
          <TabsTrigger value="learn"><Info className="mr-2 h-4 w-4 hidden sm:inline"/>Learning</TabsTrigger>
        </TabsList>
        
        <TabsContent value="articles" className="pt-6 space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {healthArticles.map(a => (
              <Card key={a.id} className="overflow-hidden group">
                <img src={a.imageUrl} alt={a.title} className="h-40 w-full object-cover transition-transform group-hover:scale-105" />
                <CardHeader>
                  <div className='flex justify-between items-center'>
                    <Badge variant="secondary" className="text-xs">{a.category}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => toast.success('Link copied!')}><Share2 className="h-4 w-4"/></Button>
                  </div>
                  <CardTitle className='group-hover:text-primary transition-colors text-lg'>{a.title}</CardTitle>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><User className="h-3 w-3" />{a.author}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{format(parseISO(a.publishedDate), 'MMM d')}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{a.content}</p>
                  <Button variant="link" className="p-0 h-auto font-semibold">Read Full Article <ChevronRight className="h-4 w-4 ml-1"/></Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="diseases" className="pt-6 space-y-4">
          {filteredDiseases.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p>No diseases found matching your search.</p>
            </div>
          )}
          {filteredDiseases.map(d => (
            <Card key={d.id} className='hover:bg-muted/50 cursor-pointer transition-colors'>
              <CardHeader className='flex flex-row items-center justify-between'>
                <div className='space-y-1'>
                  <CardTitle>{d.name}</CardTitle>
                  <CardDescription>{d.description}</CardDescription>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {d.symptoms.slice(0, 3).map((s, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                    ))}
                    {d.symptoms.length > 3 && (
                      <Badge variant="outline" className="text-xs">+{d.symptoms.length - 3} more</Badge>
                    )}
                  </div>
                </div>
                <ChevronRight className='h-5 w-5 text-muted-foreground flex-shrink-0'/>
              </CardHeader>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="symptoms" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle>Symptom Checker</CardTitle>
              <CardDescription>Select symptoms to receive an educational interpretation. This tool is for informational purposes only.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                {symptoms.map(s => (
                  <div key={s.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <Checkbox id={s.id} onCheckedChange={(c) => setSelectedSymptoms(prev => c ? [...prev, s.id] : prev.filter(x => x !== s.id))} checked={selectedSymptoms.includes(s.id)}/>
                    <label htmlFor={s.id} className="text-sm font-medium leading-none cursor-pointer">{s.name}</label>
                  </div>
                ))}
              </div>
              {selectedSymptoms.length > 0 && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                  <p className="text-sm text-blue-700"><strong>{selectedSymptoms.length}</strong> symptom{selectedSymptoms.length > 1 ? 's' : ''} selected</p>
                </div>
              )}
              <Button onClick={() => { if (selectedSymptoms.length === 0) toast.error("Please select at least one symptom."); else toast.info("Check complete. This is not a diagnosis. Please consult a doctor."); }} className="w-full py-6 text-lg">Check Symptoms</Button>
              <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground justify-center">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>This is not a medical diagnosis. Always consult a healthcare professional.</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="learn" className="pt-6">
          <Tabs defaultValue="taking" className='w-full border rounded-xl overflow-hidden'>
            <TabsList className='w-full justify-start rounded-none border-b bg-muted/30'><TabsTrigger value="taking">How to Take</TabsTrigger><TabsTrigger value="side">Side Effects</TabsTrigger><TabsTrigger value="storage">Storage</TabsTrigger><TabsTrigger value="interactions">Interactions</TabsTrigger></TabsList>
            <div className='p-6'>
              <TabsContent value="taking" className='mt-0 space-y-3'>
                <h4 className='font-bold text-lg'>General Guidelines</h4>
                <p className='text-muted-foreground'>Always take medication with a full glass of water unless otherwise directed. Maintain a consistent schedule for the best results.</p>
                <Separator />
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Take at the same time every day to build a habit</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Some medications work best on an empty stomach — check labels</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Never double up on doses if you miss one</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Keep a medication log to track how you feel</li>
                </ul>
              </TabsContent>
              <TabsContent value="side" className='mt-0 space-y-3'>
                <h4 className='font-bold text-lg'>Common Side Effects</h4>
                <p className='text-muted-foreground'>Be aware of nausea, dizziness, or mild fatigue. If symptoms persist or worsen, contact your healthcare provider immediately.</p>
                <Separator />
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" /> Nausea and stomach upset — try taking with food</li>
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" /> Drowsiness — avoid driving until you know how it affects you</li>
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" /> Dry mouth — stay hydrated and chew sugar-free gum</li>
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" /> If you experience severe reactions, seek emergency care</li>
                </ul>
              </TabsContent>
              <TabsContent value="storage" className='mt-0 space-y-3'>
                <h4 className='font-bold text-lg'>Proper Storage</h4>
                <p className='text-muted-foreground'>Keep in a cool, dry place away from direct sunlight. Ensure containers are tightly closed and out of reach of children.</p>
                <Separator />
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Store at room temperature (68-77°F / 20-25°C)</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Avoid bathroom storage due to humidity</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Check expiration dates regularly</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" /> Some medications require refrigeration — check labels</li>
                </ul>
              </TabsContent>
              <TabsContent value="interactions" className='mt-0 space-y-3'>
                <h4 className='font-bold text-lg'>Drug Interactions</h4>
                <p className='text-muted-foreground'>Always inform your doctor and pharmacist about all medications, supplements, and vitamins you are taking.</p>
                <Separator />
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" /> Grapefruit can interact with statins and blood pressure meds</li>
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" /> Alcohol may amplify side effects of many medications</li>
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" /> Over-the-counter drugs can interact with prescriptions</li>
                  <li className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" /> Herbal supplements like St. John's Wort affect many drugs</li>
                </ul>
              </TabsContent>
            </div>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}
