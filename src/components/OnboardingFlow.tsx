import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUpdateProfile } from '@/hooks/useSupabaseData';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export const ONBOARDING_CATEGORIES = [
  { value: 'advanced-novice', key: 'ob.cat.advancedNovice', level: 'consistency' },
  { value: 'junior', key: 'ob.cat.junior', level: 'refining' },
  { value: 'senior', key: 'ob.cat.senior', level: 'competing' },
  { value: 'adult', key: 'ob.cat.adult', level: 'consistency' },
  { value: 'other', key: 'ob.cat.other', level: 'consistency' },
] as const;
export function validOnboarding(name: string, age: string, category: string) {
  return name.trim().length >= 2 && age !== '' && Number.isInteger(Number(age)) && Number(age) >= 14 && Number(age) <= 99 && ONBOARDING_CATEGORIES.some(c => c.value === category);
}
export const OnboardingFlow: React.FC = () => {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [name, setName] = useState((user?.user_metadata?.name as string) || '');
  const [age, setAge] = useState('');
  const [category, setCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const complete = async () => {
    if (saving || !validOnboarding(name, age, category)) return;
    setSaving(true);
    try {
      await updateProfile.mutateAsync({ name: name.trim(), age: Number(age), skatingCategory: category,
        selfLevel: ONBOARDING_CATEGORIES.find(c => c.value === category)!.level,
        onboardingTraining: true, contextInvitationPending: true });
    } catch {
      toast({ title: t('ob.err.title'), description: t('ob.err.desc'), variant: 'destructive' });
    } finally { setSaving(false); }
  };
  return (
    <div className="authenticated-app min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-5 py-8 sm:px-8 sm:py-14 space-y-7">
        <p className="text-xs text-muted-foreground">SkateGoals · {t('ob.step')} 1 {t('ob.of')} 1</p>
        <header className="space-y-2"><h1 className="app-page-title">{t('ob.s1.title')}</h1><p className="text-sm text-muted-foreground">{t('ob.s1.sub')}</p></header>
        <div className="space-y-2"><Label htmlFor="ob-name">{t('ob.s1.name')}</Label><Input id="ob-name" value={name} onChange={e => setName(e.target.value)} maxLength={60} className="h-12 text-base" /></div>
        <div className="space-y-2"><Label htmlFor="ob-age">{t('ob.s1.age')}</Label><Input id="ob-age" type="number" inputMode="numeric" min={14} max={99} value={age} onChange={e => setAge(e.target.value)} className="h-12 text-base max-w-[120px]" /></div>
        <section className="space-y-3"><p className="text-sm font-medium">{t('ob.s2.category')}</p><div className="grid gap-2">{ONBOARDING_CATEGORIES.map(c => <button key={c.value} type="button" aria-pressed={category === c.value} onClick={() => setCategory(c.value)} className={cn('rink-choice min-h-12 px-4 text-left', category === c.value && 'rink-choice-on')}>{t(c.key)}</button>)}</div></section>
        <Button className="h-12 w-full text-base" onClick={complete} disabled={saving || !validOnboarding(name, age, category)}>{saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t('ob.saving')}</> : t('ob.finish')}</Button>
      </div>
    </div>
  );
};
