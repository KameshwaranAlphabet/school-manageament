
"use client";

import type { Conversation, User } from '@/types';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { format, isToday, isYesterday } from 'date-fns';
import { Input } from '../ui/input';
import { MessageSquarePlus } from 'lucide-react';
import { Button } from '../ui/button';

interface ConversationListProps {
    conversations: Conversation[];
    users: User[];
    currentUser: User;
    selectedConversationId?: string | null;
    onSelectConversation: (conversation: Conversation) => void;
}

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

const formatTimestamp = (date: Date) => {
    if (isToday(date)) return format(date, 'p');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'P');
};

export function ConversationList({ 
    conversations, 
    users, 
    currentUser, 
    selectedConversationId, 
    onSelectConversation 
}: ConversationListProps) {
    
    const getUserById = (id: string) => users.find(u => u.id === id);

    return (
       <div className="flex flex-col h-full">
            <div className="p-4 border-b">
                <div className="flex justify-between items-center mb-4">
                     <h2 className="text-xl font-bold">Messages</h2>
                     <Button variant="ghost" size="icon">
                        <MessageSquarePlus className="h-5 w-5" />
                     </Button>
                </div>
                <Input placeholder="Search messages..." />
            </div>
            <ScrollArea className="flex-1">
                {conversations.map(convo => {
                    const otherParticipantId = convo.participantIds.find(id => id !== currentUser.id) || convo.participantIds[0];
                    const otherParticipant = getUserById(otherParticipantId);
                    
                    if (!otherParticipant) return null;

                    const isUnread = !convo.lastMessage.isRead && convo.lastMessage.senderId !== currentUser.id;
                    const isSelected = selectedConversationId === convo.id;

                    return (
                        <div
                            key={convo.id}
                            onClick={() => onSelectConversation(convo)}
                            className={cn(
                                "flex items-start gap-4 p-4 cursor-pointer hover:bg-muted",
                                isSelected && "bg-muted"
                            )}
                        >
                            <Avatar className="h-12 w-12 border">
                                <AvatarImage src={otherParticipant.avatarUrl} />
                                <AvatarFallback>{getInitials(otherParticipant.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 truncate">
                                <div className="flex justify-between items-center">
                                    <p className={cn("font-semibold", isUnread && "text-primary")}>{otherParticipant.name}</p>
                                    <p className="text-xs text-muted-foreground">{formatTimestamp(convo.lastMessage.timestamp)}</p>
                                </div>
                                 <p className={cn(
                                     "text-sm text-muted-foreground truncate",
                                     isUnread && "text-foreground font-medium"
                                     )}>
                                        {convo.lastMessage.senderId === currentUser.id && "You: "}
                                        {convo.lastMessage.content}
                                </p>
                            </div>
                        </div>
                    )
                })}
                 {conversations.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                        <p>No conversations yet.</p>
                    </div>
                )}
            </ScrollArea>
       </div>
    );
}
