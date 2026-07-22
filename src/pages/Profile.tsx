import React, { useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Sun, LogOut, Bell, Shield, User, Camera, Edit2, Save, X, Lock, Eye, EyeOff } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';

// Zod schema for profile validation
const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  bio: z.string().max(160, 'Bio must not exceed 160 characters').optional(),
});

// Zod schema for password change validation
const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function Profile() {
  const { user, setUser } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = React.useState(false);

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      username: user?.username || '',
      email: user?.email || '',
      bio: user?.bio || '',
    },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  if (!user) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUser({ ...user, avatarUrl: reader.result as string });
        toast.success('Avatar updated');
      };
      reader.readAsDataURL(file);
    }
  };
  
  const onProfileSave = (values: z.infer<typeof profileSchema>) => {
    setUser({ ...user, ...values });
    setIsEditing(false);
    toast.success('Profile updated successfully');
  };

  const onPasswordSave = (values: z.infer<typeof passwordSchema>) => {
    console.log('Password change data:', values); // In a real app, you'd call an API here
    toast.success('Password changed successfully!');
    passwordForm.reset();
  };

  const memberSince = 'January 2024';

  return (
    <div className="space-y-6 p-4 md:p-6 pb-24">
      <header className="flex flex-col items-center text-center space-y-4">
        <div className="relative">
          <Avatar className="h-28 w-28 ring-4 ring-primary/20">
            <AvatarImage src={user.avatarUrl} />
            <AvatarFallback className="text-3xl">{user.name[0]}</AvatarFallback>
          </Avatar>
           <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <Button
              size="icon"
              variant="secondary"
              className="absolute bottom-0 right-0 h-8 w-8 rounded-full shadow-lg"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="h-4 w-4" />
            </Button>
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-muted-foreground">@{user.username}</p>
        </div>
      </header>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Public Profile</CardTitle>
              <CardDescription>
                This is how others will see you on the site.
                 {!isEditing && (
                    <Button variant="link" className="p-0 h-auto ml-2" onClick={() => setIsEditing(true)}>
                        <Edit2 className="mr-1 h-3 w-3" /> Edit
                    </Button>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                 <Form {...profileForm}>
                    <form onSubmit={profileForm.handleSubmit(onProfileSave)} className="space-y-4">
                      <FormField
                        control={profileForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Username</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                       <FormField
                        control={profileForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={profileForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input type="email" {...field} />
                            </FormControl>
                             <FormDescription>This will not be displayed publicly.</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={profileForm.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bio</FormLabel>
                            <FormControl>
                              <Textarea className="resize-none" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end gap-2">
                         <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                         <Button type="submit">Save</Button>
                      </div>
                    </form>
                </Form>
              ) : (
                <div className="space-y-4">
                    <div className="space-y-1">
                        <Label className="text-sm">Name</Label>
                        <p className="text-muted-foreground">{user.name}</p>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-sm">Username</Label>
                        <p className="text-muted-foreground">@{user.username}</p>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-sm">Email</Label>
                        <p className="text-muted-foreground">{user.email}</p>
                    </div>
                     <div className="space-y-1">
                        <Label className="text-sm">Bio</Label>
                        <p className="text-muted-foreground">{user.bio || "No bio provided."}</p>
                    </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Application Settings</CardTitle>
              <CardDescription>Manage your app preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    <h3 className="font-medium">General</h3>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="theme-select" className="flex items-center gap-2"><Sun className="h-4 w-4"/>Theme</Label>
                        <Select value={user.theme} onValueChange={(v: any) => { setUser({...user, theme: v}); toast.success(`Theme set to ${v}`); }}>
                        <SelectTrigger id="theme-select" className="w-32"><SelectValue/></SelectTrigger>
                        <SelectContent><SelectItem value="light">Light</SelectItem><SelectItem value="dark">Dark</SelectItem><SelectItem value="system">System</SelectItem></SelectContent>
                        </Select>
                    </div>
                </div>
                <Separator/>
                <div className="space-y-4">
                     <h3 className="font-medium">Notifications</h3>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="medication-reminders" className="flex items-center gap-2 cursor-pointer"><Bell className="h-4 w-4"/>Medication Reminders</Label>
                        <Switch id="medication-reminders" checked={user.notificationSettings.medicationReminders} onCheckedChange={(c) => setUser({...user, notificationSettings: {...user.notificationSettings, medicationReminders: c}})} />
                    </div>
                     <div className="flex items-center justify-between">
                        <Label htmlFor="health-tips" className="flex items-center gap-2 cursor-pointer"><Bell className="h-4 w-4"/>Health Tips</Label>
                        <Switch id="health-tips" checked={user.notificationSettings.healthTips} onCheckedChange={(c) => setUser({...user, notificationSettings: {...user.notificationSettings, healthTips: c}})} />
                    </div>
                     <div className="flex items-center justify-between">
                        <Label htmlFor="progress-updates" className="flex items-center gap-2 cursor-pointer"><Bell className="h-4 w-4"/>Progress Updates</Label>
                        <Switch id="progress-updates" checked={user.notificationSettings.progressUpdates} onCheckedChange={(c) => setUser({...user, notificationSettings: {...user.notificationSettings, progressUpdates: c}})} />
                    </div>
                </div>
                 <Separator/>
                 <div className="space-y-4">
                     <h3 className="font-medium">Privacy</h3>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="profile-visible" className="flex items-center gap-2 cursor-pointer"><Shield className="h-4 w-4"/>Profile visible to others</Label>
                        <Switch id="profile-visible" checked={user.privacySettings.profileVisible} onCheckedChange={(c) => setUser({...user, privacySettings: {...user.privacySettings, profileVisible: c}})} />
                    </div>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="activity-visible" className="flex items-center gap-2 cursor-pointer"><Shield className="h-4 w-4"/>Activity visible to others</Label>
                        <Switch id="activity-visible" checked={user.privacySettings.activityVisible} onCheckedChange={(c) => setUser({...user, privacySettings: {...user.privacySettings, activityVisible: c}})} />
                    </div>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Password & Security</CardTitle>
              <CardDescription>Change your password and manage security settings.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...passwordForm}>
                    <form onSubmit={passwordForm.handleSubmit(onPasswordSave)} className="space-y-4">
                      <FormField
                        control={passwordForm.control}
                        name="currentPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Password</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                       <FormField
                        control={passwordForm.control}
                        name="newPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>New Password</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={passwordForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm New Password</FormLabel>
                            <FormControl>
                              <Input type="password" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end">
                         <Button type="submit">Change Password</Button>
                      </div>
                    </form>
                </Form>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
      <div className="pt-4">
        <Button variant="destructive" className="w-full" onClick={() => { setUser(null); toast.info('Signed out'); }}><LogOut className="mr-2 h-4 w-4"/> Sign Out</Button>
      </div>
    </div>
  );
}
