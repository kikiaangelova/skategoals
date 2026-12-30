import React, { useMemo, useRef, useState } from 'react';
import { useJournal } from '@/context/JournalContext';
import { useLanguage } from '@/context/LanguageContext';
import { ON_ICE_ACTIVITIES, OFF_ICE_ACTIVITIES, TrainingActivity } from '@/types/journal';
import { Button } from '@/components/ui/button';
import { VoiceTextarea } from './VoiceInput';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Snowflake, Dumbbell, Brain, Check, Laugh, Smile, Meh, Frown, Angry, BatteryFull, BatteryMedium, BatteryLow } from 'lucide-react';
import { toast } from 'sonner';
import { showSkateTrail } from './rink/RinkArt';
import { celebrateMessage, sessionsThisWeek } from '@/lib/sessionCelebrate';
import { dayStreak } from '@/lib/rinkStats';
import { JUMP_TYPES, JUMP_LEVELS } from '@/types/journal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { changeJumpCount, EMPTY_JUMP, jumpLevelLabel, jumpSummary, validJumpCounts, type JumpCount } from '@/lib/trainingCapture';

const DURATIONS = [30, 45, 60, 90, 120];
const FEELINGS = [
  { value: 'great' as const, tone: 'tone-feel-1', key: 'a.tr.feel.great', Icon: Laugh },
  { value: 'good' as const, tone: 'tone-feel-2', key: 'a.tr.feel.good', Icon: Smile },
  { value: 'okay' as const, tone: 'tone-feel-3', key: 'a.tr.feel.okay', Icon: Meh },
  { value: 'tough' as const, tone: 'tone-feel-4', key: 'a.tr.feel.tough', Icon: Frown },
  { value: 'very_tough' as const, tone: 'tone-feel-5', key: 'a.tr.feel.very_tough', Icon: Angry },
];
const ENERGY = [
  { value: 'full' as const, key: 'a.tr.energy.full', Icon: BatteryFull },
  { value: 'normal' as const, key: 'a.tr.energy.normal', Icon: BatteryMedium },
  { value: 'tired' as const, key: 'a.tr.energy.tired', Icon: BatteryLow },
];

