
import { faker } from '@faker-js/faker';
import type { Message, Conversation, User } from '@/types';
import { getUsers } from './users';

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

const generateMessages = async () => {
    if (mockConversations.length > 0) return;

    const users = await getUsers();
    const staff = users.filter(u => u.role === 'staff');
    const students = users.filter(u => u.role === 'student');
    const parents = users.filter(u => u.role === 'parent');

    const createConversation = (user1: User, user2: User) => {
        const conversationId = faker.string.uuid();
        let lastMessage: Message | null = null;
        
        const messageCount = faker.number.int({ min: 5, max: 15 });
        for (let j = 0; j < messageCount; j++) {
            const sender = faker.helpers.arrayElement([user1, user2]);
            const message: Message = {
                id: faker.string.uuid(),
                conversationId,
                senderId: sender.id,
                content: faker.helpers.arrayElement(sampleMessages),
                timestamp: faker.date.recent({ days: 30, refDate: new Date(Date.now() - (messageCount - j) * 60000 * 5) }),
                isRead: Math.random() > 0.3,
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
    
    // Create conversations between staff and students
    staff.forEach(staffMember => {
        const studentToMessage = faker.helpers.arrayElement(students);
        createConversation(staffMember, studentToMessage);
    });

    // Create conversations between staff and parents
    staff.forEach(staffMember => {
        const parentToMessage = faker.helpers.arrayElement(parents);
        createConversation(staffMember, parentToMessage);
    });

    // Create conversations between students and teachers
    students.forEach(student => {
        const teacherToMessage = faker.helpers.arrayElement(staff);
        // Avoid duplicate conversations
        const existingConvo = mockConversations.find(c => c.participantIds.includes(student.id) && c.participantIds.includes(teacherToMessage.id));
        if (!existingConvo) {
            createConversation(student, teacherToMessage);
        }
    });
    
    // Ensure we have enough conversations
    if (mockConversations.length < 15) {
        for(let i = 0; i < (15 - mockConversations.length); i++) {
            const staffMember = faker.helpers.arrayElement(staff);
            const otherUser = faker.helpers.arrayElement([...students, ...parents]);
             const existingConvo = mockConversations.find(c => c.participantIds.includes(staffMember.id) && c.participantIds.includes(otherUser.id));
            if (!existingConvo) {
                createConversation(staffMember, otherUser);
            }
        }
    }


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

    // Mark messages as read
    messages.forEach(m => m.isRead = true);
    
    return messages;
}

export const sendMessage = async (conversationId: string, senderId: string, content: string): Promise<Message> => {
    const newMessage: Message = {
        id: faker.string.uuid(),
        conversationId,
        senderId,
        content,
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
