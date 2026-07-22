import { Medication, Dose, UserProfile, HealthArticle, Disease, Symptom } from '@/types';
import { format, subDays, addDays } from 'date-fns';

export const MOCK_USER: UserProfile = {
  id: 'user-1',
  username: 'alexdoe',
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  bio: 'Health enthusiast and medication management advocate. Passionate about staying on top of my health journey and helping others do the same.',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex.doe@example.com',
  theme: 'light',
  snoozeDuration: 15,
  socialLinks: {
    twitter: 'https://twitter.com/alexdoe',
    linkedin: 'https://linkedin.com/in/alexdoe',
    github: 'https://github.com/alexdoe',
    website: 'https://alexdoe.health',
  },
  notificationSettings: {
    medicationReminders: true,
    healthTips: true,
    progressUpdates: false,
  },
  privacySettings: {
    profileVisible: true,
    activityVisible: true,
  },
};

export const MOCK_MEDICATIONS: Medication[] = [
  {
    id: 'med-1',
    name: 'Lisinopril',
    dosage: '10',
    unit: 'mg',
    frequency: 'daily',
    times: ['08:00'],
    startDate: format(subDays(new Date(), 90), "yyyy-MM-dd'T'HH:mm:ssxxx"),
    reminders: true,
    color: '#3b82f6',
  },
  {
    id: 'med-2',
    name: 'Metformin',
    dosage: '500',
    unit: 'mg',
    frequency: 'daily',
    times: ['08:00', '20:00'],
    startDate: format(subDays(new Date(), 60), "yyyy-MM-dd'T'HH:mm:ssxxx"),
    reminders: true,
    color: '#22c55e',
  },
  {
    id: 'med-3',
    name: 'Atorvastatin',
    dosage: '20',
    unit: 'mg',
    frequency: 'daily',
    times: ['21:00'],
    startDate: format(subDays(new Date(), 120), "yyyy-MM-dd'T'HH:mm:ssxxx"),
    reminders: true,
    color: '#a855f7',
  },
  {
    id: 'med-4',
    name: 'Omeprazole',
    dosage: '20',
    unit: 'mg',
    frequency: 'daily',
    times: ['07:30'],
    startDate: format(subDays(new Date(), 30), "yyyy-MM-dd'T'HH:mm:ssxxx"),
    endDate: format(addDays(new Date(), 15), "yyyy-MM-dd'T'HH:mm:ssxxx"),
    reminders: true,
    color: '#f97316',
  },
  {
    id: 'med-5',
    name: 'Vitamin D3',
    dosage: '2000',
    unit: 'mcg',
    frequency: 'daily',
    times: ['09:00'],
    startDate: format(subDays(new Date(), 45), "yyyy-MM-dd'T'HH:mm:ssxxx"),
    reminders: false,
    color: '#eab308',
  },
];

function makeDoseId(medId: string, date: Date, time: string): string {
  return `${medId}-${format(date, 'yyyy-MM-dd')}-${time}`;
}

function createDose(
  med: Medication,
  date: Date,
  time: string,
  status: 'taken' | 'missed' | 'pending' | 'snoozed' | 'skipped'
): Dose {
  const [h, m] = time.split(':').map(Number);
  const scheduled = new Date(date);
  scheduled.setHours(h, m, 0, 0);
  return {
    id: makeDoseId(med.id, date, time),
    medicationId: med.id,
    medicationName: med.name,
    dosage: med.dosage,
    unit: med.unit,
    scheduledTime: format(scheduled, "yyyy-MM-dd'T'HH:mm:ssxxx"),
    status,
    actualTime: status === 'taken' ? format(scheduled, "yyyy-MM-dd'T'HH:mm:ssxxx") : undefined,
  };
}

