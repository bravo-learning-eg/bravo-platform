export type QuestionType = 'mcq' | 'tf' | 'explain' | 'evidence' | 'results' | 'map' | 'compare' | 'relationship' | 'meaning' | 'list' | 'correct' | 'infer' | 'complete';

// أنواع إجابتها مفتوحة: الطالب يكتب، يشوف الإجابة النموذجية، ويقيّم نفسه
export const OPEN_TYPES: QuestionType[] = ['explain', 'evidence', 'results', 'map', 'compare', 'relationship', 'meaning', 'list', 'correct', 'infer', 'complete'];
export const TYPE_LABELS: Record<QuestionType, string> = {
    tf: 'صح / غلط',
    mcq: 'اختيار من متعدد',
    explain: 'بم تفسر',
    evidence: 'دلّل',
    results: 'ما النتائج المترتبة على',
    map: 'خرائط',
    compare: 'قارن بين',
    relationship: 'ما العلاقة بين',
    meaning: 'ما المقصود',
    list: 'اذكر',
    correct: 'صوّب ما تحته خط',
    infer: 'استنتج',
    complete: 'أكمل',
};
export const isOpenType = (type: QuestionType) => OPEN_TYPES.includes(type);
export type Difficulty = 'easy' | 'medium' | 'hard';

export type Question = {
    id: string;
    type: QuestionType;
    text: string;
    options: string[];
    answer: number;
    topicId: string;
    difficulty: Difficulty;
    explanation: string;
    // الأسئلة المفتوحة: الإجابة النموذجية من الكتاب + صفحة المصدر
    modelAnswer?: string;
    // صفحة الكتاب اللي السؤال منها
    source?: string;
    // تصويب العبارة في أسئلة صح/غلط
    correction?: string;
    // صورة السؤال (خريطة مثلاً) — رابط في مخزن برافو
    image?: string;
    // جزء مكبّر من الخريطة (اختياري)
    imageZoom?: string;
};

export type Topic = { id: string; name: string };

export type Review = { title: string; url: string };

export type Lesson = {
    id: string;
    title: string;
    skills?: string[];
    minutes: number;
    summary: string;
    points: string[];
    // كروت ملخص الدرس (من لوحة المدرس)
    summaryPoints?: string[];
    video?: string;
    pdf?: { title: string; size: string };
    practice: Question[];
};

export type Unit = { id: string; title: string; lessons: Lesson[] };

export type Exam = {
    id: string;
    title: string;
    minutes: number;
    passPct: number;
    attempts: number;
    covers: string;
    questions: Question[];
};

export let COURSE = {
    id: 'c-social-g1-t1',
    name: 'الدراسات الاجتماعية',
    stage: 'إعدادي',
    grade: 'الصف الأول الإعدادي',
    gradeId: 'p1',
    term: 'الترم الأول',
    termId: 't1',
    line: 'الدراسات الاجتماعية - أولى إعدادي - الترم الأول',
};

export let TOPICS: Topic[] = [
    { id: 'k1', name: 'قراءة الخرائط' },
    { id: 'k2', name: 'تحديد المواقع' },
    { id: 'k3', name: 'تفسير الظواهر الطبيعية' },
    { id: 'k4', name: 'فهم المصطلحات' },
    { id: 'k5', name: 'تحليل السبب والنتيجة' },
    { id: 'k6', name: 'المقارنة التاريخية' },
    { id: 'k7', name: 'قراءة الجداول والأرقام' },
    { id: 'k8', name: 'الاستنتاج' },
];

export function topicName(id: string): string {
    return TOPICS.find((topic) => topic.id === id)?.name ?? 'مهارة عامة';
}

const mcq = (
    id: string,
    text: string,
    options: string[],
    answer: number,
    topicId: string,
    difficulty: Difficulty,
    explanation: string,
): Question => ({ id, type: 'mcq', text, options, answer, topicId, difficulty, explanation });

const tfq = (id: string, text: string, answer: number, topicId: string, difficulty: Difficulty, explanation: string): Question => ({
    id,
    type: 'tf',
    text,
    options: ['صح', 'غلط'],
    answer,
    topicId,
    difficulty,
    explanation,
});

