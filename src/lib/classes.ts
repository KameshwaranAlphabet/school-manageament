
import { faker } from '@faker-js/faker';
import type { SchoolClass, User, Department } from '@/types';
import { getUsers } from './users';

let mockClasses: SchoolClass[] = [];

const generateClasses = async () => {
    if (mockClasses.length > 0) return;

    const users = await getUsers();
    const teachers = users.filter(u => u.role === 'staff');
    const students = users.filter(u => u.role === 'student');
    const departments: Department[] = ['PYP', 'MYP', 'DP'];
    
    const pypSubjects = ['Homeroom', 'Mathematics', 'English', 'Science', 'Social Studies'];
    const mypSubjects = ['Language & Literature', 'Mathematics', 'Integrated Sciences', 'Individuals & Societies', 'Physical & Health Education'];
    const dpSubjects = ['Theory of Knowledge', 'History HL', 'Physics SL', 'English A LAL HL', 'Math AA SL'];

    if (teachers.length === 0 || students.length === 0) return;

    let teacherIndex = 0;

    const createClass = (name: string, grade: string, department: Department, studentIds: string[]) => {
        if (teacherIndex >= teachers.length) teacherIndex = 0; // Cycle through teachers
        const teacher = teachers[teacherIndex++];
        
        const newClass: SchoolClass = {
            id: faker.string.uuid(),
            name: name,
            description: `A standard curriculum for ${name}.`,
            teacherId: teacher.id,
            studentIds: studentIds,
            grade: grade,
            department: department,
        };
        
        mockClasses.push(newClass);

        // Assign class to teacher
        if (!teacher.classIds) teacher.classIds = [];
        teacher.classIds.push(newClass.id);
        
        // Assign class to students
        studentIds.forEach(studentId => {
            const studentUser = users.find(u => u.id === studentId);
            if (studentUser) {
                if (!studentUser.classIds) studentUser.classIds = [];
                studentUser.classIds.push(newClass.id);
            }
        });
    };

    // Distribute all students across grades 1-12
    const studentsByGrade: Record<string, User[]> = {};
    students.forEach((student, index) => {
        const gradeLevel = (index % 12) + 1;
        const grade = `Grade ${gradeLevel}`;
        if (!studentsByGrade[grade]) {
            studentsByGrade[grade] = [];
        }
        studentsByGrade[grade].push(student);
    });

    // Create classes for each grade
    for (let gradeLevel = 1; gradeLevel <= 12; gradeLevel++) {
        const grade = `Grade ${gradeLevel}`;
        const gradeStudents = studentsByGrade[grade] || [];
        if (gradeStudents.length === 0) continue;

        const studentIds = gradeStudents.map(s => s.id);

        if (gradeLevel <= 5) { // PYP
            pypSubjects.forEach(subject => {
                createClass(`${grade} ${subject}`, grade, 'PYP', studentIds);
            });
        } else if (gradeLevel <= 10) { // MYP
            mypSubjects.forEach(subject => {
                createClass(`${grade} ${subject}`, grade, 'MYP', studentIds);
            });
        } else { // DP
            dpSubjects.forEach(subject => {
                createClass(`${grade} ${subject}`, grade, 'DP', studentIds);
            });
        }
    }
};


// Note: This needs to be called, but since it's async, we can't do it at the top level.
// We will call it inside getClasses to ensure data is generated.

export const getClasses = async (): Promise<SchoolClass[]> => {
    if (mockClasses.length === 0) {
        await generateClasses();
    }
    return Promise.resolve(mockClasses);
};

export const addClass = async (classData: Omit<SchoolClass, 'id'>): Promise<SchoolClass> => {
    const gradeMatch = classData.name.match(/Grade \d+/);
    const grade = gradeMatch ? gradeMatch[0] : undefined;
    const newClass: SchoolClass = { ...classData, id: faker.string.uuid(), grade };
    mockClasses.push(newClass);
    return Promise.resolve(newClass);
};

export const updateClass = async (updatedClass: SchoolClass): Promise<SchoolClass> => {
    const gradeMatch = updatedClass.name.match(/Grade \d+/);
    const grade = gradeMatch ? gradeMatch[0] : undefined;
    const finalClass = { ...updatedClass, grade };
    mockClasses = mockClasses.map(c => c.id === updatedClass.id ? finalClass : c);
    return Promise.resolve(finalClass);
};

export const deleteClass = async (classId: string): Promise<{ success: boolean }> => {
    const initialLength = mockClasses.length;
    mockClasses = mockClasses.filter(c => c.id !== classId);
    return Promise.resolve({ success: mockClasses.length < initialLength });
};