export const MOCK_DOSES: Dose[] = (() => {
  const doses: Dose[] = [];
  const today = new Date();

  // Past 6 days - mostly taken, a few missed/skipped
  for (let d = 6; d >= 1; d--) {
    const date = subDays(today, d);
    MOCK_MEDICATIONS.forEach(med => {
      med.times.forEach(time => {
        const rand = Math.random();
        let status: 'taken' | 'missed' | 'skipped' = 'taken';
        if (rand > 0.92) status = 'missed';
        else if (rand > 0.87) status = 'skipped';
        doses.push(createDose(med, date, time, status));
      });
    });
  }

  // Today's doses - mix of taken, pending, and one missed
  const morningMeds = MOCK_MEDICATIONS.filter(m => m.times.some(t => parseInt(t) < 12));
  const eveningMeds = MOCK_MEDICATIONS.filter(m => m.times.some(t => parseInt(t) >= 12));

  morningMeds.forEach(med => {
    const morningTimes = med.times.filter(t => parseInt(t) < 12);
    morningTimes.forEach(time => {
      const hour = parseInt(time);
      const scheduledTime = new Date(today);
      scheduledTime.setHours(hour, parseInt(time.split(':')[1]), 0, 0);
      const isPast = scheduledTime < new Date();
      doses.push(createDose(med, today, time, isPast ? 'taken' : 'pending'));
    });
  });

  eveningMeds.forEach(med => {
    const eveningTimes = med.times.filter(t => parseInt(t) >= 12);
    eveningTimes.forEach(time => {
      const hour = parseInt(time);
      const scheduledTime = new Date(today);
      scheduledTime.setHours(hour, parseInt(time.split(':')[1]), 0, 0);
      const isPast = scheduledTime < new Date();
      if (isPast) {
        if (med.id === 'med-4') {
          doses.push(createDose(med, today, time, 'missed'));
        } else {
          doses.push(createDose(med, today, time, 'taken'));
        }
      } else {
        doses.push(createDose(med, today, time, 'pending'));
      }
    });
  });

  // Add one snoozed dose for demo
  const pendingMetformin = doses.find(d => d.status === 'pending' && d.medicationId === 'med-2' && d.scheduledTime.startsWith(format(today, 'yyyy-MM-dd')));
  if (pendingMetformin) {
    pendingMetformin.status = 'snoozed';
    const snoozed = new Date();
    snoozed.setMinutes(snoozed.getMinutes() + 15);
    pendingMetformin.scheduledTime = format(snoozed, "yyyy-MM-dd'T'HH:mm:ssxxx");
  }

  return doses;
})();

export const MOCK_DISEASES: Disease[] = [
  {
    id: 'dis-1',
    name: 'Hypertension',
    description: 'A condition in which blood pressure is consistently elevated above 130/80 mmHg, increasing risk of heart disease and stroke.',
    symptoms: ['Headache', 'Dizziness', 'Shortness of Breath', 'Chest Pain'],
  },
  {
    id: 'dis-2',
    name: 'Type 2 Diabetes',
    description: 'A chronic condition affecting how the body processes blood sugar (glucose). The body becomes resistant to insulin or does not produce enough.',
    symptoms: ['Frequent Urination', 'Increased Thirst', 'Fatigue', 'Blurred Vision', 'Slow Healing'],
  },
  {
    id: 'dis-3',
    name: 'High Cholesterol',
    description: 'Having too much LDL (bad) cholesterol in the blood, which can build up in arteries and lead to cardiovascular disease.',
    symptoms: ['Chest Pain', 'Numbness', 'Fatigue'],
  },
  {
    id: 'dis-4',
    name: 'GERD (Acid Reflux)',
    description: 'Gastroesophageal reflux disease occurs when stomach acid frequently flows back into the tube between your mouth and stomach.',
    symptoms: ['Heartburn', 'Nausea', 'Difficulty Swallowing', 'Chest Pain'],
  },
  {
    id: 'dis-5',
    name: 'Asthma',
    description: 'A condition in which your airways narrow and swell and produce extra mucus, making breathing difficult.',
    symptoms: ['Shortness of Breath', 'Wheezing', 'Chest Tightness', 'Coughing'],
  },
  {
    id: 'dis-6',
    name: 'Migraine',
    description: 'A neurological condition causing intense, debilitating headaches often accompanied by nausea and sensitivity to light and sound.',
    symptoms: ['Headache', 'Nausea', 'Sensitivity to Light', 'Visual Disturbances'],
  },
  {
    id: 'dis-7',
    name: 'Hypothyroidism',
    description: 'A condition where the thyroid gland does not produce enough thyroid hormones, slowing the body metabolism.',
    symptoms: ['Fatigue', 'Weight Gain', 'Sensitivity to Cold', 'Dry Skin'],
  },
];

