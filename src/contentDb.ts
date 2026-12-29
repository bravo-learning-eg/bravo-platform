// تحميل المحتوى الدراسي (المقررات، الوحدات، الدروس، الأسئلة، الامتحانات) من Supabase.
// لو التحميل فشل، المنصة بتكمل على المحتوى الثابت اللي في content.ts.

import { rest } from './sb';
import { hydrateContent, type ContentBundle } from './content';
import type { Exam, Question, Topic, Unit } from './content';

type Row = Record<string, unknown>;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const num = (value: unknown): number => (typeof value === 'number' ? value : Number(value) || 0);
const list = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);

export async function loadContent(gradeId = 'p1', staff = false): Promise<boolean> {
    try {
        const [courses, units, lessons, topics, questions, options, quizzes, quizQuestions, videos, questionTopics, extraVideos, lessonTopics, resources, grades, assessmentRows, assessmentQuestionRows] = await Promise.all([
            rest.select<Row>('courses', 'select=*&order=created_at.asc'),
            rest.select<Row>('units', 'select=*&order=sort_order.asc'),
            rest.select<Row>('lessons', 'select=*&order=sort_order.asc'),
            rest.select<Row>('topics', 'select=*'),
            rest.select<Row>('questions', 'select=*&order=created_at.asc'),
            rest.select<Row>('question_options', 'select=*&order=sort_order.asc'),
            rest.select<Row>('quizzes', 'select=*'),
            rest.select<Row>('quiz_questions', 'select=*&order=sort_order.asc'),
            rest.select<Row>('lesson_videos', 'select=*'),
            rest.select<Row>('question_topics', 'select=*'),
            rest.select<Row>('rt_videos', 'select=*').catch(() => [] as Row[]),
            rest.select<Row>('lesson_topics', 'select=*').catch(() => [] as Row[]),
            rest.select<Row>('resources', 'select=*').catch(() => [] as Row[]),
            rest.select<Row>('academic_grades', 'select=id,slug,name').catch(() => [] as Row[]),
            rest.select<Row>('assessments', 'select=*&order=sort_order.asc').catch(() => [] as Row[]),
            rest.select<Row>('assessment_questions', 'select=*&order=sort_order.asc').catch(() => [] as Row[]),
        ]);

        if (!courses.length || !units.length || !lessons.length) return false;

        const wanted = `social-${gradeId}-t1`;
        const course = courses.find((row) => text(row.slug) === wanted) ?? courses[0];
        const courseId = text(course.id);
        const courseUnits = units.filter((row) => text(row.course_id) === courseId);
        const courseLessons = lessons.filter((row) => courseUnits.some((unit) => text(unit.id) === text(row.unit_id)));

        const optionsByQuestion = new Map<string, Row[]>();
        for (const row of options) {
            const key = text(row.question_id);
            optionsByQuestion.set(key, [...(optionsByQuestion.get(key) ?? []), row]);
        }

        const topicSlug = new Map<string, string>();
        for (const row of topics) topicSlug.set(text(row.id), text(row.slug));

        const topicByQuestion = new Map<string, string>();
        for (const row of questionTopics) {
            topicByQuestion.set(text(row.question_id), topicSlug.get(text(row.topic_id)) ?? '');
        }

        const toQuestion = (row: Row): Question => {
            const optionRows = optionsByQuestion.get(text(row.id)) ?? [];
            const answer = Math.max(0, optionRows.findIndex((option) => option.is_correct === true));
            const rawType = text(row.question_type) || 'mcq';
            return {
                id: text(row.slug),
                type: rawType as Question['type'],
                text: text(row.question_text),
                options: optionRows.map((option) => text(option.option_text)),
                answer,
                topicId: topicByQuestion.get(text(row.id)) ?? '',
                difficulty: (text(row.difficulty) as Question['difficulty']) || 'medium',
                explanation: text(row.explanation),
                modelAnswer: text(row.model_answer),
                source: text(row.source) || text(row.book_page),
                correction: text(row.correction),
                image: text(row.image),
                imageZoom: text(row.image_zoom),
            };
        };

        const questionsById = new Map<string, Row>();
        for (const row of questions) questionsById.set(text(row.id), row);

        const quizQuestionsByQuiz = new Map<string, string[]>();
        for (const row of quizQuestions) {
            const key = text(row.quiz_id);
            quizQuestionsByQuiz.set(key, [...(quizQuestionsByQuiz.get(key) ?? []), text(row.question_id)]);
        }

        const quizByLesson = new Map<string, Row>();
        const examQuizzes: Row[] = [];
        for (const quiz of quizzes) {
            if (text(quiz.quiz_type) === 'mock_exam') examQuizzes.push(quiz);
            else if (text(quiz.lesson_id)) quizByLesson.set(text(quiz.lesson_id), quiz);
        }

        const videoByLesson = new Map<string, string>();
        for (const row of videos) videoByLesson.set(text(row.lesson_id), text(row.video_asset_id));
        // لينكات الفيديو اللي المدرس بيحطها من لوحته
        for (const row of extraVideos) {
            const key = text(row.lesson_id);
            if (key && text(row.url)) videoByLesson.set(key, text(row.url));
        }

        // مهارات كل درس
        const skillsByLesson = new Map<string, string[]>();
        for (const row of lessonTopics) {
            const topicRow = topics.find((item) => text(item.id) === text(row.topic_id));
            const name = topicRow ? text(topicRow.name) : '';
            if (!name) continue;
            const key = text(row.lesson_id);
            skillsByLesson.set(key, [...(skillsByLesson.get(key) ?? []), name]);
        }

        const lessonsByUnit = new Map<string, Row[]>();
        for (const row of courseLessons) {
            const key = text(row.unit_id);
            lessonsByUnit.set(key, [...(lessonsByUnit.get(key) ?? []), row]);
        }

        const gradeRow = grades.find((row) => text(row.id) === text(course.grade_id));
        const builtUnitsAll: Unit[] = courseUnits.map((unit) => ({
            id: text(unit.slug) || text(unit.id),
            title: text(unit.title),
            lessons: (lessonsByUnit.get(text(unit.id)) ?? []).map((lesson) => {
                const quiz = quizByLesson.get(text(lesson.id));
                const questionIds = quiz ? quizQuestionsByQuiz.get(text(quiz.id)) ?? [] : [];
                const practice = questionIds
                    .map((id) => questionsById.get(id))
                    .filter((row): row is Row => Boolean(row))
                    .map((row) => toQuestion(row));
                return {
                    id: text(lesson.slug) || text(lesson.id),
                    title: text(lesson.title),
                    minutes: num(lesson.estimated_minutes),
                    summary: text(lesson.description),
                    points: list(lesson.points),
                    summaryPoints: list(lesson.summary_points),
                    video: videoByLesson.get(text(lesson.id)),
                    skills: skillsByLesson.get(text(lesson.id)) ?? [],
                    practice,
                };
            }),
        }));

        // الوحدات اللي كل دروسها لسه مجدولة مش بتظهر للطالب
        const builtUnits = staff ? builtUnitsAll : builtUnitsAll.filter((unit) => unit.lessons.length > 0);

        const builtExams: Exam[] = examQuizzes.map((quiz) => {
            const questionIds = quizQuestionsByQuiz.get(text(quiz.id)) ?? [];
            return {
                id: text(quiz.slug).replace(/^exam-/, '') || text(quiz.id),
                title: text(quiz.title),
                minutes: num(quiz.duration_minutes),
                passPct: num(quiz.pass_percentage),
                attempts: num(quiz.attempts_allowed),
                covers: '',
                questions: questionIds
                    .map((id) => questionsById.get(id))
                    .filter((row): row is Row => Boolean(row))
                    .map(toQuestion),
            };
        });

        const bundle: ContentBundle = {
            course: {
                id: text(course.slug) || courseId,
                name: text(course.title),
                stage: 'إعدادي',
                grade: text(gradeRow?.name) || 'الصف الأول الإعدادي',
                gradeId: text(gradeRow?.slug) || 'p1',
                term: 'الترم الأول',
                termId: 't1',
                line: text(course.title),
            },
            units: builtUnits,
            exams: builtExams,
            topics: topics
                .filter((row) => text(row.course_id) === courseId)
                .map((row) => ({ id: text(row.slug) || text(row.id), name: text(row.name) }) as Topic),
            reviews: resources
                .filter((row) => text(row.course_id) === courseId)
                .map((row) => ({ title: text(row.title), url: text(row.file_url) })),
            assessments: assessmentRows
                .filter((row) => text(row.course_id) === courseId)
                .map((row) => ({
                    id: text(row.slug) || text(row.id),
                    title: text(row.title),
                    kind: text(row.kind) === 'book' ? 'book' : 'mock',
                    minutes: num(row.duration_minutes) || 30,
                    passPct: num(row.pass_percentage) || 50,
                    attempts: num(row.attempts_allowed) || 3,
                    questions: assessmentQuestionRows
                        .filter((item) => text(item.assessment_id) === text(row.id))
                        .map((item) => {
                            const opts = Array.isArray(item.options) ? (item.options as unknown[]).map((value) => String(value)) : [];
                            const answer = opts.length ? Math.max(0, num(item.correct_index)) : 0;
                            return {
                                id: text(item.slug) || text(item.id),
                                type: (text(item.question_type) || 'mcq') as Question['type'],
                                text: text(item.question_text),
                                options: opts,
                                answer,
                                topicId: '',
                                difficulty: 'medium' as Question['difficulty'],
                                explanation: '',
                                modelAnswer: text(item.model_answer),
                                source: text(item.source),
                                correction: text(item.correction),
                                image: text(item.image),
                                imageZoom: text(item.image_zoom),
                            } as Question;
                        }),
                })),
        };

        hydrateContent(bundle);
        return true;
    } catch {
        return false;
    }
}