export let UNITS: Unit[] = [
    {
        id: 'u1',
        title: 'الوحدة الأولى: الموقع والمساحة',
        lessons: [
            {
                id: 'l1',
                title: 'الموقع الفلكي والجغرافي',
                minutes: 18,
                summary:
                    'الموقع الفلكي بيتحدد بخطوط الطول ودوائر العرض، والموقع الجغرافي بيتحدد بالنسبة لليابس والمياه والدول اللي حوالينا.',
                points: [
                    'الموقع الفلكي = إحداثيات على سطح الكرة الأرضية.',
                    'الموقع الجغرافي = مكان الدولة بالنسبة لما حولها.',
                    'مصر في قلب العالم القديم وبين ثلاث قارات.',
                ],
                pdf: { title: 'ملخص الدرس الأول.pdf', size: '420 كيلوبايت' },
                practice: [
                    mcq('l1q1', 'الموقع الفلكي بيتحدد بـ:', ['خطوط الطول ودوائر العرض', 'المساحة الكلية', 'عدد السكان'], 0, 'k2', 'easy', 'الموقع الفلكي = إحداثيات على سطح الكرة الأرضية.'),
                    tfq('l1q2', 'الموقع الجغرافي معناه مكان الدولة بالنسبة لليابس والمياه والدول اللي حواليها.', 0, 'k2', 'easy', 'ده تعريف الموقع الجغرافي بالظبط.'),
                    mcq('l1q3', 'مصر بتتحط في قلب العالم القديم لأنها:', ['بتصل بين ثلاث قارات', 'أكبر دولة في أفريقيا', 'عندها أطول نهر'], 0, 'k8', 'medium', 'موقع مصر بين آسيا وأفريقيا وأوروبا هو اللي بيديها أهمية الاتصال.'),
                ],
            },
            {
                id: 'l2',
                title: 'قراءة الخريطة والرموز',
                minutes: 22,
                summary: 'الخريطة بتحتاج مفتاح يشرح رموزها، ومقياس رسم يحوّل المسافة على الورق لمسافة حقيقية.',
                points: [
                    'مفتاح الخريطة بيشرح معنى كل رمز.',
                    'مقياس الرسم بيحوّل السنتيمتر لمسافة حقيقية.',
                    'شمال الخريطة هو الاتجاه الافتراضي.',
                ],

                practice: [
                    mcq('l2q1', 'الجزء اللي بيشرح معنى الرموز على الخريطة اسمه:', ['مفتاح الخريطة', 'مقياس الرسم', 'عنوان الخريطة'], 0, 'k1', 'easy', 'مفتاح الخريطة هو اللي بيشرح الرموز.'),
                    mcq('l2q2', 'لو مقياس الرسم 1 سم = 10 كم، ومسافة على الخريطة 4 سم، تبقى المسافة الحقيقية:', ['40 كم', '4 كم', '14 كم'], 0, 'k1', 'medium', '4 × 10 = 40 كم.'),
                    tfq('l2q3', 'الاتجاه الافتراضي لأعلى الخريطة هو الشمال.', 0, 'k1', 'easy', 'اتفق عليها في رسم الخرائط.'),
                ],
            },
            {
                id: 'l3',
                title: 'أهمية موقع مصر',
                minutes: 16,
                summary: 'موقع مصر بين قارات ثلاث وبحرين خلّى لها دور تجاري وحضاري كبير من قديم الزمن.',
                points: [
                    'بتصل بين البحر المتوسط والبحر الأحمر.',
                    'قناة السويس أهم ممر ملاحي في العالم.',
                    'موقعها وسط العالم القديم سهّل التجارة.',
                ],
                practice: [
                    mcq('l3q1', 'الممر المائي اللي بيربط البحر المتوسط بالبحر الأحمر:', ['قناة السويس', 'مضيق جبل طارق', 'نهر النيل'], 0, 'k5', 'easy', 'قناة السويس هي الرابط بين البحرين.'),
                    mcq('l3q2', 'أهم نتيجة لموقع مصر بين القارات:', ['سهولة التجارة والاتصال', 'كثرة الأمطار', 'قلة السكان'], 0, 'k5', 'medium', 'الموقع وسط العالم القديم سهّل التجارة.'),
                    tfq('l3q3', 'موقع مصر بيأثر على أهميتها التجارية.', 0, 'k8', 'easy', 'الموقع بيحدد الممرات والطرق التجارية.'),
                ],
            },
        ],
    },
    {
        id: 'u2',
        title: 'الوحدة الثانية: الجغرافيا الطبيعية',
        lessons: [
            {
                id: 'l4',
                title: 'التضاريس وأشكال سطح الأرض',
                minutes: 20,
                summary: 'التضاريس هي أشكال سطح الأرض: جبال، هضاب، سهول، وأحواض، وكل شكل له تأثير على حياة السكان.',
                points: [
                    'السهول أسهل مكان للزراعة والسكن.',
                    'الهضاب أراضي مرتفعة ومستوية.',
                    'الجبال بتأثر على المناخ والمياه.',
                ],
                practice: [
                    mcq('l4q1', 'الأرض المرتفعة والمستوية تسمى:', ['هضبة', 'سهل', 'وادي'], 0, 'k4', 'easy', 'الهضبة مرتفعة وسطحها مستوي.'),
                    mcq('l4q2', 'أنسب شكل تضاريس للزراعة:', ['السهول', 'الجبال', 'الهضاب'], 0, 'k5', 'easy', 'السهول فيها تربة ومياه أسهل.'),
                    tfq('l4q3', 'التضاريس مالهاش تأثير على توزيع السكان.', 1, 'k8', 'medium', 'التضاريس بتأثر على السكن والزراعة والمواصلات.'),
                ],
            },
            {
                id: 'l5',
                title: 'المناخ والعناصر',
                minutes: 19,
                summary: 'عناصر المناخ هي الحرارة والضغط والرياح والأمطار، وكل عنصر بيتأثر بالموقع وخطوط العرض.',
                points: [
                    'الحرارة تقل كل ما بعدنا عن خط الاستواء.',
                    'الضغط الجوي بيفسّر اتجاه الرياح.',
                    'الأمطار بتحتاج بخار ماء وتكاثف.',
                ],
                practice: [
                    mcq('l5q1', 'من عناصر المناخ:', ['الحرارة والرياح والأمطار', 'التربة والصخور', 'السكان والمدن'], 0, 'k4', 'easy', 'دي العناصر الأساسية للمناخ.'),
                    mcq('l5q2', 'الحرارة بتقل كل ما اتجهنا:', ['نحو القطبين', 'نحو خط الاستواء', 'نحو الشرق'], 0, 'k3', 'medium', 'خطوط العرض بتحدد كمية الإشعاع.'),
                    tfq('l5q3', 'الرياح بتحركها فروق الضغط الجوي.', 0, 'k3', 'medium', 'الهواء بيتحرك من الضغط العالي للواطي.'),
                ],
            },
            {
                id: 'l6',
                title: 'المياه والأنهار',
                minutes: 17,
                summary: 'نهر النيل هو شريان الحياة في مصر، ومياهه بتيجي من الهضبة الإثيوبية وبحيرة فيكتوريا.',
                points: [
                    'النيل أطول أنهار العالم تقريبًا.',
                    'الفيضان بيخصّب الأرض.',
                    'السد العالي نظّم تدفق المياه.',
                ],
                practice: [
                    mcq('l6q1', 'أهم مصدر للمياه العذبة في مصر:', ['نهر النيل', 'البحر المتوسط', 'الأمطار'], 0, 'k4', 'easy', 'النيل هو المصدر الرئيسي.'),
                    mcq('l6q2', 'أهم فايدة لفيضان النيل زمان:', ['تخصيب التربة', 'زيادة الملوحة', 'تجفيف الأراضي'], 0, 'k5', 'medium', 'الطمي كان بيخصّب الأرض.'),
                    tfq('l6q3', 'السد العالي ساعد في تنظيم تدفق المياه على مدار السنة.', 0, 'k5', 'medium', 'السد خزّن المياه ونظّم الصرف.'),
                ],
            },
        ],
    },
    {
        id: 'u3',
        title: 'الوحدة الثالثة: التاريخ المصري القديم',
        lessons: [
            {
                id: 'l7',
                title: 'الحضارة المصرية القديمة',
                minutes: 21,
                summary: 'الحضارة المصرية قامت على ضفاف النيل، وظهر فيها الكتابة الهيروغليفية والدولة المركزية.',
                points: [
                    'الكتابة الهيروغليفية من أقدم الكتابات.',
                    'الوحدة بين القطرين بدأت على يد مينا.',
                    'الزراعة كانت أساس الاقتصاد.',
                ],
                practice: [
                    mcq('l7q1', 'الكتابة المصرية القديمة تسمى:', ['الهيروغليفية', 'المسمارية', 'اللاتينية'], 0, 'k4', 'easy', 'الهيروغليفية هي كتابة المصري القديم.'),
                    mcq('l7q2', 'اللي وحّد القطرين في مصر القديمة:', ['مينا', 'رمسيس الثاني', 'أحمس'], 0, 'k6', 'medium', 'مينا وحّد الوجهين القبلي والبحري.'),
                    tfq('l7q3', 'الزراعة كانت أساس اقتصاد مصر القديمة.', 0, 'k5', 'easy', 'النيل والزراعة كانوا أساس الاقتصاد.'),
                ],
            },
            {
                id: 'l8',
                title: 'مقارنة الأسرات والعصور',
                minutes: 18,
                summary: 'العصور المصرية القديمة اتقسمت: الدولة القديمة، الوسطى، الحديثة، وكل عصر له إنجازاته.',
                points: [
                    'الدولة القديمة: الأهرامات.',
                    'الدولة الوسطى: تنظيم الري.',
                    'الدولة الحديثة: الإمبراطورية والفتوحات.',
                ],
                practice: [
                    mcq('l8q1', 'الأهرامات بترجع لعصر:', ['الدولة القديمة', 'الدولة الحديثة', 'العصر اليوناني'], 0, 'k6', 'medium', 'الأهرامات من إنجازات الدولة القديمة.'),
                    mcq('l8q2', 'أهم ما اتميّزت بيه الدولة الحديثة:', ['الفتوحات والإمبراطورية', 'بناء الأهرامات', 'اختراع الكتابة'], 0, 'k6', 'medium', 'الدولة الحديثة فيها توسع عسكري كبير.'),
                    tfq('l8q3', 'تنظيم الري من إنجازات الدولة الوسطى.', 0, 'k6', 'hard', 'الدولة الوسطى اهتمت بمشاريع الري.'),
                ],
            },
        ],
    },
];