export const MOCK_SYMPTOMS: Symptom[] = [
  { id: 'sym-1', name: 'Headache' },
  { id: 'sym-2', name: 'Fatigue' },
  { id: 'sym-3', name: 'Nausea' },
  { id: 'sym-4', name: 'Dizziness' },
  { id: 'sym-5', name: 'Shortness of Breath' },
  { id: 'sym-6', name: 'Chest Pain' },
  { id: 'sym-7', name: 'Blurred Vision' },
  { id: 'sym-8', name: 'Frequent Urination' },
  { id: 'sym-9', name: 'Increased Thirst' },
  { id: 'sym-10', name: 'Heartburn' },
  { id: 'sym-11', name: 'Wheezing' },
  { id: 'sym-12', name: 'Coughing' },
  { id: 'sym-13', name: 'Weight Gain' },
  { id: 'sym-14', name: 'Dry Skin' },
  { id: 'sym-15', name: 'Sensitivity to Cold' },
  { id: 'sym-16', name: 'Chest Tightness' },
  { id: 'sym-17', name: 'Numbness' },
  { id: 'sym-18', name: 'Slow Healing' },
];

export const MOCK_ARTICLES: HealthArticle[] = [
  {
    id: 'art-1',
    title: '10 Tips for Managing Blood Pressure Naturally',
    category: 'Heart Health',
    content: 'Managing blood pressure naturally involves lifestyle changes that can significantly reduce your risk. Regular exercise, a diet rich in fruits and vegetables, reducing sodium intake, limiting alcohol, managing stress through meditation, and maintaining a healthy weight are all proven strategies.',
    imageUrl: 'https://images.unsplash.com/photo-1505758310365-abb0010b3c12?w=600&h=400&fit=crop',
    author: 'Dr. Sarah Mitchell',
    publishedDate: format(subDays(new Date(), 3), 'yyyy-MM-dd'),
  },
  {
    id: 'art-2',
    title: 'Understanding Your Diabetes Medications',
    category: 'Diabetes Care',
    content: 'Metformin remains the first-line treatment for Type 2 diabetes. It works by reducing glucose production in the liver and improving insulin sensitivity. Understanding how each medication works can help you stay compliant and manage side effects effectively.',
    imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&h=400&fit=crop',
    author: 'Dr. James Park',
    publishedDate: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
  },
  {
    id: 'art-3',
    title: 'The Importance of Medication Adherence',
    category: 'Wellness',
    content: 'Taking medications as prescribed is crucial for effective treatment. Studies show that nearly 50% of patients do not take their medications as directed. Poor adherence can lead to worsening conditions, hospitalizations, and increased healthcare costs.',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&h=400&fit=crop',
    author: 'Dr. Emily Chen',
    publishedDate: format(subDays(new Date(), 12), 'yyyy-MM-dd'),
  },
  {
    id: 'art-4',
    title: 'Cholesterol: What Your Numbers Mean',
    category: 'Heart Health',
    content: 'Total cholesterol, LDL, HDL, and triglycerides each tell a different story about your cardiovascular health. Learn what the numbers mean, when statins like Atorvastatin are recommended, and lifestyle changes that can improve your lipid profile.',
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=600&h=400&fit=crop',
    author: 'Dr. Michael Torres',
    publishedDate: format(subDays(new Date(), 18), 'yyyy-MM-dd'),
  },
  {
    id: 'art-5',
    title: 'Vitamin D: The Sunshine Vitamin You Might Be Missing',
    category: 'Nutrition',
    content: 'Vitamin D deficiency affects over 1 billion people worldwide. It plays a vital role in bone health, immune function, and mood regulation. Learn about the recommended daily intake, food sources, and when supplementation is necessary.',
    imageUrl: 'https://images.unsplash.com/photo-1505576399279-0d06b8864828?w=600&h=400&fit=crop',
    author: 'Dr. Lisa Nguyen',
    publishedDate: format(subDays(new Date(), 25), 'yyyy-MM-dd'),
  },
  {
    id: 'art-6',
    title: 'Managing Acid Reflux: Beyond Medication',
    category: 'Digestive Health',
    content: 'While proton pump inhibitors like Omeprazole are effective for GERD, lifestyle modifications can provide lasting relief. Elevating your head during sleep, avoiding trigger foods, eating smaller meals, and not lying down after eating are key strategies.',
    imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&h=400&fit=crop',
    author: 'Dr. Robert Kim',
    publishedDate: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
  },
];
