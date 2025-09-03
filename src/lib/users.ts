
import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';

let mockUsers: User[] = [];

const studentNames = [
    'Aahan Vijayakumar', 'Aarav Rajasekaran', 'Daksh Kochar', 'Diya Shree', 'Smithin Joshua', 'Jason Williams', 
    'Sahana Issrani', 'Samaksh Dey', 'Mohammad Arsh', 'Mukund Bhandari', 'Skanda Vinod', 'Sriram Harivanam', 
    'Taewon Kim', 'Tej Sushil Jethwani', 'V. Kriti', 'Jungu Hwang', 'Rushin Balamurugan', 'Aashna Verma', 
    'Aadit Veer Bagga', 'Maya Madhushankar', 'Afrina Taksin', 'Aishwarya Venkateswaran', 'Akshith Alex', 
    'Ammeya Vijay Yesudas', 'Arshita M R', 'Arya Hari', 'Hana Maryam Yunus', 'Jayasujeethra Jayapradeep', 
    'Kharthikeyan Sourirajan', 'Rida Mahmood Sait', 'S. S Vivan Adithya', 'Saikarthic Jaganath', 'Sanjana Kumar', 
    'Seung Hee Na', 'Sia Sara Joseph', 'Siddhi Jain', 'Tanvi Kothari', 'Vidhith Jain', 'Aarna Ashwin Shekher', 
    'Kirat Yokar Yoheesan', 'Siddharth Vasudev Sriram', 'V. Shri Vikruti', 'Mohammed Ayaan Raidd Khan', 
    'Maaya Kannan', 'Anika Reddy Bojjala', 'Adithya Rajesh', 'Maria Tania', 'Moshe David Jaykar', 
    'Samiksha Muthu Rajan', 'Joowon Cho', 'Yejun Cho', 'Arrvvin Sai Ratinam', 'Tasha J Christy', 
    'Meera Amritha Arul', 'Aarush A.', 'Aditya Jaiganesh', 'Adhvaitha Goutham', 'D. Pooja Venkata Harini', 
    'Dhritih Sai Chigurukota', 'Faaz Mohamed', 'Krish Kishore Kumar', 'Riya Vishal', 'Mithun Mahadev K', 
    'Shakthivel Narendran', 'Nikaash Jonah Martin', 'Nivaan Vijay', 'Riya Thameem', 'Seo Yeon Heo', 
    'T. U. Vishal Karthikeyan', 'Viransh Chopra', 'Soyul Bae', 'Saranya Pakki'
];

const teacherNames = [
    'Suyash Saraf', 'Anil Saraf', 'Stuti Saraf', 'Kavita Saraf', 'Muthu Annapoorani', 'Shriram Nandakumar', 
    'Jayashree Venkat', 'Bose Rajesh', 'Nivedita Naidu', 'Zehra Nakhath', 'Sumita', 'Roopa Radhakrishnan', 
    'Jerin Aloysious', 'Beneeta Xavier', 'Shrinidhi S Kumar', 'Subash S', 'Umamageshwari S', 'Kirthika S', 
    'Sherin Pauline', 'Manjula Vaidyanathan', 'Peter Vinoj Arockia Dass', 'Jasmine Kaur Sawhney', 'P. Subalakshmi', 
    'Bhaskar Bharadwaj Bhuyan', 'Shivangi', 'A. G. Mythile', 'Arun Joshi', 'Scarlet Grey', 'Barnana Goswami', 
    'Serrena Joy', 'Logeshwari Balasubramaniyam', 'Mohan Raj', 'Monica Premini', 'Jaisanjay K H', 
    'PYP Coordinator', 'Abil Michael Kurishinkal', 'Rajpradeep M', 'Sandhya Srinivasan', 'Manoj Kumar', 
    'Kankana Biswas', 'Nikhil V', 'Archana Venkatachalam', 'Vikram Rathore', 'Mariam Ali K K I Mohamed Ali', 
    'Yashaswini Ravishankar Pandit', 'John Joshua', 'D. Ranjani', 'Savitha Sethuraman', 'Neena Sheff', 
    'Swathy Konikkara', 'Solomon Victor', 'Aman Kumar', 'Deepika', 'Prathibha Muuralidhar Rao', 
    'Swathi Raghu Kallur', 'Remya S', 'Monisha Timple P', 'Harini P', 'S Rupika', 'Issac Veshal E', 
    'Sourav R.S. Nair', 'Nirmala M', 'Pavithran K', 'Dhaya Xavier X', 'C Pratheema', 'S. Emanraj', 
    'Simon D', 'Prasanna Velamuri', 'Rathimaria CMJ', 'Aparna Ram', 'D. Michael Raj', 'Saraswathi Manivannan', 'Kameshwaran M'
];

