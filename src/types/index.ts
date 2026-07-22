export type Frequency = 'daily' | 'specific_days' | 'custom';

export type DayOfWeek = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  unit: 'mg' | 'ml' | 'tablet' | 'g' | 'mcg';
  frequency: Frequency;
  days?: DayOfWeek[];
  times: string[];
  startDate: string;
  endDate?: string;
  reminders: boolean;
  color: string;
}

export type DoseStatus = 'pending' | 'taken' | 'snoozed' | 'skipped' | 'missed';

export interface Dose {
  id: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  unit: 'mg' | 'ml' | 'tablet' | 'g' | 'mcg';
  scheduledTime: string;
  status: DoseStatus;
  actualTime?: string;
}

export interface NotificationSettings {
  medicationReminders: boolean;
  healthTips: boolean;
  progressUpdates: boolean;
}

export interface PrivacySettings {
  profileVisible: boolean;
  activityVisible: boolean;
}


export interface UserProfile {
  id: string;
  username: string;
  name: string;
  email: string;
  bio: string;
  avatarUrl: string;
  theme: 'light' | 'dark' | 'system';
  snoozeDuration: 15 | 30 | 45;
  socialLinks: {
    twitter?: string;
    linkedin?: string;
    github?: string;
    website?: string;
  };
  notificationSettings: NotificationSettings;
  privacySettings: PrivacySettings;
}

export interface Disease {
    id: string;
    name: string;
    description: string;
    symptoms: string[];
}

export interface Symptom {
    id: string;
    name: string;
}

export interface HealthArticle {
    id: string;
    title: string;
    category: string;
    content: string;
    imageUrl: string;
    author: string;
    publishedDate: string;
}
