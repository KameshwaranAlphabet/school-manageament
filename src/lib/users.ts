
import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';

let mockUsers: User[] = [];

const generateUsers = () => {
    if (mockUsers.length > 0) return;

    mockUsers = [
        { id: 'user-admin-01', name: 'Admin User', email: 'admin@alphabetschool.edu', role: 'admin', avatarUrl: `https://i.pravatar.cc/150?u=admin`, lastSeen: faker.date.recent({ days: 1 }) },
        { id: 'user-staff-01', name: 'Teacher Jane', email: 'jane.doe@alphabetschool.edu', role: 'staff', avatarUrl: `https://i.pravatar.cc/150?u=staff`, canPostAnnouncements: true, lastSeen: faker.date.recent({ days: 1 }) },
        { id: 'user-student-01', name: 'Student Sam', email: 'sam.smith@alphabetschool.edu', role: 'student', avatarUrl: `https://i.pravatar.cc/150?u=student`, parentIds: ['user-parent-01'], lastSeen: faker.date.recent({ days: 1 }), totalPoints: 0 },
        { id: 'user-parent-01', name: 'Parent Pat', email: 'pat.jones@example.com', role: 'parent', avatarUrl: `https://i.pravatar.cc/150?u=parent`, childrenIds: ['user-student-01'], lastSeen: faker.date.recent({ days: 1 }) },
    ];
    
    for (let i = 0; i < 20; i++) {
        const role = faker.helpers.arrayElement<Role>(['staff', 'student', 'parent']);
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const email = faker.internet.email({ firstName, lastName }).toLowerCase();
        const id = faker.string.uuid();
        const isStaff = role === 'staff';
        const isStudent = role === 'student';

        mockUsers.push({
            id,
            name: `${firstName} ${lastName}`,
            email,
            role,
            avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
            classIds: [],
            canPostAnnouncements: isStaff ? faker.datatype.boolean() : undefined,
            totalPoints: isStudent ? 0 : undefined,
            lastSeen: faker.date.recent({ days: 7 }),
        });
    }
};

generateUsers();

export const getUsers = async (): Promise<User[]> => {
    // This is to ensure that subsequent calls to getUsers() don't re-generate users
    // and wipe out changes made by other functions like updateUser.
    if(mockUsers.length === 0) {
        generateUsers();
    }
    return Promise.resolve(mockUsers);
};

export const addUser = async (user: Omit<User, 'id' | 'avatarUrl'>): Promise<User> => {
    const id = faker.string.uuid();
    const newUser: User = { 
        ...user, 
        id,
        avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
        lastSeen: new Date(),
    };
    mockUsers = [newUser, ...mockUsers];
    return Promise.resolve(newUser);
};


export const updateUser = async (updatedUser: User): Promise<User> => {
    mockUsers = mockUsers.map(user => user.id === updatedUser.id ? updatedUser : user);
    return Promise.resolve(updatedUser);
};

export const deleteUser = async (userId: string): Promise<{ success: boolean }> => {
    const initialLength = mockUsers.length;
    mockUsers = mockUsers.filter(user => user.id !== userId);
    return Promise.resolve({ success: mockUsers.length < initialLength });
};
