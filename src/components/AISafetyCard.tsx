import { useLanguage } from '@/context/LanguageContext';
import type { RiskLevel } from '../../supabase/functions/skating-coach/risk-level';

const link = 'underline';
const Emergency = () => <a className={link} href="tel:112">112</a>;
const ChildLine = () => <a className={link} href="tel:116111">116 111</a>;

/** Help guidance by risk and age. `adult` is true only for a known age of 18 or more; otherwise the minor guidance shows. */
export function AISafetyCard({ riskLevel = 'self_harm', adult = false }: { riskLevel?: RiskLevel; adult?: boolean }) {
  const { language } = useLanguage();
  const bg = language === 'bg';
  const food = riskLevel === 'food_body';
  return (
    <aside role="note" className="border-l-2 border-accent bg-muted p-4 text-sm leading-relaxed" data-testid="ai-safety-card">
      <p>
        {adult ? (food
          ? (bg ? 'Говори с лекар още днес и кажи на човек, на когото имаш доверие.' : 'Talk to a doctor today, and tell someone you trust.')
          : bg
            ? <>Ако си в опасност сега, звънни на <Emergency /> или на местния спешен номер. Кажи на човек, на когото имаш доверие, и потърси лекар или психолог.</>
            : <>If you are in danger now, call <Emergency /> or your local emergency number. Tell someone you trust, and reach out to a doctor or a mental health professional.</>)
          : food
            ? (bg
              ? <>Кажи на родител и лекар още днес. В България Националната телефонна линия за деца <ChildLine /> е безплатна и денонощна.</>
              : <>Tell a parent and a doctor today. In Bulgaria the National Child Helpline <ChildLine /> is free, day and night.</>)
            : bg
              ? <>Ако си в опасност сега, звънни на <Emergency /> или на местния спешен номер. Кажи на възрастен, на когото имаш доверие. В България Националната телефонна линия за деца <ChildLine /> е безплатна и денонощна.</>
              : <>If you are in danger now, call <Emergency /> or your local emergency number. Tell an adult you trust. In Bulgaria the National Child Helpline <ChildLine /> is free, day and night.</>}
      </p>
    </aside>
  );
}
