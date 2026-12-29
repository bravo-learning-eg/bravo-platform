import type { DB, Selection, User } from './store';

export type RegisterInput = {
    name: string;
    phone: string;
    email: string;
    pass: string;
    stageId: string;
    subjects: string[];
    payment: string;
    code: string;
};

export type CodeInfo = { found: boolean; course_id?: string; term_id?: string; used?: boolean; mine?: boolean };

export type Ctx = {
    db: DB;
    user: User | null;
    device: string;
    other: boolean;
    ip: string;
    pick: Selection;
    setPick: (pick: Selection) => void;
    lessonId: string;
    setLessonId: (id: string) => void;
    examId: string;
    setExamId: (id: string) => void;
    saveDb: (db: DB) => void;
    patchUser: (id: string, patch: Partial<User>) => void;
    login: (identifier: string, pass: string) => Promise<string | null>;
    register: (input: RegisterInput) => Promise<string | null>;
    redeemCode: (code: string) => Promise<string | null>;
    lookupCode: (code: string) => Promise<CodeInfo>;
    reload: () => Promise<void>;
    reloadContent: () => Promise<void>;
    setPayment: (method: string) => Promise<void>;
    logout: () => void;
    toggleDevice: () => void;
    ready: boolean;
    savedMessage: string;
};