/** "пон, 10 ноем." in BG, "Mon, 10 Nov" in EN. */
export function formatSessionDate(date: Date, language: string): string {
  if (language === 'bg') {
    const days = ['нед', 'пон', 'вт', 'ср', 'чет', 'пет', 'съб'];
    const months = ['ян.', 'февр.', 'март', 'апр.', 'май', 'юни', 'юли', 'авг.', 'септ.', 'окт.', 'ноем.', 'дек.'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
  }
  return format(date, 'EEE, d MMM');
}

interface TrainingScreenProps {
  /** Called after the session is saved so the reflection step can open. */
  onSaved: () => void;
  /** Optional mental prep, never required before logging. */
  onOpenPrep?: () => void;
  firstTraining?: boolean;
}

/**
 * One training screen: type → what you worked on → duration → how it went → note.
 * Recent sessions live below; target: under 90 seconds, usable rink-side.
 */
export const TrainingScreen: React.FC<TrainingScreenProps> = ({ onSaved, onOpenPrep, firstTraining }) => {
  const { t, language } = useLanguage();
  const { addTrainingSessionAsync, trainingSessions, jumpAttempts = [] } = useJournal();

  const [type, setType] = useState<'on-ice' | 'off-ice'>('on-ice');
  const [selected, setSelected] = useState<string[]>([]);
  const [duration, setDuration] = useState(60);
  const [feeling, setFeeling] = useState<'great' | 'good' | 'okay' | 'tough' | 'very_tough' | null>(null);
  const [energy, setEnergy] = useState<'full' | 'normal' | 'tired' | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [jumps, setJumps] = useState<JumpCount[]>([{ ...EMPTY_JUMP }]);
  const [nerves, setNerves] = useState<number | null>(null);
  const pending = useRef<{ id: string; date: Date; } | null>(null);
  const bg = language === 'bg';
  const hasJumps = selected.includes('Jump technique') || selected.includes('Jump simulation');
  const updateJump = (index: number, patch: Partial<JumpCount>) => setJumps(prev => prev.map((j, i) => i === index ? { ...j, ...patch } : j));

  const options = type === 'on-ice' ? ON_ICE_ACTIVITIES : OFF_ICE_ACTIVITIES;

  const toggle = (name: string) =>
    setSelected((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));

  const switchType = (next: 'on-ice' | 'off-ice') => {
    setType(next);
    setSelected([]);
  };

  const canSave = selected.length > 0 && !saving && (!hasJumps || validJumpCounts(jumps));

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    pending.current ??= { id: crypto.randomUUID(), date: new Date() };
    // Per-activity minutes are not measured here, so we do not invent them.
    // totalDuration stays the only factual duration; 0 is a compatibility value.
    const activities: TrainingActivity[] = selected.map((name) => ({
      id: `${pending.current?.id ?? "training"}-${name}`,
      name,
      duration: 0,
      completed: true,
    }));
    try {
      await addTrainingSessionAsync({
        saveId: pending.current.id,
        date: pending.current.date,
        type,
        activities,
        jumps: hasJumps ? jumps : [],
        nerves: nerves ?? undefined,
        totalDuration: duration,
        notes: note.trim() || undefined,
        feeling: feeling || undefined,
        energy: energy || undefined,
      });
      // Only clear and move on once the row is really written.
      setSelected([]);
      setNote('');
      setFeeling(null);
      setEnergy(null);
      setNerves(null);
      setJumps([{ ...EMPTY_JUMP }]);
      pending.current = null;
      showSkateTrail();
      const dates = [...trainingSessions.map((x) => new Date(x.date)), new Date()];
      const msg = celebrateMessage(sessionsThisWeek(dates), dayStreak(dates.map((date) => ({ date }))).current, language === 'bg');
      toast.success(msg.title, { description: msg.sub, duration: 3500, className: 'rink-celebrate' });
      onSaved();
    } catch {
      toast.error(t('a.tr.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const recent = useMemo(() => trainingSessions.slice(0, 5), [trainingSessions]);

  return (
    <div className="app-sequence space-y-0">
      <header className="space-y-1">
        <h1 className="app-page-title">{t('a.tr.title')}</h1>
        <p className="app-page-subtitle">{firstTraining ? (bg ? 'Запиши последната си тренировка. Отнема около минута.' : 'Log your latest training session. It takes about a minute.') : t('a.tr.sub')}</p>
      </header>
      {onOpenPrep && (
        <button
          type="button"
          onClick={onOpenPrep}
          className="rink-card flex min-h-[56px] w-full items-center gap-3 px-4 text-left text-[15px] font-semibold text-foreground"
        >
          <Brain className="w-5 h-5 shrink-0 text-accent-ink" />
          {t('a.tr.prepOpen')}
        </button>
      )}

      {/* Type */}
      <section className="app-step space-y-3">
        <p className="app-section-label">{t('a.tr.type')}</p>
        <div className="grid grid-cols-2 gap-2">
          {([
            { id: 'on-ice' as const, label: t('a.tr.onIce'), Icon: Snowflake, tone: 'tone-onice' },
            { id: 'off-ice' as const, label: t('a.tr.offIce'), Icon: Dumbbell, tone: 'tone-office' },
          ]).map(({ id, label, Icon, tone }) => (
            <button
              key={id}
              type="button"
              onClick={() => switchType(id)}
              aria-pressed={type === id}
              data-tone=""
              className={cn(
                tone, 'rink-choice flex min-h-[56px] items-center justify-center gap-2.5 px-4',
                type === id && 'rink-choice-on'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* What you worked on */}
      <section className="app-step space-y-3">
        <div>
          <p className="app-section-label">{t('a.tr.what')}</p>
          <p className="text-xs text-muted-foreground/80">{t('a.tr.whatHint')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => {
            const on = selected.includes(o.name);
            return (
              <button
                key={o.name}
                type="button"
                onClick={() => toggle(o.name)}
                aria-pressed={on}
                className={cn('rink-choice flex items-center gap-2 px-4', on && 'rink-choice-on')}
              >
                {on && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                {t(`a.el.${o.name}`)}
              </button>
            );
          })}
        </div>
      </section>

      {hasJumps && <section className="app-step space-y-3" aria-label={bg ? 'Скокове по желание' : 'Optional jump details'}>
        <p className="app-section-label">{bg ? 'Скокове' : 'Jumps'} · {t('ob.optional')}</p>
        {jumps.map((j, index) => <div key={index} className="rink-card space-y-3 p-3">
          <div className="grid grid-cols-2 gap-2">
            <Select value={j.jumpType} onValueChange={v => updateJump(index, { jumpType: v as JumpCount['jumpType'] })}><SelectTrigger aria-label={`${bg ? 'Скок' : 'Jump'} ${index + 1}`} className="h-12"><SelectValue /></SelectTrigger><SelectContent>{JUMP_TYPES.map(x => <SelectItem key={x.type} value={x.type}>{t(`jump.${x.type}`)}</SelectItem>)}</SelectContent></Select>
            <Select value={j.level} onValueChange={v => updateJump(index, { level: v as JumpCount['level'] })}><SelectTrigger aria-label={`${bg ? 'Ниво' : 'Rotation'} ${index + 1}`} className="h-12"><SelectValue /></SelectTrigger><SelectContent>{JUMP_LEVELS.map(x => <SelectItem key={x.level} value={x.level}>{jumpLevelLabel(x.level, bg)}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="grid grid-cols-2 gap-3">{(['attempts', 'clean'] as const).map(field => {
            const label = field === 'attempts' ? (bg ? 'Опити' : 'Attempts') : (bg ? 'Чисти' : 'Clean');
            return <div key={field}><p className="text-sm font-medium">{label}</p><div className="flex items-center justify-between gap-1">
              <Button variant="outline" className="h-11 w-11 p-0" aria-label={`${bg ? 'Намали' : 'Decrease'} ${label} ${index + 1}`} disabled={j[field] === 0} onClick={() => updateJump(index, changeJumpCount(j, field, -1))}>−</Button>
              <output aria-label={`${label} ${index + 1}`} className="text-base font-bold tabular-nums">{j[field]}</output>
              <Button variant="outline" className="h-11 w-11 p-0" aria-label={`${bg ? 'Увеличи' : 'Increase'} ${label} ${index + 1}`} disabled={j[field] >= (field === 'attempts' ? 50 : j.attempts)} onClick={() => updateJump(index, changeJumpCount(j, field, 1))}>+</Button>
            </div></div>;
          })}</div>
          {jumps.length > 1 && <Button variant="ghost" className="h-11" onClick={() => setJumps(prev => prev.filter((_, i) => i !== index))}>{bg ? 'Премахни скока' : 'Remove jump'}</Button>}
        </div>)}
        <Button variant="outline" className="h-11" disabled={jumps.length >= 24} onClick={() => setJumps(prev => [...prev, { ...EMPTY_JUMP }])}>{bg ? 'Добави още един скок' : 'Add another jump'}</Button>
        {!validJumpCounts(jumps) && <p role="alert" className="text-sm text-destructive">{bg ? 'Максимум 50 опита за един и същ скок и ниво.' : 'Up to 50 attempts for the same jump and rotation.'}</p>}
      </section>}

      {/* Duration */}
      <section className="app-step space-y-3">
        <p className="app-section-label">{t('a.tr.duration')}</p>
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDuration(d)}
              aria-pressed={duration === d}
                className={cn(
                  'rink-choice min-w-[80px] px-3',
                  duration === d && 'rink-choice-on'
                )}
            >
              {d} {t('a.tr.min')}
            </button>
          ))}
        </div>
      </section>

      {/* How it went */}
      <section className="app-step space-y-3">
        <p className="app-section-label">{t('a.tr.how')}</p>
        <div className="grid grid-cols-5 gap-2">
          {FEELINGS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFeeling(f.value)}
              aria-pressed={feeling === f.value}
                data-tone=""
                className={cn(
                  f.tone, 'rink-choice flex min-h-[72px] flex-col items-center justify-center gap-1 px-1 py-2 text-[13px] font-semibold leading-tight text-center',
                  feeling === f.value && 'rink-choice-on'
                )}
            >
              <f.Icon className="w-5 h-5" aria-hidden="true" />
              {t(f.key)}
            </button>
          ))}
        </div>
      </section>

      {/* Energy */}
      <section className="app-step space-y-3">
        <p className="app-section-label">{t('a.tr.energy')}</p>
        <div className="grid grid-cols-3 gap-2">
          {ENERGY.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setEnergy(f.value)}
              aria-pressed={energy === f.value}
                className={cn(
                  'rink-choice flex min-h-[72px] flex-col items-center justify-center gap-1 px-1 py-2 text-[13px] font-semibold leading-tight text-center',
                  energy === f.value && 'rink-choice-on'
                )}
            >
              <f.Icon className="w-5 h-5" aria-hidden="true" />
              {t(f.key)}
            </button>
          ))}
        </div>
      </section>

      <section className="app-step space-y-3">
        <p className="app-section-label">{bg ? 'Нерви' : 'Nerves'} · {t('ob.optional')}</p>
        <div className="grid grid-cols-5 gap-2" role="group" aria-label={bg ? 'Нерви' : 'Nerves'}>{Array.from({ length: 10 }, (_, i) => i + 1).map(n => <button key={n} type="button" aria-label={`${bg ? 'Нерви' : 'Nerves'} ${n}/10`} aria-pressed={nerves === n} onClick={() => setNerves(nerves === n ? null : n)} className={cn('rink-choice min-h-11', nerves === n && 'rink-choice-on')}>{n}</button>)}</div>
      </section>
      {/* Note */}
      <section className="app-step">
        <VoiceTextarea
          label={t('a.tr.note')}
          value={note}
          onChange={setNote}
          placeholder={t('a.tr.notePh')}
          rows={3}
          hint
        />
      </section>

      {/* Primary action */}
      <section className="app-step space-y-2">
        <Button
          onClick={handleSave}
          disabled={!canSave}
          className="w-full h-14 text-base font-semibold"
        >
          {saving ? t('a.tr.saving') : t('a.tr.save')}
        </Button>
        <p className="text-xs text-muted-foreground text-center">
          {selected.length === 0 ? t('a.tr.needType') : t('a.tr.saveHint')}
        </p>
      </section>

      {/* History */}
      <section className="space-y-3 pt-2 border-t border-border/60">
        <p className="app-section-label pt-5">
          {t('a.tr.history')}
        </p>
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('a.tr.historyEmpty')}</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {recent.map((s) => (
              <li key={s.id} className="py-3 flex items-start gap-3">
                <span className="mt-0.5 w-8 h-8 rounded-md bg-accent/12 text-accent-ink flex items-center justify-center flex-shrink-0">
                  {s.type === 'on-ice' ? <Snowflake className="w-4 h-4" /> : <Dumbbell className="w-4 h-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    {s.type === 'on-ice' ? t('a.tr.onIce') : t('a.tr.offIce')} · {s.totalDuration} {t('a.tr.min')}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {s.activities.map((a) => t(`a.el.${a.name}`)).join(' · ')}
                  </p>
                  {jumpSummary(jumpAttempts.filter(j => j.trainingSessionId === s.id)).map(j => <p key={`${j.level}:${j.jumpType}`} className="text-xs text-muted-foreground">{jumpLevelLabel(j.level, bg)} {bg ? t(`jump.${j.jumpType}`).toLocaleLowerCase('bg') : t(`jump.${j.jumpType}`)} {j.clean}/{j.attempts}</p>)}
                  {s.nerves != null && <p className="text-xs text-muted-foreground">{bg ? 'Нерви' : 'Nerves'} {s.nerves}/10</p>}
                </div>
                <span className="text-xs text-muted-foreground flex-shrink-0">{formatSessionDate(s.date, language)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export const SavedTick: React.FC = () => <Check className="w-4 h-4" />;
