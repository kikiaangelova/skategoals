// Draft legal and safety documents, shown only on the noindex /legal-drafts page.
// Nothing here is in force. Open facts are marked with TBD and listed per document.

export type DraftLang = "bg" | "en";

export interface LegalDraftText {
  title: string;
  summary: string;
  points: string[];
  open: string[];
}

export interface LegalDraft {
  id: string;
  bg: LegalDraftText;
  en: LegalDraftText;
}

export const DRAFT_LABEL: Record<DraftLang, string> = {
  bg: "ПРОЕКТ ЗА ЮРИДИЧЕСКИ ПРЕГЛЕД",
  en: "DRAFT FOR LEGAL REVIEW",
};

export const TBD: Record<DraftLang, string> = {
  bg: "[ЗА УТОЧНЯВАНЕ]",
  en: "[TO BE CONFIRMED]",
};

export const LEGAL_DRAFTS: LegalDraft[] = [
  {
    id: "privacy",
    bg: {
      title: "Политика за поверителност",
      summary: "Какви данни обработва SkateGoals, защо и какви права имаш. Действащото обяснение за поверителността остава на страница „Поверителност“.",
      points: [
        "Администратор на данните: [ЗА УТОЧНЯВАНЕ]. Контакт по въпроси за поверителността: kikiaangelova@gmail.com. Този контакт не установява самоличността на администратора на данните.",
        "Данни за акаунта: имейл и данни за вход, както и това, което попълниш в профила си (име, възраст, категория, клуб, години на лед, снимка, ако качиш).",
        "Тренировки, цели и равносметки: записите от тренировки, целите, седмичните прегледи, подготовката за състезания, статусът на елементите и бележките, които запазваш.",
        "AI обработка: когато пишеш на AI Coach или на подкрепата по спортна психология, съобщението ти и част от спортния ти контекст се изпращат към външна AI услуга, за да се генерира отговор. Доставчик и условия на обработката: [ЗА УТОЧНЯВАНЕ].",
        "Отметки за безопасност: ако съобщение подсказва сериозен риск, се записва отметка с вида на риска, профила и часа, без текста на съобщението. Достъп до отметките имат администраторите.",
        "Технически данни: данни, нужни за работата и сигурността на услугата, и статистика за посещенията. Пълният списък е [ЗА УТОЧНЯВАНЕ].",
        "Споделяне с родител: фигуристът може да покани родител по имейл. Родителят вижда само това, което фигуристът сам е включил: брой тренировки, статус на елементите и заглавия на изпълнени цели. Записките, бележките и разговорите с AI не се споделят.",
        "Правни основания за всяка цел на обработване: [ЗА УТОЧНЯВАНЕ].",
        "Получатели и обработващи данните: [ЗА УТОЧНЯВАНЕ]. Предаване на данни извън ЕС/ЕИП и предпазни мерки: [ЗА УТОЧНЯВАНЕ].",
        "Срокове за съхранение: [ЗА УТОЧНЯВАНЕ]. Виж и проекта „Съхранение и изтриване на данни“.",
        "Твоите права: можеш да поискаш достъп до данните си, поправка и изтриване. В Профил, в раздел „Твоите данни“, можеш да изтеглиш копие на данните си или да изтриеш акаунта си. Други права и начинът за упражняването им: [ЗА УТОЧНЯВАНЕ].",
        "Право на жалба до надзорен орган: [ЗА УТОЧНЯВАНЕ].",
      ],
      open: [
        "Кой е администраторът и как се свързваме с него",
        "Правно основание за всяка цел",
        "Получатели, обработващи и предаване извън ЕС/ЕИП",
        "Срокове за съхранение",
        "Надзорен орган и ред за жалби",
      ],
    },
    en: {
      title: "Privacy Policy",
      summary: "What data SkateGoals processes, why, and what rights you have. The privacy explanation currently in effect stays on the Privacy page.",
      points: [
        "Data controller: [TO BE CONFIRMED]. Contact for privacy questions: kikiaangelova@gmail.com. This contact does not establish the identity of the data controller.",
        "Account data: email and sign-in details, plus what you add to your profile (name, age, category, club, years on ice, a photo if you upload one).",
        "Training, goals and reflections: training entries, goals, weekly reviews, competition preparation, element statuses and the notes you save.",
        "AI processing: when you write to the AI Coach or the sport psychology support, your message and part of your skating context are sent to an external AI service to generate a reply. Provider and processing terms: [TO BE CONFIRMED].",
        "Safety markers: if a message suggests a serious risk, a marker is saved with the type of risk, the account and the time, without the text of the message. Administrators can see these markers.",
        "Technical data: data needed to run and secure the service, and visit statistics. The full list is [TO BE CONFIRMED].",
        "Sharing with a parent: a skater can invite a parent by email. The parent sees only what the skater has switched on: training counts, element statuses and the titles of completed goals. Journal entries, notes and AI conversations are not shared.",
        "Legal basis for each purpose of processing: [TO BE CONFIRMED].",
        "Recipients and processors: [TO BE CONFIRMED]. Transfers outside the EU/EEA and safeguards: [TO BE CONFIRMED].",
        "Retention periods: [TO BE CONFIRMED]. See also the draft 'Data retention and deletion'.",
        "Your rights: you can ask for access to your data, correction and deletion. In your Profile, under 'Your data', you can download a copy of your data or delete your account. Other rights and how to use them: [TO BE CONFIRMED].",
        "Right to complain to a supervisory authority: [TO BE CONFIRMED].",
      ],
      open: [
        "Who the controller is and how to reach them",
        "Legal basis for each purpose",
        "Recipients, processors and transfers outside the EU/EEA",
        "Retention periods",
        "Supervisory authority and complaint route",
      ],
    },
  },
  {
    id: "terms",
    bg: {
      title: "Условия за ползване",
      summary: "Правилата, при които се ползва SkateGoals.",
      points: [
        "SkateGoals е за фигуристи на 14 и повече години. Доставчик на услугата: [ЗА УТОЧНЯВАНЕ].",
        "SkateGoals е образователен и организационен инструмент за планиране, цели, равносметка и психическа подготовка.",
        "SkateGoals не замества треньор, лекар, физиотерапевт, психолог или друг специалист. При болка, травма или сериозно притеснение се обърни към квалифициран специалист.",
        "Попълвай вярна информация, включително за възрастта си, и пази данните си за вход.",
        "Отнасяй се с уважение към другите. Не се допускат тормоз, заплахи, разкриване на чужди лични данни и опасно съдържание.",
        "Съдържание, което нарушава правилата, може да бъде скрито или премахнато, а достъпът до общността да бъде ограничен.",
        "За потребители под 18 години се прилагат допълнителни предпазни мерки според приложимото право. Изисквания за съгласие от родител или настойник: [ЗА УТОЧНЯВАНЕ].",
        "Отговорност, приложимо право, решаване на спорове и ред за промяна на условията: [ЗА УТОЧНЯВАНЕ].",
      ],
      open: [
        "Кой предоставя услугата",
        "Изисквания за съгласие при потребители под 18 години",
        "Отговорност, приложимо право и спорове",
        "Как се съобщават промени в условията",
      ],
    },
    en: {
      title: "Terms of Use",
      summary: "The rules for using SkateGoals.",
      points: [
        "SkateGoals is for figure skaters aged 14 and over. Service provider: [TO BE CONFIRMED].",
        "SkateGoals is an educational and organisational tool for planning, goals, reflection and mental preparation.",
        "SkateGoals does not replace a coach, doctor, physiotherapist, psychologist or any other professional. For pain, injury or a serious concern, speak to a qualified professional.",
        "Give accurate information, including your age, and keep your sign-in details safe.",
        "Treat others with respect. Harassment, threats, sharing other people's personal data and dangerous content are not allowed.",
        "Content that breaks the rules may be hidden or removed, and access to the community may be limited.",
        "Additional safeguards apply to users under 18, as required by applicable law. Parent or guardian consent requirements: [TO BE CONFIRMED].",
        "Liability, governing law, disputes and how changes to the terms are made: [TO BE CONFIRMED].",
      ],
      open: [
        "Who provides the service",
        "Consent requirements for users under 18",
        "Liability, governing law and disputes",
        "How changes to the terms are announced",
      ],
    },
  },
  {
    id: "parental-consent",
    bg: {
      title: "Съгласие от родител или настойник",
      summary: "Проект на текст за съгласие. Това не е работещ механизъм за съгласие и в приложението няма такава стъпка.",
      points: [
        "Родителят или настойникът потвърждава, че има право да дава съгласие от името на детето.",
        "Потвърждава, че е прочел Условията за ползване, Политиката за поверителност и Ограниченията на AI подкрепата.",
        "Конкретни цели, за които се иска отделно съгласие по избор: [ЗА УТОЧНЯВАНЕ].",
        "Възраст, под която се изисква съгласие, и начин за проверка на родителя: [ЗА УТОЧНЯВАНЕ].",
        "Съгласието може да бъде оттеглено по всяко време. Начин за оттегляне и какво се случва с данните след това: [ЗА УТОЧНЯВАНЕ].",
        "Оттеглянето не засяга обработването, извършено преди него.",
      ],
      open: [
        "Нужно ли е съгласие и за коя възраст",
        "За кои цели се иска съгласие",
        "Как се проверява родителят",
        "Как се оттегля съгласие и какво следва",
      ],
    },
    en: {
      title: "Parent or Guardian Consent",
      summary: "Draft consent wording. This is not a working consent mechanism and the app has no such step.",
      points: [
        "The parent or guardian confirms that they have the authority to consent on behalf of the child.",
        "They confirm that they have read the Terms of Use, the Privacy Policy and the AI support limits.",
        "Specific optional purposes that need separate consent: [TO BE CONFIRMED].",
        "The age below which consent is required and how the parent is verified: [TO BE CONFIRMED].",
        "Consent can be withdrawn at any time. How to withdraw and what happens to the data afterwards: [TO BE CONFIRMED].",
        "Withdrawal does not affect processing that took place before it.",
      ],
      open: [
        "Whether consent is needed and for which age",
        "Which purposes need consent",
        "How the parent is verified",
        "How consent is withdrawn and what follows",
      ],
    },
  },
  {
    id: "ai",
    bg: {
      title: "Ограничения на AI подкрепата",
      summary: "Какво може и какво не може AI Coach и подкрепата по спортна психология.",
      points: [
        "AI подкрепата е по желание. Можеш да ползваш SkateGoals и без нея.",
        "Тя помага за равносметка, цели и психическа подготовка.",
        "AI може да греши. Преценявай отговорите му и ги обсъждай с треньора си или с друг човек, на когото имаш доверие.",
        "AI не поставя диагнози, не е терапия и не дава медицински съвети. AI Coach не коригира техника и не определя тренировъчно натоварване.",
        "AI не е спешна помощ. При опасност се обади на 112 или на местния спешен номер. Ако си под 18 години, говори и с възрастен, на когото имаш доверие.",
        "За здравето, травмите, храненето и психичното си състояние се обърни към квалифициран специалист.",
        "Пиши само това, което е нужно. Не споделяй излишни чувствителни данни за себе си или за други хора.",
      ],
      open: [
        "Кой е доставчикът на AI услугата и при какви условия обработва съобщенията",
        "Дали и колко дълго доставчикът пази съобщенията",
      ],
    },
    en: {
      title: "AI Support Disclaimer",
      summary: "What the AI Coach and the sport psychology support can and cannot do.",
      points: [
        "AI support is optional. You can use SkateGoals without it.",
        "It helps with reflection, goals and mental preparation.",
        "The AI can be wrong. Weigh its answers and talk them through with your coach or another person you trust.",
        "The AI does not diagnose, is not therapy and does not give medical advice. The AI Coach does not correct technique or set training load.",
        "The AI is not an emergency service. If you are in danger, call 112 or your local emergency number. If you are under 18, also talk to an adult you trust.",
        "For your health, injuries, eating and mental health, speak to a qualified professional.",
        "Write only what is needed. Do not share unnecessary sensitive details about yourself or other people.",
      ],
      open: [
        "Who the AI provider is and on what terms it processes messages",
        "Whether and for how long the provider keeps messages",
      ],
    },
  },
  {
    id: "cookies",
    bg: {
      title: "Бисквитки и памет на браузъра",
      summary: "Какво се пази в браузъра ти, когато ползваш SkateGoals.",
      points: [
        "Необходими за работата: данните за вход, за да останеш в профила си, избраният език и настройки, нужни за основните функции.",
        "Хостингът поставя една строго необходима бисквитка, която гарантира, че страниците идват от една и съща версия на сайта.",
        "Аналитични инструменти по избор, ако бъдат добавени, ще се използват само при съгласие, когато приложимото право го изисква.",
        "Пълен списък на бисквитките и записите в браузъра, с цел и срок за всеки: [ЗА УТОЧНЯВАНЕ].",
        "Начин за управление на избора: [ЗА УТОЧНЯВАНЕ].",
      ],
      open: [
        "Точен списък на бисквитките и записите в браузъра",
        "Срок на всеки запис",
        "Нужен ли е банер за съгласие и как се управлява изборът",
      ],
    },
    en: {
      title: "Cookies and Browser Storage",
      summary: "What is kept in your browser when you use SkateGoals.",
      points: [
        "Essential: your sign-in session so you stay signed in, your chosen language, and settings needed for core features.",
        "Our hosting sets one strictly necessary cookie that makes sure pages come from the same version of the site.",
        "Optional analytics tools, if added, will be used only with consent where applicable law requires it.",
        "Full list of cookies and browser storage entries, with the purpose and lifetime of each: [TO BE CONFIRMED].",
        "How to manage your choice: [TO BE CONFIRMED].",
      ],
      open: [
        "Exact list of cookies and browser storage entries",
        "Lifetime of each entry",
        "Whether a consent banner is needed and how choices are managed",
      ],
    },
  },
  {
    id: "community",
    bg: {
      title: "Правила на общността",
      summary: "Как се държим един с друг в общността на SkateGoals.",
      points: [
        "Уважение. Пиши така, както би говорил с човек от твоята група на леда.",
        "Без тормоз, подигравки, заплахи и изключване.",
        "Без унизителни сравнения на резултати, нива, елементи или тяло.",
        "Не разкривай лични данни, свои или чужди: телефон, адрес, училище, снимки на други хора без тяхно съгласие.",
        "Без съвети за опасни тренировки и без предизвикателства, които могат да доведат до травма.",
        "Не притискай никого да тренира или да се състезава с болка или травма.",
        "Без съвети за ограничаване на храненето и без натиск за тегло или външен вид.",
        "Ако видиш нещо нередно, докладвай публикацията. Модераторите я преглеждат. Ако някой е в опасност, кажи на възрастен, на когото имаш доверие, или се обади на 112.",
        "Срокове за преглед на доклади и ред за възражение: [ЗА УТОЧНЯВАНЕ].",
      ],
      open: [
        "В какъв срок се преглеждат докладите",
        "Как се възразява срещу решение на модератор",
      ],
    },
    en: {
      title: "Community Rules",
      summary: "How we treat each other in the SkateGoals community.",
      points: [
        "Respect. Write the way you would speak to someone in your own group at the rink.",
        "No harassment, mockery, threats or exclusion.",
        "No degrading comparisons of results, levels, elements or bodies.",
        "Do not share personal data, yours or anyone else's: phone number, address, school, photos of other people without their agreement.",
        "No advice on unsafe training and no challenges that could lead to injury.",
        "Do not pressure anyone to train or compete through pain or injury.",
        "No advice on restrictive eating and no pressure about weight or appearance.",
        "If something looks wrong, report the post. Moderators review it. If someone is in danger, tell an adult you trust or call 112.",
        "Review times for reports and how to appeal: [TO BE CONFIRMED].",
      ],
      open: [
        "How quickly reports are reviewed",
        "How to appeal a moderator decision",
      ],
    },
  },
  {
    id: "child-safety",
    bg: {
      title: "Безопасност на децата",
      summary: "Как SkateGoals подхожда към безопасността на потребителите под 18 години.",
      points: [
        "Настройки според възрастта: за потребители под 18 години се прилагат по-предпазливи настройки и текстове.",
        "Ограничено споделяне: фигуристът решава какво вижда родителят, а в общността се показват прякор и аватар, не лични данни за контакт.",
        "Докладване: всяка публикация в общността може да бъде докладвана и се преглежда от модератор.",
        "При притеснение говори с възрастен, на когото имаш доверие, или със специалист. В България линията за деца е 116 111, а при опасност се обади на 112 или на местния спешен номер.",
        "Без натиск: никой не бива да те кара да тренираш с болка, да се храниш по-малко или да правиш опасни предизвикателства.",
        "Контакт по въпроси за безопасността: kikiaangelova@gmail.com. Ред за сигнали до екипа, отговорно лице и връзка с компетентни органи: [ЗА УТОЧНЯВАНЕ].",
        "Проверка на възрастта: в момента възрастта се посочва от потребителя. Допълнителни мерки: [ЗА УТОЧНЯВАНЕ].",
      ],
      open: [
        "Кой отговаря за сигналите за безопасност",
        "Кога и как се уведомяват компетентни органи",
        "Мерки за проверка на възрастта",
        "Помощни линии за държави извън България",
      ],
    },
    en: {
      title: "Child Safety",
      summary: "How SkateGoals approaches the safety of users under 18.",
      points: [
        "Age-appropriate settings: more cautious settings and wording apply to users under 18.",
        "Limited sharing: the skater decides what a parent sees, and the community shows a nickname and avatar, not personal contact details.",
        "Reporting: any community post can be reported and is reviewed by a moderator.",
        "If something worries you, talk to an adult you trust or a professional. In Bulgaria the child helpline is 116 111. In danger, call 112 or your local emergency number.",
        "No pressure: nobody should push you to train through pain, eat less or take on dangerous challenges.",
        "Contact for safety concerns: kikiaangelova@gmail.com. How to raise a concern with the team, the responsible person and contact with authorities: [TO BE CONFIRMED].",
        "Age checks: age is currently stated by the user. Additional measures: [TO BE CONFIRMED].",
      ],
      open: [
        "Who is responsible for safety concerns",
        "When and how authorities are notified",
        "Age verification measures",
        "Helplines for countries other than Bulgaria",
      ],
    },
  },
  {
    id: "retention",
    bg: {
      title: "Съхранение и изтриване на данни",
      summary: "Колко дълго се пазят данните и как се изтриват.",
      points: [
        "Данните се пазят само толкова, колкото е нужно за целта, за която са събрани.",
        "Данни за акаунта: [ЗА УТОЧНЯВАНЕ].",
        "Тренировки, цели и равносметки: [ЗА УТОЧНЯВАНЕ].",
        "Отметки за безопасност: [ЗА УТОЧНЯВАНЕ].",
        "Технически записи: [ЗА УТОЧНЯВАНЕ].",
        "Резервни копия: [ЗА УТОЧНЯВАНЕ].",
        "Изтриване: можеш да изтриеш акаунта си от Профил, в раздел „Твоите данни“. Срокове за окончателно изтриване, включително от резервни копия, и данни, които законът изисква да се запазят: [ЗА УТОЧНЯВАНЕ].",
      ],
      open: [
        "Срок за всяка категория данни",
        "Кога изтритите данни изчезват от резервните копия",
        "Кои данни трябва да се пазят по закон",
        "Какво става с неактивни акаунти",
      ],
    },
    en: {
      title: "Data Retention and Deletion",
      summary: "How long data is kept and how it is deleted.",
      points: [
        "Data is kept only for as long as the purpose it was collected for requires.",
        "Account data: [TO BE CONFIRMED].",
        "Training, goals and reflections: [TO BE CONFIRMED].",
        "Safety markers: [TO BE CONFIRMED].",
        "Technical logs: [TO BE CONFIRMED].",
        "Backups: [TO BE CONFIRMED].",
        "Deletion: you can delete your account in your Profile, under 'Your data'. Time limits for final deletion, including from backups, and data that the law requires us to keep: [TO BE CONFIRMED].",
      ],
      open: [
        "Period for each category of data",
        "When deleted data leaves the backups",
        "Which data must be kept by law",
        "What happens to inactive accounts",
      ],
    },
  },
];
