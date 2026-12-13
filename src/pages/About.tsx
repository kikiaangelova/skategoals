import React, { useState, useEffect } from 'react';
import { Seo } from '@/components/Seo';
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import { LocaleLink as Link } from '@/components/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/context/LanguageContext';

/** A concise origin story without claims about every athlete's experience. */
const About: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { language } = useLanguage();
  const bg = language === 'bg';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const copy = bg
    ? {
        eyebrow: 'За SkateGoals',
        title: 'Историята на SkateGoals',
        intro:
          'SkateGoals е идея, която се роди в разговорите между мен и дъщеря ми, състезател по фигурно пързаляне. Покрай тренировките и състезанията осъзнахме колко полезно би било да има едно място, на което фигуристите да записват обратната връзка от треньорите си, да проследяват напредъка си и да организират подготовката си.',
        whyEyebrow: 'Началото',
        whyTitle: 'Как започнахме',
        whyBody: [
          'Искахме тренировъчният дневник да бъде повече от списък с изпълнени задачи. Затова обединихме поставянето на цели, седмичното планиране, подготовката за състезания и инструментите за психологическа подготовка.',
        ],
        whoTitle: 'Кои сме ние',
        whoBody: [
          'Кирилка Ангелова, обучител, ментор и създател на SkateGoals, със сертификат по спортна психология за развитие на спортисти от Barça Innovation Hub (2026 г.).',
          'Дъщеря ми е състезател по фигурно пързаляне и съавтор на идеята.',
          'Създавайки SkateGoals заедно, съчетахме гледната точка на спортиста с опита на родител, обучител и ментор.',
        ],
        principlesEyebrow: 'Принципи',
        principlesTitle: 'В какво вярваме',
        principles: [
          'Всеки спортист се развива със свое темпо.',
          'Психологическата подготовка е част от спорта.',
          'Технологиите трябва да улесняват спортистите, а AI не замества треньора, психолога или медицинския специалист.',
          'Безопасността и личното пространство са важни.',
          'Спортът е повече от състезателни резултати.',
        ],
        forEyebrow: 'За кого е',
        forTitle: 'Фигуристи на 14 и повече години, които влизат в сериозния спорт.',
        forBody:
          'Ако тренираш редовно, състезаваш се и искаш да виждаш собствения си напредък, това е за теб. SkateGoals е за фигуристи на 14 и повече години.',
        pilotEyebrow: 'Пилотна фаза',
        pilotBody:
          'SkateGoals се подготвя за пилотно тестване със състезаващи се фигуристи. Обратната връзка ще определя какво следва.',
        cta: 'Създай профил',
      }
    : {
        eyebrow: 'About SkateGoals',
        title: 'The SkateGoals story',
        intro:
          'SkateGoals is an idea that grew out of conversations between me and my daughter, a competitive figure skater. Between training sessions and competitions, we realised how useful it would be to have one place where skaters can write down their coaches\u2019 feedback, follow their progress and organise their preparation.',
        whyEyebrow: 'The beginning',
        whyTitle: 'How we started',
        whyBody: [
          'We wanted the training journal to be more than a list of completed tasks. So we brought together goal setting, weekly planning, competition preparation and tools for mental preparation.',
        ],
        whoTitle: 'Who we are',
        whoBody: [
          'Kirilka Angelova, trainer, mentor and founder of SkateGoals, holding a Certificate in Sport Psychology for Athletes Development from Barça Innovation Hub (2026).',
          'My daughter is a competitive figure skater and co-author of the idea.',
          'Building SkateGoals together, we combined an athlete\u2019s point of view with the experience of a parent, trainer and mentor.',
        ],
        principlesEyebrow: 'Principles',
        principlesTitle: 'What we believe',
        principles: [
          'Every athlete develops at their own pace.',
          'Mental preparation is part of sport.',
          'Technology should make things easier for athletes, and AI does not replace a coach, a psychologist or a medical professional.',
          'Safety and privacy matter.',
          'Sport is more than competition results.',
        ],
        forEyebrow: 'Who it’s for',
        forTitle: 'Skaters aged 14 and older moving into serious competition.',
        forBody:
          'If you train regularly, compete, and want to understand your own progress, this is for you. SkateGoals is for skaters aged 14 and older.',
        pilotEyebrow: 'Pilot preparation',
        pilotBody:
          'SkateGoals is being prepared for pilot testing with competitive skaters. Feedback will shape what comes next.',
        cta: 'Create your account',
      };

  const kicker = 'text-xs font-semibold tracking-[0.24em] uppercase text-muted-foreground mb-4';

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="public-editorial min-h-screen bg-background">
        <Navbar isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode(!isDarkMode)} />
        <Seo
          title={bg ? 'За SkateGoals | Кой стои зад приложението за фигуристи' : 'About SkateGoals | Who builds the figure skating app'}
          description={bg
            ? 'Защо съществува SkateGoals и кой го прави: Кирилка Ангелова, обучител и ментор със сертификат по спортна психология за развитие на спортисти от Barça Innovation Hub.'
            : 'Why SkateGoals exists and who builds it: Kirilka Angelova, trainer and mentor holding a Certificate in Sport Psychology for Athletes Development from Barça Innovation Hub.'}
          path="/about"
          jsonLd={{
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: 'Kirilka Angelova',
            jobTitle: 'Founder of SkateGoals',
            worksFor: { '@type': 'Organization', name: 'SkateGoals', url: 'https://skategoals.com/' },
            hasCredential: {
              '@type': 'EducationalOccupationalCredential',
              name: 'Certificate in Sport Psychology for Athletes Development',
              credentialCategory: 'certificate',
              recognizedBy: { '@type': 'Organization', name: 'Barça Innovation Hub' },
            },
          }}
        />

        <section className="border-b border-border/50">
          <div className="max-w-3xl mx-auto px-5 md:px-12 pt-20 md:pt-28 pb-14 md:pb-20">
            <p className={kicker}>{copy.eyebrow}</p>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground leading-[1.08] tracking-tight">
              {copy.title}
            </h1>
            <p className="mt-6 text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              {copy.intro}
            </p>
          </div>
        </section>

        <section className="px-5 md:px-12 py-14 md:py-20">
          <div className="max-w-2xl mx-auto">
            <p className={kicker}>{copy.whyEyebrow}</p>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight mb-6">
              {copy.whyTitle}
            </h2>
            <div className="space-y-5 text-base md:text-lg text-foreground/80 leading-[1.75]">
              {copy.whyBody.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
        </section>

        <section className="px-5 md:px-12 py-14 md:py-20 border-t border-border">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">{copy.whoTitle}</h2>
            <div className="flex flex-col gap-6 sm:flex-row">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xl font-semibold" aria-hidden>KA</div>
              <div className="space-y-4 text-base text-foreground/80 leading-relaxed">{copy.whoBody.map((p, i) => <p key={i}>{p}</p>)}</div>
            </div>
          </div>
        </section>

        <section className="px-5 md:px-12 py-14 md:py-20 border-y border-border/50 bg-muted/30">
          <div className="max-w-3xl mx-auto">
            <p className={kicker}>{copy.principlesEyebrow}</p>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight mb-10">
              {copy.principlesTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {copy.principles.map((b, i) => (
                <p key={i} className="text-base font-semibold text-foreground leading-relaxed">{b}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 md:px-12 py-14 md:py-20">
          <div className="max-w-2xl mx-auto space-y-10">
            <div>
              <p className={kicker}>{copy.forEyebrow}</p>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight mb-4">
                {copy.forTitle}
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed">{copy.forBody}</p>
            </div>
            <div className="border-y border-border py-6">
              <p className={kicker}>{copy.pilotEyebrow}</p>
              <p className="text-base text-foreground/85 leading-relaxed">{copy.pilotBody}</p>
            </div>
          </div>
        </section>

        <section className="px-5 md:px-12 py-16 md:py-24 border-t border-border/50">
          <div className="max-w-xl mx-auto flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/auth?mode=signup" className="inline-block w-full sm:w-auto">
              <Button size="lg" className="h-14 px-10 text-base font-semibold rounded-sm gap-2 w-full sm:w-auto">
                {copy.cta} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button asChild variant="outline" className="h-14 w-full sm:w-auto"><Link to="/pilot">{bg ? 'Включи се в пилота' : 'Join the pilot'}</Link></Button>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
};

export default About;
