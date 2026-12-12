import React, { useState, useEffect } from 'react';
import { Seo } from '@/components/Seo';
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import { Shield, Lock, Eye, Mail, Users, Bot, Mic, MessagesSquare, Cookie, Trash2 } from 'lucide-react';
import { LocaleLink as Link } from '@/components/LocaleLink';
import { useLanguage } from '@/context/LanguageContext';

const Privacy: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { language } = useLanguage();
  const bg = language === 'bg';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const copy = bg ? {
    eyebrow: 'Поверителност',
    title: 'Твоите данни в SkateGoals',
    intro: 'Ето какво съхраняваме, кой има достъп и какво се случва, когато ползваш AI подкрепата, на разбираем език. Това е обяснение, а не юридически документ.',
    questions: 'Имаш въпрос за данните си? Пиши ни.',
    contact: 'Пиши ни',
    updated: 'Последна актуализация',
  } : {
    eyebrow: 'Privacy',
    title: 'Your data in SkateGoals',
    intro: 'What we store, who can reach it, and what happens when you use AI support, in plain language. This is an explanation, not a legal document.',
    questions: 'Question about your data? Write to us.',
    contact: 'Contact us',
    updated: 'Last updated',
  };

  const sections = bg ? [
    {
      icon: Lock,
      title: 'Твоят профил',
      body: 'Записите, целите и равносметките ти се пазят в твоя профил. Достъпът до тях се ограничава с правила, вързани към профила ти. Не ги продаваме и не ги използваме за реклама. Малък технически екип може да достъпи данни, когато това е нужно за поддръжка или сигурност.',
    },
    {
      icon: Shield,
      title: 'Какво съхраняваме',
      body: 'Данни за акаунта (имейл), това, което въведеш в профила си (име, възраст, категория, клуб, години на лед, цели, елементи, предстоящ старт, снимка, ако качиш), както и записите, равносметките, любимите мисли и настройките ти. Ако влезеш в общността, пазим и прякора, аватара и това, което публикуваш там. В момента приложението не пита за ръст и тегло.',
    },
    {
      icon: Users,
      title: 'Родители',
      body: 'Фигурист може да покани родител по имейл. Родителят потвърждава поканата през линк и влиза със свой профил. След това вижда името на фигуриста и само това, което фигуристът сам е включил: брой тренировки по седмици, статус на елементите и заглавията на изпълнените цели. Фигуристът може да сменя тези настройки в приложението. Записките от тренировките, бележките и разговорите с AI не са част от това, което родителят вижда в приложението. Няма профил за треньор.',
    },
    {
      icon: MessagesSquare,
      title: 'Общността',
      body: 'Общността е по желание и е само за влезли потребители, с отделни пространства за фигуристи и за родители. Другите виждат прякора и аватара ти, а при фигуристите и клуба и дисциплината, ако си ги попълнил. Публикациите минават автоматична проверка и може да изчакат преглед, преди да се появят. Всеки може да докладва публикация, а модераторите виждат публикациите и докладите. Не пиши телефон, адрес или училище.',
    },
    {
      icon: Bot,
      title: 'Когато ползваш AI подкрепата',
      body: 'Когато пишеш на AI Coach или на подкрепата по спортна психология, съобщението ти и част от спортния ти контекст се изпращат към външна AI услуга, за да се генерира отговор. Не изпращай неща, които не искаш да бъдат обработени външно. Разговорът не се записва в профила ти и може да не е достъпен по-късно. Ако съобщение подсказва сериозен риск за здравето или безопасността ти, записваме отметка с вида на риска и часа, без текста на съобщението. Администраторите могат да виждат тези отметки. AI подкрепата не е терапия и не е спешна помощ.',
    },
    {
      icon: Mic,
      title: 'Говорене вместо писане',
      body: 'На местата за писане има микрофон. Той се включва само когато го натиснеш. SkateGoals получава от браузъра ти само разпознатия текст и го записва едва след като го запазиш. Приложението няма собствен запис на звук. Разпознаването на речта се прави от браузъра или устройството ти и в зависимост от тях звукът може да се обработва на устройството или да се изпраща към техен сървър. Какво се случва със звука там, зависи от тях, не от нас. Ако не искаш това, просто пиши.',
    },
    {
      icon: Eye,
      title: 'Данни за посещенията',
      body: 'Ползваме статистиката за посещения на Lovable, за да видим кои страници и функции са полезни. Тя не използва бисквитки, не записва нищо на устройството ти, не пази IP адреси и не те разпознава. Записва посетените страници, откъде идваш, държава, браузър, операционна система и вид устройство, колко време оставаш, колко бързо се зареждат страниците, грешки и натиснати бутони и линкове. Подробните данни се пазят 90 дни, а дневните обобщения една година. Натисканията се записват за всеки посетител, освен ако браузърът ти изпраща сигнал Global Privacy Control. Основната статистика (страници, време, скорост и грешки) се брои за всеки посетител. Lovable събира тези данни за нас. Политиката за поверителност на Lovable (lovable.dev/privacy) обяснява как ги обработва.',
    },
    {
      icon: Cookie,
      title: 'Бисквитки и памет на браузъра',
      body: 'Хостингът ни поставя една строго необходима бисквитка. Тя гарантира, че всяка страница, която отваряш, идва от една и съща версия на сайта. Не съдържа информация за теб и изтича до 7 дни. Когато влезеш в профила си, браузърът ти пази данните за вход, за да останеш влязъл, както и избрания език и някои настройки.',
    },
    {
      icon: Mail,
      title: 'Имейли и формуляри',
      body: 'Изпращаме имейли, свързани с профила ти: потвърждение, смяна на парола и покана до родител. Ако ни пишеш през формата за контакт, обратна връзка или записване за пилота, пазим това, което си изпратил, за да ти отговорим.',
    },
    {
      icon: Trash2,
      title: 'Изтриване',
      body: 'В Профила, в раздел „Твоите данни“, можеш да изтеглиш копие от данните си или да изтриеш профила си. Изтриването е окончателно. Ако нещо не се получи, пиши ни през страницата за контакт.',
    },
  ] : [
    {
      icon: Lock,
      title: 'Your account',
      body: 'Your entries, goals and reflections are saved to your account. Access to them is limited by rules tied to your account. We do not sell them and we do not use them for advertising. A small technical team can access data when needed for support or security.',
    },
    {
      icon: Shield,
      title: 'What we store',
      body: 'Account data (your email), what you enter in your profile (name, age, category, club, years skating, goals, elements, upcoming competition, a photo if you upload one), and your entries, reflections, saved quotes and settings. If you join the community, we also store your nickname, avatar and what you post there. The app does not currently ask for height or weight.',
    },
    {
      icon: Users,
      title: 'Parents',
      body: "A skater can invite a parent by email. The parent confirms the invitation through a link and signs in with their own account. After that they see the skater's name and only what the skater has switched on: weekly training counts, element statuses and the titles of completed goals. The skater can change these settings in the app. Training entries, notes and AI conversations are not part of what a parent can see in the app. There is no coach account.",
    },
    {
      icon: MessagesSquare,
      title: 'Community',
      body: 'The community is optional and only for signed-in users, with separate spaces for skaters and parents. Others see your nickname and avatar, and for skaters the club and discipline if you filled them in. Posts go through an automatic check and may wait for review before they appear. Anyone can report a post, and moderators can see posts and reports. Do not post a phone number, address or school.',
    },
    {
      icon: Bot,
      title: 'When you use AI support',
      body: 'When you message the AI Coach or the sport psychology support, your message and part of your athlete context are sent to an external AI service to generate a reply. Do not send anything you would not want processed externally. The conversation is not saved to your account and may not be available later. If a message points to a serious risk to your health or safety, we save a marker with the type of risk and the time, without the message text. Administrators can see these markers. AI support is not therapy and not an emergency service.',
    },
    {
      icon: Mic,
      title: 'Speaking instead of typing',
      body: 'Writing fields have a microphone. It turns on only when you tap it. SkateGoals receives only the recognised text from your browser and stores it once you save it. The app has no audio recorder of its own. Speech recognition is done by your browser or device, and depending on them the audio may be processed on the device or sent to their server. What happens to the audio there is up to them, not us. If you would rather avoid that, type instead.',
    },
    {
      icon: Eye,
      title: 'Visit data',
      body: "We use Lovable's visitor analytics to see which pages and features are useful. It uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify you. It records the pages visited, where you came from, your country, browser, operating system and device type, how long you stay, how fast pages load, errors, and which buttons and links are clicked. Detailed data is kept for 90 days and daily summaries for a year. We record clicks for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. Lovable collects this data for us. Lovable's privacy policy (lovable.dev/privacy) explains how it handles it.",
    },
    {
      icon: Cookie,
      title: 'Cookies and browser storage',
      body: 'Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days. When you sign in, your browser keeps your sign-in details so you stay signed in, along with your chosen language and some settings.',
    },
    {
      icon: Mail,
      title: 'Emails and forms',
      body: 'We send emails related to your account: confirmation, password reset and parent invitations. If you write to us through the contact, feedback or pilot forms, we keep what you sent so we can reply.',
    },
    {
      icon: Trash2,
      title: 'Deletion',
      body: 'In your Profile, under "Your data", you can download a copy of your data or delete your account. Deletion is permanent. If something does not work, write to us through the Contact page.',
    },
  ];

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-background">
        <Navbar isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode(!isDarkMode)} />
        <Seo
          title={bg ? 'Поверителност. SkateGoals' : 'Privacy. SkateGoals'}
          description={bg ? 'Какво пази SkateGoals, какво вижда родител, как работят общността, AI подкрепата и гласовото въвеждане и как да поискаш изтриване.' : 'What SkateGoals stores, what a parent can see, how the community, AI support and voice input work, and how to ask for deletion.'}
          path="/privacy"
        />

        <main className="px-5 md:px-12 pt-24 pb-20">
          <div className="max-w-2xl mx-auto">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-primary mb-3">{copy.eyebrow}</p>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4 leading-[1.05]">
              {copy.title}
            </h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-10">
              {copy.intro}
            </p>

            <div className="space-y-4 mb-10">
              {sections.map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="p-5 md:p-6 rounded-2xl bg-card border border-border/40 hover:border-primary/30 hover:shadow-sm transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-foreground mb-1.5">{title}</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-2xl bg-muted/40 border border-border/40 text-center">
              <p className="text-sm text-foreground mb-3">
                {copy.questions}
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all hover:-translate-y-0.5"
              >
                {copy.contact}
              </Link>
            </div>

            <p className="text-xs text-muted-foreground text-center mt-8">
              {copy.updated} · {new Date(2026, 11, 12).toLocaleDateString(bg ? 'bg-BG' : 'en', { year: 'numeric', month: 'long' })}
            </p>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Privacy;
