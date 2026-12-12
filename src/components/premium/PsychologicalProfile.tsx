import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useJournalEntries } from '@/hooks/useSupabaseData';
import { Brain, Heart, Shield, Sparkles, TrendingUp, Activity } from 'lucide-react';
import { differenceInCalendarDays } from 'date-fns';
import { useLanguage } from '@/context/LanguageContext';

interface MetricProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  description: string;
  tone: 'premium' | 'success' | 'gold' | 'reflect';
}

const Metric: React.FC<MetricProps> = ({ icon, label, value, description, tone }) => {
  const toneClasses: Record<string, string> = {
    premium: 'text-premium bg-premium/10',
    success: 'text-success bg-success/10',
    gold: 'text-gold bg-gold/10',
    reflect: 'text-reflect bg-reflect/10',
  };

  return (
    <div className="space-y-2 p-4 rounded-lg bg-premium-soft/20 border border-premium/10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${toneClasses[tone]}`}>
            {icon}
          </div>
          <span className="text-sm font-medium text-foreground">{label}</span>
        </div>
        <span className="text-sm font-semibold text-foreground">{Math.round(value)}%</span>
      </div>
      <Progress value={value} className="h-2" />
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
};

export const PsychologicalProfile: React.FC = () => {
  const { data: entries = [], isLoading } = useJournalEntries();
  const { language } = useLanguage();
  const bg = language === 'bg';
  const L = (en: string, b: string) => (bg ? b : en);
  const heading = L('Personal Insights & Trends', 'Лични наблюдения и тенденции');
  const notAssessment = L(
    'Simple summaries of what you wrote in your journal. They are not a validated psychological assessment and not a diagnosis.',
    'Прости обобщения на записаното в дневника ти. Не са валидирана психологическа оценка и не са диагноза.'
  );

  const profile = useMemo(() => {
    if (entries.length === 0) return null;

    const now = new Date();
    const last30 = entries.filter(
      (e) => differenceInCalendarDays(now, e.date) <= 30
    );
    const source = last30.length > 0 ? last30 : entries;

    // Consistency: % of last 30 days with at least one entry
    const uniqueDays = new Set(
      source.map((e) => e.date.toISOString().slice(0, 10))
    );
    const windowDays = Math.min(30, Math.max(7, differenceInCalendarDays(now, source[source.length - 1].date) + 1));
    const consistency = Math.min(100, (uniqueDays.size / windowDays) * 100);

    // Average ratings (1-10 -> %)
    const avg = (key: 'emotionalState' | 'confidenceLevel' | 'focusLevel') => {
      const vals = source.map((e) => e[key]).filter((v): v is number => typeof v === 'number');
      if (vals.length === 0) return 0;
      return (vals.reduce((a, b) => a + b, 0) / vals.length) * 10;
    };

    const emotional = avg('emotionalState');
    const confidence = avg('confidenceLevel');
    const focus = avg('focusLevel');

    // Resilience: ability to come back after a "hard" day or break
    let comebacks = 0;
    let hardDays = 0;
    const sorted = [...source].sort((a, b) => a.date.getTime() - b.date.getTime());
    for (let i = 0; i < sorted.length - 1; i++) {
      const cur = sorted[i];
      const next = sorted[i + 1];
      const isHard =
        (cur.feeling && ['frustrated', 'tired', 'sad', 'discouraged'].includes(cur.feeling)) ||
        (typeof cur.emotionalState === 'number' && cur.emotionalState <= 4);
      if (isHard) {
        hardDays++;
        const gap = differenceInCalendarDays(next.date, cur.date);
        const improved =
          (typeof next.emotionalState === 'number' &&
            typeof cur.emotionalState === 'number' &&
            next.emotionalState > cur.emotionalState) ||
          gap <= 3;
        if (improved) comebacks++;
      }
    }
    // Returns after a 3+ day break
    let returns = 0;
    for (let i = 1; i < sorted.length; i++) {
      if (differenceInCalendarDays(sorted[i].date, sorted[i - 1].date) >= 3) returns++;
    }
    const resilienceBase = hardDays > 0 ? (comebacks / hardDays) * 100 : 60;
    const resilience = Math.min(100, resilienceBase + Math.min(20, returns * 5));

    // Self-awareness: % entries with reflections / learning filled in
    const reflective = source.filter(
      (e) => (e.whatILearned && e.whatILearned.length > 10) || (e.personalReflections && e.personalReflections.length > 10)
    ).length;
    const selfAwareness = (reflective / source.length) * 100;

    return {
      consistency,
      emotional,
      confidence,
      focus,
      resilience,
      selfAwareness,
      sampleSize: source.length,
    };
  }, [entries]);

  if (isLoading) {
    return (
      <Card className="border-premium/15">
        <CardContent className="pt-6 text-center text-sm text-muted-foreground">
          {L('Loading...', 'Зареждане...')}
        </CardContent>
      </Card>
    );
  }

  if (!profile) {
    return (
      <Card className="border-premium/15 bg-gradient-to-br from-calm/30 to-background">
        <CardContent className="pt-6 text-center space-y-3">
          <Brain className="w-8 h-8 mx-auto text-premium/60" />
          <div>
            <h3 className="font-medium text-foreground">{heading}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {L('Add a few journal entries to see simple summaries of your own notes here.', 'Добави няколко записа в дневника и тук ще видиш кратки обобщения на собствените си бележки.')}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {notAssessment}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-premium/15 bg-gradient-to-br from-calm/30 to-background">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 text-reflect">
          <Brain className="w-4 h-4" />
          <span className="text-xs font-medium tracking-wide">{heading}</span>
        </div>
        <CardTitle className="text-base font-medium text-foreground">
          {L('What your recent entries show', 'Какво показват последните ти записи')}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {L(`Based on ${profile.sampleSize} recent journal entries.`, `На база последните ${profile.sampleSize} записа в дневника.`)} {notAssessment}
        </p>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-2">
        <Metric
          icon={<Activity className="w-4 h-4" />}
          label={L('Journal regularity', 'Редовност на записите')}
          value={profile.consistency}
          description={L('Share of recent days with at least one journal entry.', 'Каква част от последните дни имат поне един запис.')}
          tone="premium"
        />
        <Metric
          icon={<Shield className="w-4 h-4" />}
          label={L('After harder days (experimental)', 'След по-трудни дни (експериментално)')}
          value={profile.resilience}
          description={L('A rough estimate of how often a harder day or a break was followed by another entry. It does not measure resilience.', 'Груба оценка колко често след по-труден ден или пауза има следващ запис. Не измерва психическа устойчивост.')}
          tone="success"
        />
        <Metric
          icon={<Heart className="w-4 h-4" />}
          label={L('Mood ratings', 'Оценки на настроението')}
          value={profile.emotional}
          description={L('Average of the mood ratings you gave yourself, shown as a percent.', 'Средно от оценките, които си даваш за настроението, показано в проценти.')}
          tone="reflect"
        />
        <Metric
          icon={<Sparkles className="w-4 h-4" />}
          label={L('Confidence ratings', 'Оценки на увереността')}
          value={profile.confidence}
          description={L('Average of your own confidence ratings.', 'Средно от собствените ти оценки за увереност.')}
          tone="gold"
        />
        <Metric
          icon={<TrendingUp className="w-4 h-4" />}
          label={L('Focus ratings', 'Оценки на фокуса')}
          value={profile.focus}
          description={L('Average of your own focus ratings.', 'Средно от собствените ти оценки за фокус.')}
          tone="premium"
        />
        <Metric
          icon={<Brain className="w-4 h-4" />}
          label={L('Entries with a reflection', 'Записи с размисъл')}
          value={profile.selfAwareness}
          description={L('Share of entries where you wrote a reflection or what you learned.', 'Каква част от записите включват размисъл или извод от тренировката.')}
          tone="reflect"
        />

        <div className="sm:col-span-2 pt-2 border-t border-premium/10">
          <p className="text-xs text-center text-muted-foreground">
            {L('These numbers describe your notes, not you. They are not targets to reach.', 'Числата описват записките ти, не теб. Не са цел, която трябва да гониш.')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
