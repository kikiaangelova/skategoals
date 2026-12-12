import React, { useEffect, useState } from 'react';
import { Seo } from '@/components/Seo';
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import { LocaleLink as Link } from '@/components/LocaleLink';
import { useLanguage } from '@/context/LanguageContext';
import { DRAFT_LABEL, LEGAL_DRAFTS, type DraftLang } from '@/lib/legalDrafts';

const UI = {
  bg: {
    title: 'Правни документи и документи за безопасност',
    intro: 'Осем работни текста, подготвени за преглед от юрист. Не са действащи условия, не са приети от никого и приемането им не се изисква. Действащото обяснение за поверителността е на страница',
    privacy: 'Поверителност',
    notice: 'Тези текстове не са в сила. Местата, отбелязани с [ЗА УТОЧНЯВАНЕ], чакат факти и решение от юрист.',
    contents: 'Съдържание',
    open: 'Остава да се уточни',
    langLabel: 'Език на документите',
  },
  en: {
    title: 'Legal and safety documents',
    intro: 'Eight working texts prepared for review by a lawyer. They are not terms in effect, nobody has accepted them and accepting them is not required. The privacy explanation currently in effect is on the page',
    privacy: 'Privacy',
    notice: 'These texts are not in force. Places marked [TO BE CONFIRMED] are waiting for facts and a decision from a lawyer.',
    contents: 'Contents',
    open: 'Still to be confirmed',
    langLabel: 'Document language',
  },
} as const;

const LegalDrafts: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { language } = useLanguage();
  const [lang, setLang] = useState<DraftLang>(language === 'bg' ? 'bg' : 'en');
  const t = UI[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-background">
        <Navbar isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode(!isDarkMode)} />
        <Seo
          title={`${DRAFT_LABEL[lang]}. SkateGoals`}
          description={t.notice}
          path="/legal-drafts"
          noindex
        />

        <main className="px-5 md:px-12 pt-24 pb-20">
          <div className="max-w-2xl mx-auto" lang={lang}>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-destructive mb-3">
              {DRAFT_LABEL.bg} / {DRAFT_LABEL.en}
            </p>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4 leading-[1.05] break-words">
              {t.title}
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed mb-6">
              {t.intro}{' '}
              <Link to="/privacy" className="text-primary underline underline-offset-4">{t.privacy}</Link>.
            </p>

            <div role="group" aria-label={t.langLabel} className="flex gap-2 mb-6">
              {(['bg', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`min-h-[44px] px-5 text-sm font-semibold border transition-colors ${
                    lang === code
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-transparent text-foreground border-border hover:border-primary'
                  }`}
                >
                  {code === 'bg' ? 'Български' : 'English'}
                </button>
              ))}
            </div>

            <p role="note" className="border-l-2 border-destructive pl-4 py-1 text-sm text-foreground leading-relaxed mb-10">
              {t.notice}
            </p>

            <nav aria-label={t.contents} className="mb-12">
              <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-3">{t.contents}</h2>
              <ol className="border-t border-border/60">
                {LEGAL_DRAFTS.map((doc, i) => (
                  <li key={doc.id} className="border-b border-border/60">
                    <a href={`#${doc.id}`} className="flex items-center gap-3 min-h-[44px] py-2 text-sm text-foreground hover:text-primary">
                      <span className="tabular-nums text-muted-foreground">{i + 1}</span>
                      <span>{doc[lang].title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {LEGAL_DRAFTS.map((doc, i) => {
              const d = doc[lang];
              return (
                <section key={doc.id} id={doc.id} aria-labelledby={`${doc.id}-title`} className="scroll-mt-24 border-t border-border/60 pt-8 pb-10">
                  <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-destructive mb-2">
                    {i + 1} · {DRAFT_LABEL[lang]}
                  </p>
                  <h2 id={`${doc.id}-title`} className="text-2xl font-bold tracking-tight text-foreground mb-2 break-words">
                    {d.title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5">{d.summary}</p>
                  <ol className="space-y-3 list-decimal pl-5 text-sm text-foreground leading-relaxed marker:text-muted-foreground">
                    {d.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ol>
                  <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mt-6 mb-2">{t.open}</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground leading-relaxed">
                    {d.open.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default LegalDrafts;
