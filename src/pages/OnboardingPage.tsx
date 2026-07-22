import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pill, Bell, TrendingUp, CheckCircle2, ArrowRight, Shield, Zap } from 'lucide-react';

const STEPS = [
  {
    title: 'Never miss a dose',
    description: 'Setup your medication schedule and get timely reminders right on your phone.',
    icon: Bell,
    color: 'bg-blue-500',
    features: [
      'Customizable reminder schedules',
      'Snooze or skip when needed',
      'Smart notifications that adapt to you',
    ],
  },
  {
    title: 'Track your progress',
    description: 'Visualize your adherence and health journey with detailed reports and insights.',
    icon: TrendingUp,
    color: 'bg-green-500',
    features: [
      'Weekly & monthly adherence charts',
      'Streak tracking to stay motivated',
      'Detailed dose history logs',
    ],
  },
  {
    title: 'Learn & Grow',
    description: 'Access our health hub for disease library, articles, and symptom checking tools.',
    icon: Pill,
    color: 'bg-purple-500',
    features: [
      'Expert-written health articles',
      'Symptom checker for education',
      'Disease information library',
    ],
  },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem('onboarded', 'true');
      navigate('/');
    }
  };

  const StepIcon = STEPS[currentStep].icon;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-300 ${i === currentStep ? 'w-8 bg-primary' : 'w-2 bg-muted'}`} 
            />
          ))}
        </div>

        <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className={`mx-auto h-24 w-24 rounded-3xl flex items-center justify-center ${STEPS[currentStep].color} text-white shadow-xl`}>
            <StepIcon className="h-12 w-12" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">{STEPS[currentStep].title}</h1>
            <p className="text-muted-foreground px-4 leading-relaxed">
              {STEPS[currentStep].description}
            </p>
          </div>

          {/* Feature highlights */}
          <div className="space-y-3 pt-2">
            {STEPS[currentStep].features.map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-left bg-muted/50 rounded-lg px-4 py-3">
                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                <span className="text-sm font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8">
          <Button className="w-full py-6 text-lg rounded-2xl shadow-lg" onClick={handleNext}>
            {currentStep === STEPS.length - 1 ? 'Get Started' : 'Next'}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
          {currentStep < STEPS.length - 1 && (
            <Button variant="ghost" className="w-full mt-2 text-muted-foreground" onClick={() => navigate('/')}>
              Skip
            </Button>
          )}
        </div>

        {/* Trust indicators */}
        <div className="flex items-center justify-center gap-4 pt-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1"><Shield className="h-3.5 w-3.5" /> HIPAA Compliant</div>
          <div className="flex items-center gap-1"><Zap className="h-3.5 w-3.5" /> No ads, ever</div>
        </div>
      </div>
    </div>
  );
}
