

import { faker } from '@faker-js/faker';
import type { SchoolClass, User, Department } from '@/types';
import { getUsers } from './users';

let mockClasses: SchoolClass[] = [];

const generateClasses = async () => {
    if (mockClasses.length > 0) return;

    const users = await getUsers();
    const teachers = users.filter(u => u.role === 'staff');
    const students = users.filter(u => u.role === 'student');
    
    if (teachers.length === 0 || students.length === 0) return;

    let teacherIndex = 0;

    const createClass = (name: string, grade: string, department: Department, studentIds: string[]) => {
        if (teacherIndex >= teachers.length) teacherIndex = 0; // Cycle through teachers
        const teacher = teachers[teacherIndex++];
        
        const newClass: SchoolClass = {
            id: faker.string.uuid(),
            name: name,
            description: `A standard curriculum for ${name}.`,
            teacherId: teacher.id, // Assign a homeroom teacher
            studentIds: studentIds,
            grade: grade,
            department: department,
        };
        
        mockClasses.push(newClass);

        // Assign class to teacher's responsibilities (as homeroom)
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

    // Distribute all students across grades 1-12 and sections A/B
    const studentsByGradeAndSection: Record<string, User[]> = {};
    students.forEach((student, index) => {
        const gradeLevel = (index % 12) + 1;
        const section = (index % 2 === 0) ? 'A' : 'B';
        const gradeSectionKey = `Grade ${gradeLevel} ${section}`;
        if (!studentsByGradeAndSection[gradeSectionKey]) {
            studentsByGradeAndSection[gradeSectionKey] = [];
        }
        studentsByGradeAndSection[gradeSectionKey].push(student);
    });

    // Create classes for each grade and section
    for (let gradeLevel = 1; gradeLevel <= 12; gradeLevel++) {
        for (const section of ['A', 'B']) {
            const grade = `Grade ${gradeLevel}`;
            const className = `${grade} ${section}`;
            const gradeStudents = studentsByGradeAndSection[className] || [];
            
            if (gradeStudents.length === 0) continue;

            const studentIds = gradeStudents.map(s => s.id);
            let department: Department;

            if (gradeLevel <= 5) department = 'PYP';
            else if (gradeLevel <= 10) department = 'MYP';
            else department = 'DP';
            
            createClass(className, grade, department, studentIds);
        }
    }
};


// Note: This needs to be called, but since it's async, we can't do it at the top level.
// We will call it inside getClasses to ensure data is generated.

export const getClasses = async (): Promise<SchoolClass[]> => {
    if (mockClasses.length === 0) {
        await generateClasses();
    }
    
    const customSort = (a: SchoolClass, b: SchoolClass) => {
        const regex = /Grade (\d+) ([A-B])/;
        const matchA = a.name.match(regex);
        const matchB = b.name.match(regex);

        if (matchA && matchB) {
            const gradeA = parseInt(matchA[1], 10);
            const sectionA = matchA[2];
            const gradeB = parseInt(matchB[1], 10);
            const sectionB = matchB[2];

            if (gradeA !== gradeB) {
                return gradeA - gradeB;
            }
            return sectionA.localeCompare(sectionB);
        }
        
        return a.name.localeCompare(b.name);
    };
    
    return Promise.resolve(mockClasses.sort(customSort));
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
