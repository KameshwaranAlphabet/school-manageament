

import { faker } from '@faker-js/faker';
import type { Message, Conversation, User, SchoolClass } from '@/types';
import { getUsers } from './users';
import { getClasses } from './classes';

let mockMessages: Message[] = [];
let mockConversations: Conversation[] = [];

const sampleMessages = [
    "Can we reschedule the meeting for tomorrow?",
    "I've submitted my assignment. Please check it.",
    "What are the topics for the upcoming test?",
    "I will be absent tomorrow due to a family emergency.",
    "Could you please explain the concept of photosynthesis again?",
    "Thank you for the feedback on my project.",
    "The homework for today is on page 56, right?",
    "Happy to help! Let me know if you have more questions.",
    "Let's discuss this during the parent-teacher meeting.",
    "The report is due this Friday. No extensions will be given."
];


const createMockConversation = (user1: User, user2: User) => {
    const existingConvo = mockConversations.find(c => 
        (c.participantIds.includes(user1.id) && c.participantIds.includes(user2.id))
    );
    if(existingConvo) return; // Don't create duplicate conversations

    const conversationId = faker.string.uuid();
    let lastMessage: Message | null = null;
    
    const messageCount = faker.number.int({ min: 1, max: 8 });
    for (let j = 0; j < messageCount; j++) {
        const sender = faker.helpers.arrayElement([user1, user2]);
        const hasImage = Math.random() > 0.9; // 10% chance of having an image
        const message: Message = {
            id: faker.string.uuid(),
            conversationId,
            senderId: sender.id,
            content: hasImage ? faker.lorem.sentence() : faker.helpers.arrayElement(sampleMessages),
            imageUrl: hasImage ? `https://picsum.photos/seed/${faker.string.uuid()}/400/300` : undefined,
            timestamp: faker.date.recent({ days: 30, refDate: new Date(Date.now() - (messageCount - j) * 60 * 60 * 1000) }),
            isRead: j < messageCount - 2, // Leave last few messages unread sometimes
        };
        mockMessages.push(message);
        lastMessage = message;
    }

    if (lastMessage) {
        mockConversations.push({
            id: conversationId,
            participantIds: [user1.id, user2.id],
            lastMessage: lastMessage,
        });
    }
};

const generateMessages = async () => {
    if (mockConversations.length > 0) return;

    const allUsers = await getUsers();
    const allClasses = await getClasses();

    const admin = allUsers.find(u => u.role === 'admin')!;
    const staff = allUsers.filter(u => u.role === 'staff');
    const students = allUsers.filter(u => u.role === 'student');
    const parents = allUsers.filter(u => u.role === 'parent');

    // Rule: Anyone can message admin
    staff.slice(0, 2).forEach(t => createMockConversation(t, admin));
    students.slice(0, 2).forEach(s => createMockConversation(s, admin));
    parents.slice(0, 2).forEach(p => createMockConversation(p, admin));

    // Rule: Teachers can message their students and their parents
    staff.forEach(teacher => {
        const classIds = teacher.classIds || [];
        const classesTaught = allClasses.filter(c => classIds.includes(c.id));
        const studentIdsInClasses = classesTaught.flatMap(c => c.studentIds);
        
        // Message a few students
        const studentsToMessage = students.filter(s => studentIdsInClasses.includes(s.id)).slice(0, 2);
        studentsToMessage.forEach(student => createMockConversation(teacher, student));

        // Message a few parents
        const parentIds = studentsToMessage.flatMap(s => s.parentIds || []);
        const uniqueParentIds = [...new Set(parentIds)];
        const parentsToMessage = parents.filter(p => uniqueParentIds.includes(p.id)).slice(0,1);
        parentsToMessage.forEach(parent => createMockConversation(teacher, parent));
    });

    // Rule: Parents can message teachers of their children
    parents.forEach(parent => {
        const childrenIds = parent.childrenIds || [];
        const children = students.filter(s => childrenIds.includes(s.id));
        const classIdsOfChildren = children.flatMap(c => c.classIds || []);
        const teachersOfChildren = staff.filter(t => (t.classIds || []).some(classId => classIdsOfChildren.includes(classId)));
        
        // Message one or two teachers
        teachersOfChildren.slice(0, 1).forEach(teacher => createMockConversation(parent, teacher));
    });

    mockConversations.sort((a, b) => b.lastMessage.timestamp.getTime() - a.lastMessage.timestamp.getTime());
};

export const getConversationsForUser = async (userId: string): Promise<Conversation[]> => {
    if (mockConversations.length === 0) {
        await generateMessages();
    }
    return mockConversations.filter(c => c.participantIds.includes(userId));
};

export const getMessagesForConversation = async (conversationId: string): Promise<Message[]> => {
     if (mockMessages.length === 0) {
        await generateMessages();
    }
    const messages = mockMessages
        .filter(m => m.conversationId === conversationId)
        .sort((a,b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Mark messages as read for the user requesting them
    const conversation = mockConversations.find(c => c.id === conversationId);
    if(conversation) {
       conversation.lastMessage.isRead = true;
    }
    
    return messages;
}

export const sendMessage = async (conversationId: string, senderId: string, content: string, imageUrl?: string): Promise<Message> => {
    const newMessage: Message = {
        id: faker.string.uuid(),
        conversationId,
        senderId,
        content,
        imageUrl,
        timestamp: new Date(),
        isRead: false,
    };
    mockMessages.push(newMessage);

    const conversation = mockConversations.find(c => c.id === conversationId);
    if (conversation) {
        conversation.lastMessage = newMessage;
        // Move conversation to top
        mockConversations = mockConversations.filter(c => c.id !== conversationId);
        mockConversations.unshift(conversation);
    }
    
    return newMessage;
};

export const createConversation = async (senderId: string, recipientId: string): Promise<Conversation> => {
    const conversationId = faker.string.uuid();
    const firstMessageContent = "Hello!";
    
    const firstMessage: Message = {
        id: faker.string.uuid(),
        conversationId,
        senderId,
        content: firstMessageContent,
        timestamp: new Date(),
        isRead: false,
    };
    mockMessages.push(firstMessage);
    
    const newConversation: Conversation = {
        id: conversationId,
        participantIds: [senderId, recipientId],
        lastMessage: firstMessage,
    };
    mockConversations.unshift(newConversation);

    return newConversation;
}
