
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Conversation, Message, User, SchoolClass } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { getConversationsForUser, getMessagesForConversation, sendMessage, createConversation } from '@/lib/messages';
import { ConversationList } from './conversation-list';
import { ConversationView } from './conversation-view';
import { Skeleton } from '../ui/skeleton';
import { cn } from '@/lib/utils';
import { PenSquare } from 'lucide-react';
import { NewConversationDialog } from './new-conversation-dialog';

interface MessagesClientProps {
    allUsers: User[];
    allClasses: SchoolClass[];
}

export function MessagesClient({ allUsers, allClasses }: MessagesClientProps) {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loadingConversations, setLoadingConversations] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [isNewConvoDialogOpen, setIsNewConvoDialogOpen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoadingConversations(true);
            const fetchedConversations = await getConversationsForUser(user.id);
            setConversations(fetchedConversations);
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

    const handleStartNewConversation = async (recipient: User) => {
        if (!user) return;

        // Check if a conversation already exists
        const existingConversation = conversations.find(c => c.participantIds.includes(recipient.id));
        if (existingConversation) {
            handleSelectConversation(existingConversation);
            return;
        }

        // Create a new one
        const newConversation = await createConversation(user.id, recipient.id);
        if (newConversation) {
            const updatedConversations = await getConversationsForUser(user.id);
            setConversations(updatedConversations);
            handleSelectConversation(newConversation);
        }
    }

    if (!user) {
        return null;
    }

    if (loadingConversations) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] lg:grid-cols-[350px_1fr] h-full border-t">
                <div className="border-r p-4 space-y-2 hidden md:block">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
                <div className="flex flex-col items-center justify-center p-8">
                    <Skeleton className="h-64 w-full max-w-md" />
                </div>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] lg:grid-cols-[350px_1fr] h-full border-t">
            <aside className={cn(
                "border-r flex-col",
                selectedConversation ? "hidden md:flex" : "flex"
            )}>
                 <ConversationList 
                    conversations={conversations}
                    users={allUsers}
                    currentUser={user}
                    onSelectConversation={handleSelectConversation}
                    selectedConversationId={selectedConversation?.id}
                    onNewMessage={() => setIsNewConvoDialogOpen(true)}
                />
            </aside>
            <main className={cn(
                "flex flex-col",
                !selectedConversation ? "hidden md:flex" : "flex"
            )}>
                {selectedConversation ? (
                     <ConversationView 
                        conversation={selectedConversation}
                        messages={messages}
                        users={allUsers}
                        currentUser={user}
                        onSendMessage={handleSendMessage}
                        isLoading={loadingMessages}
                        onBack={() => setSelectedConversation(null)}
                    />
                ) : (
                    <div className="h-full flex-col items-center justify-center text-center text-muted-foreground hidden md:flex p-8">
                        <PenSquare className="h-16 w-16 mb-4 text-primary/20" />
                        <h2 className="text-2xl font-bold">Select a conversation</h2>
                        <p className="max-w-sm mx-auto mt-2">
                            Choose from the list on the left to start chatting, or click the new message icon to start a fresh conversation.
                        </p>
                    </div>
                )}
            </main>

            <NewConversationDialog
                isOpen={isNewConvoDialogOpen}
                onClose={() => setIsNewConvoDialogOpen(false)}
                currentUser={user}
                allUsers={allUsers}
                allClasses={allClasses}
                onSelectRecipient={(recipient) => {
                    setIsNewConvoDialogOpen(false);
                    handleStartNewConversation(recipient);
                }}
            />
        </div>
    );
}
