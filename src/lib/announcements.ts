
import { faker } from '@faker-js/faker';
import type { Announcement, AnnouncementTargetType, Department, AnnouncementCategory } from '@/types';
import { getUsers } from './users';

let mockAnnouncements: Announcement[] = [];

const sampleTitles = [
    "School Re-opening for the New Academic Year",
    "Annual Sports Day Announcement",
    "Parent-Teacher Meeting Schedule",
    "Notice Regarding Mid-term Examinations",
    "Library Books Return Reminder",
    "Inter-School Debate Competition",
    "Art & Craft Exhibition",
    "Holiday Notification for Winter Break",
    "Health and Safety Guidelines Update",
    "Call for Volunteers: Annual School Fete"
];

const categories: AnnouncementCategory[] = ["Academics", "Sports", "Events", "General", "IT"];

const generateAnnouncements = async () => {
    if (mockAnnouncements.length > 0) return;

    const users = await getUsers();
    const adminUser = users.find(u => u.role === 'admin')!;

    const targetTypes: AnnouncementTargetType[] = ['school', 'grade', 'department', 'staff'];
    const departments: Department[] = ['EYP', 'PYP', 'MYP', 'DP'];

    for (let i = 0; i < 15; i++) {
        const targetType = faker.helpers.arrayElement(targetTypes);
        let targetValues: string[] | undefined;

        if (targetType === 'grade') {
            targetValues = faker.helpers.arrayElements(Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`), { min: 1, max: 3 });
        } else if (targetType === 'department') {
            targetValues = faker.helpers.arrayElements(departments, { min: 1, max: 2 });
        }

        mockAnnouncements.push({
            id: faker.string.uuid(),
            title: faker.helpers.arrayElement(sampleTitles),
            content: faker.lorem.paragraphs({min: 2, max: 4}),
            author: adminUser.name,
            authorAvatar: adminUser.avatarUrl,
            createdAt: faker.date.recent(),
            targetType: targetType,
            targetValues: targetValues,
            category: faker.helpers.arrayElement(categories),
        });
    }
    // Sort by most recent
    mockAnnouncements.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};


export const getAnnouncements = async (): Promise<Announcement[]> => {
    if (mockAnnouncements.length === 0) {
       await generateAnnouncements();
    }
    return Promise.resolve(mockAnnouncements);
};

export const addAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt'>): Promise<Announcement> => {
    const newAnnouncement: Announcement = { 
        ...announcement, 
        id: faker.string.uuid(),
        createdAt: new Date(),
    };
    mockAnnouncements = [newAnnouncement, ...mockAnnouncements];
    return Promise.resolve(newAnnouncement);
};

export const deleteAnnouncement = async (announcementId: string): Promise<{ success: boolean }> => {
    const initialLength = mockAnnouncements.length;
    mockAnnouncements = mockAnnouncements.filter(a => a.id !== announcementId);
    return Promise.resolve({ success: mockAnnouncements.length < initialLength });
};
