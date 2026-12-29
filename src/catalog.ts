export type Level = { id: string; label: string; note: string; live: boolean };

export type Stage = { id: string; levelId: string; num: string; label: string; note: string };

export type Subject = {
    id: string;
    label: string;
    short: string;
    color: string;
    live: boolean;
    note: string;
};

export type Course = {
    id: string;
    subjectId: string;
    stageId: string;
    term: string;
    price: number;
    lessons: number;
    live: boolean;
};

export type Payment = { id: string; label: string; note: string; kind: 'instant' | 'code' | 'offline' };

export const LEVELS: Level[] = [
    { id: 'prep', label: 'المرحلة الإعدادية', note: 'أولى وتانية وتالتة إعدادي', live: true },
    { id: 'primary', label: 'المرحلة الابتدائية', note: 'قريبًا', live: false },
    { id: 'secondary', label: 'المرحلة الثانوية', note: 'قريبًا', live: false },
];

export const STAGES: Stage[] = [
    { id: 'p1', levelId: 'prep', num: '١', label: 'الأول الإعدادي', note: 'المحتوى متاح' },
    { id: 'p2', levelId: 'prep', num: '٢', label: 'الثاني الإعدادي', note: 'المحتوى بيتنزل أول الترم' },
    { id: 'p3', levelId: 'prep', num: '٣', label: 'الثالث الإعدادي', note: 'المحتوى بيتنزل أول الترم' },
];

export function findLevel(id: string): Level | undefined {
    return LEVELS.find((level) => level.id === id);
}

export function gradesOf(levelId: string): Stage[] {
    return STAGES.filter((stage) => stage.levelId === levelId);
}

export const SUBJECTS: Subject[] = [
    { id: 'social', label: 'الدراسات الاجتماعية', short: 'اجتماعيات', color: '#c8102e', live: true, note: 'تاريخ وجغرافيا' },
    { id: 'ict', label: 'الحاسب الآلي', short: 'ICT', color: '#101a2e', live: false, note: 'قريبًا' },
    { id: 'arabic', label: 'اللغة العربية', short: 'عربي', color: '#8e1224', live: false, note: 'قريبًا' },
    { id: 'english', label: 'اللغة الإنجليزية', short: 'English', color: '#24304d', live: false, note: 'قريبًا' },
    { id: 'science', label: 'العلوم', short: 'علوم', color: '#3b4763', live: false, note: 'قريبًا' },
    { id: 'math', label: 'الرياضيات', short: 'رياضة', color: '#5b6478', live: false, note: 'قريبًا' },
];

export const COURSES: Course[] = [
    { id: 'social-p1-t1', subjectId: 'social', stageId: 'p1', term: 'الترم الأول', price: 150, lessons: 11, live: true },
    { id: 'social-p2-t1', subjectId: 'social', stageId: 'p2', term: 'الترم الأول', price: 150, lessons: 10, live: true },
    { id: 'social-p3-t1', subjectId: 'social', stageId: 'p3', term: 'الترم الأول', price: 150, lessons: 12, live: true },
];

export const PAYMENTS: Payment[] = [
    { id: 'center', label: 'كود من السنتر', note: 'كارت بتشتريه كاش من السنتر أو المكتبة، وتكتب الكود هنا.', kind: 'code' },
    { id: 'wallet', label: 'فودافون كاش', note: 'تحوّل على محفظة المدرس وتبعت صورة الإيصال على واتساب.', kind: 'instant' },
    { id: 'instapay', label: 'إنستاباي', note: 'تحويل فوري من تطبيق بنكك على حساب المنصة.', kind: 'instant' },
    { id: 'card', label: 'فيزا / ماستركارد', note: 'بوابة دفع آمنة، والكورس بيفتح لوحده بعد التأكيد.', kind: 'instant' },
    { id: 'fawry', label: 'فوري / أمان', note: 'تاخد كود وتدفع كاش في أي منفذ خلال ٢٤ ساعة.', kind: 'offline' },
];

export function courseKey(subjectId: string, stageId: string): string {
    return `${subjectId}-${stageId}-t1`;
}

export function findCourse(id: string): Course | undefined {
    return COURSES.find((course) => course.id === id);
}

export function courseFor(subjectId: string, stageId: string): Course | undefined {
    return findCourse(courseKey(subjectId, stageId));
}

export function findStage(id: string): Stage | undefined {
    return STAGES.find((stage) => stage.id === id);
}

export function findSubject(id: string): Subject | undefined {
    return SUBJECTS.find((subject) => subject.id === id);
}

export function findPayment(id: string | null): Payment | undefined {
    return id ? PAYMENTS.find((payment) => payment.id === id) : undefined;
}

export const TERMS_VERSION = 'نسخة ١.١ - ٢٩ ديسمبر ٢٠٢٦';

export const TERMS: { heading: string; body: string }[] = [
    {
        heading: '١) الحساب شخصي',
        body: 'الحساب باسم الطالب وبستخدمه هو بس. ممنوع تسليم الباسورد أو كود الكورس لحد تاني.',
    },
    {
        heading: '٢) جهاز واحد',
        body: 'الحساب بيتربط بأول جهاز بيدخل منه. أي دخول من جهاز تاني بيقفل الحساب لحد ما المدرس يراجعه ويفتحه.',
    },
    {
        heading: '٣) المحتوى ملك المنصة',
        body: 'الفيديوهات والملازم والأسئلة للمذاكرة الشخصية. ممنوع تحميلها أو إعادة نشرها أو بيعها.',
    },
    {
        heading: '٤) الامتحانات',
        body: 'الامتحان بيتحل فردي. النتيجة بتتسجل باسم الطالب وبتظهر للمدرس.',
    },
    {
        heading: '٥) الدفع والاشتراك',
        body: 'الاشتراك بكورس واحد أو أكتر. الكورس بيفتح بعد تأكيد الدفع أو بعد كود السنتر، والكود المستخدم مش بيترجع.',
    },
    {
        heading: '٦) البيانات',
        body: 'بنحفظ الاسم ورقم الموبايل والإيميل والمرحلة ونتايج الامتحانات وبصمة الجهاز وتسجيل الموافقة، وبنسخدمها لتشغيل المنصة بس.',
    },
];