export let LESSONS: Lesson[] = UNITS.reduce<Lesson[]>((all, unit) => all.concat(unit.lessons), []);

export let BANK: Question[] = LESSONS.reduce<Question[]>((all, lesson) => all.concat(lesson.practice), []);

export function findLesson(id: string | null): Lesson | undefined {
    return LESSONS.find((lesson) => lesson.id === id);
}

export function unitOf(lessonId: string): Unit | undefined {
    return UNITS.find((unit) => unit.lessons.some((lesson) => lesson.id === lessonId));
}

export function lessonQuestions(lessonId: string): Question[] {
    return findLesson(lessonId)?.practice ?? [];
}

export function bankFor(unitId: string): Question[] {
    const unit = UNITS.find((item) => item.id === unitId);
    return unit ? unit.lessons.reduce<Question[]>((all, lesson) => all.concat(lesson.practice), []) : [];
}

export let EXAMS: Exam[] = [
    {
        id: 'x1',
        title: 'امتحان شامل - الوحدتين الأولى والتانية',
        minutes: 30,
        passPct: 50,
        attempts: 2,
        covers: 'الوحدة الأولى والوحدة الثانية',
        questions: [...bankFor('u1'), ...bankFor('u2'), ...bankFor('u3')].slice(0, 20),
    },
    {
        id: 'x2',
        title: 'امتحان شامل - الترم كامل',
        minutes: 30,
        passPct: 50,
        attempts: 2,
        covers: 'الوحدات الثلاثة',
        questions: [...BANK].slice(0, 20),
    },
];