const generateEmail = (name: string): string => {
    const nameParts = name.toLowerCase().replace(/\./g, '').split(' ');
    if (nameParts.length === 1) {
        return `${nameParts[0]}@alphabet.school`;
    }
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join('');
    return `${firstName}.${lastName}@alphabet.school`;
};

const generateUsers = () => {
    if (mockUsers.length > 0) return;

    // Admin
    mockUsers.push({
        id: 'user-admin-01',
        name: 'Admin User',
        email: 'admin@alphabet.school',
        role: 'admin',
        avatarUrl: `https://i.pravatar.cc/150?u=user-admin-01`,
        lastSeen: faker.date.recent({ days: 1 })
    });

    // Teachers
    teacherNames.forEach((name, index) => {
        const id = `user-staff-${String(index + 1).padStart(2, '0')}`;
        mockUsers.push({
            id,
            name,
            email: generateEmail(name),
            role: 'staff',
            avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
            classIds: [],
            canPostAnnouncements: faker.datatype.boolean(),
            lastSeen: faker.date.recent({ days: 7 }),
        });
    });

    const students: User[] = [];
    const parents: User[] = [];

    // Students and Parents
    studentNames.forEach((name, index) => {
        const studentId = `user-student-${String(index + 1).padStart(2, '0')}`;
        const parentId = `user-parent-${String(index + 1).padStart(2, '0')}`;
        const studentLastName = name.split(' ').slice(1).join(' ') || name.split(' ')[0];

        const student: User = {
            id: studentId,
            name,
            email: generateEmail(name),
            role: 'student',
            avatarUrl: `https://i.pravatar.cc/150?u=${studentId}`,
            classIds: [],
            parentIds: [parentId],
            totalPoints: 0,
            attendanceStats: {
                present: faker.number.int({ min: 15, max: 20 }),
                absent: faker.number.int({ min: 0, max: 2 }),
                late: faker.number.int({ min: 0, max: 3 }),
                earlyExit: faker.number.int({ min: 0, max: 1 }),
            },
            lastSeen: faker.date.recent({ days: 7 }),
        };
        students.push(student);

        const parentName = `${faker.person.firstName()} ${studentLastName}`;
        const parent: User = {
            id: parentId,
            name: parentName,
            email: generateEmail(parentName),
            role: 'parent',
            avatarUrl: `https://i.pravatar.cc/150?u=${parentId}`,
            childrenIds: [studentId],
            lastSeen: faker.date.recent({ days: 7 }),
        };
        parents.push(parent);
    });
    
    mockUsers.push(...students, ...parents);
};

export const getUsers = async (): Promise<User[]> => {
    if(mockUsers.length === 0) {
        generateUsers();
    }
    return Promise.resolve(mockUsers);
};

export const addUser = async (user: Omit<User, 'id'>): Promise<User> => {
    const id = faker.string.uuid();
    const newUser: User = { 
        ...user, 
        id,
        avatarUrl: user.avatarUrl || `https://i.pravatar.cc/150?u=${id}`,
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
