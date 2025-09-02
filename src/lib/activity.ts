import { faker } from '@faker-js/faker';
import type { Activity, ActivityType } from '@/types';
import { getUsers } from './users';

let mockActivities: Activity[] = [];

const generateActivities = async () => {
    if (mockActivities.length > 0) return;

    const users = await getUsers();
    const activities: Activity[] = [];
    const activityTypes: ActivityType[] = ['user', 'announcement', 'event', 'class'];

    const activityTextTemplates: Record<ActivityType, string[]> = {
        user: [
            'added a new student: ',
            'registered a new parent: ',
            'updated the profile of: ',
        ],
        announcement: [
            'posted a new announcement: "',
            'updated an announcement: "',
        ],
        event: [
            'created a new event: "',
            'updated an event: "',
            'cancelled an event: "',
        ],
        class: [
            'created a new class: ',
            'assigned a teacher to: ',
            'updated student roster for: ',
        ]
    };

    for (let i = 0; i < 20; i++) {
        const user = faker.helpers.arrayElement(users.filter(u => u.role === 'admin' || u.role === 'staff'));
        const type = faker.helpers.arrayElement(activityTypes);
        
        let text = faker.helpers.arrayElement(activityTextTemplates[type]);
        
        if (type === 'user') {
            text += faker.person.fullName();
        } else if (type === 'announcement' || type === 'event') {
            text += faker.lorem.sentence(4) + '"';
        } else if (type === 'class') {
            text += `Grade ${faker.number.int({min: 1, max: 12})} ${faker.word.noun()}`;
        }

        activities.push({
            id: faker.string.uuid(),
            type,
            text,
            timestamp: faker.date.recent({ days: 7 }),
            userName: user.name,
            userAvatar: user.avatarUrl || ''
        });
    }

    mockActivities = activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};


export const getActivities = async (): Promise<Activity[]> => {
    if (mockActivities.length === 0) {
        await generateActivities();
    }
    return Promise.resolve(mockActivities);
};