export function findExam(id: string | null): Exam | undefined {
    return EXAMS.find((exam) => exam.id === id);
}


// ── تحميل المحتوى من قاعدة البيانات (بيستبدل البيانات الثابتة بعد ما يوصل) ──
export type Assessment = {
    id: string;
    title: string;
    kind: 'book' | 'mock';
    minutes: number;
    passPct: number;
    attempts: number;
    questions: Question[];
};

export type ContentBundle = {
    course: typeof COURSE;
    units: Unit[];
    exams: Exam[];
    topics: Topic[];
    reviews?: Review[];
    assessments?: Assessment[];
};

export let REVIEWS: Review[] = [];
export let ASSESSMENTS: Assessment[] = [];

export function hydrateContent(next: ContentBundle) {
    COURSE = next.course;
    UNITS = next.units;
    EXAMS = next.exams;
    TOPICS = next.topics;
    REVIEWS = next.reviews ?? [];
    ASSESSMENTS = next.assessments ?? [];
    // لازم نعيد بناء قائمة الدروس عشان findLesson و unitOf يشوفوا المحتوى الجديد
    LESSONS = UNITS.reduce<Lesson[]>((all, unit) => all.concat(unit.lessons), []);
    BANK = LESSONS.reduce<Question[]>((all, lesson) => all.concat(lesson.practice), []);
}

export function totalLessons() {
    return UNITS.reduce((count, unit) => count + unit.lessons.length, 0);
}

export function contentLoaded() {
    return UNITS.length > 0;
}
