
import { faker } from '@faker-js/faker';
import type { Message, Conversation, User } from '@/types';
import { getUsers } from './users';

let mockMessages: Message[] = [];
let mockConversations: Conversation[] = [];

const generateMessages = async () => {
    if (mockConversations.length > 0) return;

    const users = await getUsers();
    const staffAndParents = users.filter(u => u.role === 'staff' || u.role === 'parent');

    for (let i = 0; i < 15; i++) {
        const participants = faker.helpers.arrayElements(staffAndParents, 2) as [User, User];
        if (participants[0].id === participants[1].id) continue; // No self-conversations

        const conversationId = faker.string.uuid();
        let lastMessage: Message | null = null;
        
        const messageCount = faker.number.int({ min: 5, max: 20 });
        for (let j = 0; j < messageCount; j++) {
            const sender = faker.helpers.arrayElement(participants);
            const message: Message = {
                id: faker.string.uuid(),
                conversationId,
                senderId: sender.id,
                content: faker.lorem.sentence(),
                timestamp: faker.date.recent({ days: 30, refDate: new Date(Date.now() - (messageCount - j) * 60000 * 5) }),
                isRead: Math.random() > 0.3,
            };
            mockMessages.push(message);
            lastMessage = message;
        }

        if (lastMessage) {
            mockConversations.push({
                id: conversationId,
                participantIds: participants.map(p => p.id),
                lastMessage: lastMessage,
            });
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
