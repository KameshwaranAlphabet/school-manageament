
"use client";

import { useState, useEffect } from 'react';
import type { Conversation, Message, User } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { getConversationsForUser, getMessagesForConversation, sendMessage } from '@/lib/messages';
import { getUsers } from '@/lib/users';
import { ConversationList } from './conversation-list';
import { ConversationView } from './conversation-view';
import { Skeleton } from '../ui/skeleton';
import { cn } from '@/lib/utils';
import { PenSquare } from 'lucide-react';


export function MessagesClient() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loadingConversations, setLoadingConversations] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoadingConversations(true);
            const [fetchedConversations, fetchedUsers] = await Promise.all([
                getConversationsForUser(user.id),
                getUsers()
            ]);
            setConversations(fetchedConversations);
            setUsers(fetchedUsers);
            setLoadingConversations(false);
        };
        fetchData();
    }, [user]);

    const handleSelectConversation = async (conversation: Conversation) => {
        setSelectedConversation(conversation);
        setLoadingMessages(true);
        const fetchedMessages = await getMessagesForConversation(conversation.id);
        setMessages(fetchedMessages);
        setLoadingMessages(false);
    };

    const handleSendMessage = async (content: string) => {
        if (!user || !selectedConversation) return;

        const newMessage = await sendMessage(selectedConversation.id, user.id, content);
        setMessages(prev => [...prev, newMessage]);

        // Update conversation list to show new last message and bring to top
        const updatedConversations = await getConversationsForUser(user.id);
        setConversations(updatedConversations);
    };

    const handleNewMessage = () => {
        setSelectedConversation(null);
    }

    if (loadingConversations) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 h-full border-t">
                <div className="w-full md:w-1/3 lg:w-1/4 border-r p-4 space-y-2 hidden md:block">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
                <div className="col-span-1 md:col-span-2 lg:col-span-3 flex-1 flex flex-col items-center justify-center">
                    <Skeleton className="h-64 w-full max-w-md" />
                </div>
            </div>
        )
    }


    return (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 h-full border-t">
            <aside className={cn(
                "border-r md:col-span-1",
                selectedConversation && "hidden md:block"
            )}>
                 <ConversationList 
                    conversations={conversations}
                    users={users}
                    currentUser={user!}
                    onSelectConversation={handleSelectConversation}
                    selectedConversationId={selectedConversation?.id}
                    onNewMessage={handleNewMessage}
                />
            </aside>
            <section className={cn(
                "md:col-span-2 lg:col-span-3", 
                !selectedConversation ? "hidden md:flex" : "flex flex-col"
            )}>
                {selectedConversation ? (
                     <ConversationView 
                        conversation={selectedConversation}
                        messages={messages}
                        users={users}
                        currentUser={user!}
                        onSendMessage={handleSendMessage}
                        isLoading={loadingMessages}
                        onBack={() => setSelectedConversation(null)}
                    />
                ) : (
                    <div className="h-full flex-col items-center justify-center text-center text-muted-foreground hidden md:flex p-8">
                        <PenSquare className="h-16 w-16 mb-4 text-primary/20" />
                        <h2 className="text-2xl font-bold">Select a conversation</h2>
                        <p className="max-w-sm mx-auto mt-2">
                            Choose a conversation from the list on the left to start chatting, or click the new message icon to start a fresh conversation.
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}
