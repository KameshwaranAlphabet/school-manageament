

"use client";

import { useState, useMemo } from 'react';
import type { Conversation, User } from '@/types';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { format, isToday, isYesterday } from 'date-fns';
import { Input } from '../ui/input';
import { Camera, PenSquare, Search } from 'lucide-react';
import { Button } from '../ui/button';
import { getUserInitials, getUserColor } from '@/lib/utils';

interface ConversationListProps {
    conversations: Conversation[];
    users: User[];
    currentUser: User;
    selectedConversationId?: string | null;
    onSelectConversation: (conversation: Conversation) => void;
    onNewMessage: () => void;
}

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
    onSelectConversation,
    onNewMessage,
}: ConversationListProps) {
    
    const [search, setSearch] = useState('');
    const getUserById = (id: string) => users.find(u => u.id === id);

    const filteredConversations = useMemo(() => {
        if (!search) return conversations;
        return conversations.filter(convo => {
            const otherParticipantId = convo.participantIds.find(id => id !== currentUser.id);
            const otherParticipant = getUserById(otherParticipantId!);
            return otherParticipant?.name.toLowerCase().includes(search.toLowerCase());
        });
    }, [conversations, search, currentUser, users]);


    return (
       <div className="flex flex-col h-full bg-card border-r shadow-2xl z-10">
            <div className="p-4 border-b">
                 <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold">Inbox</h2>
                    <Button variant="ghost" size="icon" onClick={onNewMessage}>
                        <PenSquare className="h-5 w-5" />
                        <span className="sr-only">New Message</span>
                    </Button>
                </div>
                 <div className="relative mt-4">
                    <Input 
                        placeholder="Search messages..." 
                        className="pl-8" 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                 </div>
            </div>
            <ScrollArea className="flex-1">
                {filteredConversations.map(convo => {
                    const otherParticipantId = convo.participantIds.find(id => id !== currentUser.id) || convo.participantIds[0];
                    const otherParticipant = getUserById(otherParticipantId);
                    
                    if (!otherParticipant) return null;

                    const isUnread = !convo.lastMessage.isRead && convo.lastMessage.senderId !== currentUser.id;
                    const isSelected = selectedConversationId === convo.id;

                    const lastMessageText = () => {
                        let text = '';
                        if (convo.lastMessage.senderId === currentUser.id) {
                            text += 'You: ';
                        }
                        if (convo.lastMessage.imageUrl && !convo.lastMessage.content) {
                            text += 'Sent an image';
                        } else {
                            text += convo.lastMessage.content;
                        }
                        return text;
                    }

                    return (
                        <div
                            key={convo.id}
                            onClick={() => onSelectConversation(convo)}
                            className={cn(
                                "flex items-start gap-4 p-4 cursor-pointer border-l-4 transition-colors",
                                isSelected ? "bg-muted border-primary" : "border-transparent hover:bg-muted/50"
                            )}
                        >
                            <div className="relative shrink-0">
                                <Avatar className="h-12 w-12 border">
                                    <AvatarImage src={otherParticipant.avatarUrl} />
                                    <AvatarFallback className={getUserColor(otherParticipant.name)}>{getUserInitials(otherParticipant.name)}</AvatarFallback>
                                </Avatar>
                                {isUnread && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-primary ring-2 ring-card" />}
                            </div>
                            <div className="flex-1 truncate">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold truncate">{otherParticipant.name}</p>
                                    <p className="text-xs text-muted-foreground whitespace-nowrap ml-2">{formatTimestamp(convo.lastMessage.timestamp)}</p>
                                 </div>
                                 <div className={cn(
                                     "text-sm text-muted-foreground truncate flex items-center gap-1.5",
                                     isUnread && "text-foreground font-medium"
                                     )}>
                                        {convo.lastMessage.imageUrl && <Camera className="h-4 w-4 shrink-0" />}
                                        <p className="truncate">{lastMessageText()}</p>
                                </div>
                            </div>
                        </div>
                    )
                })}
                 {filteredConversations.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                        <p>No conversations found.</p>
                        {search === '' && <Button variant="link" onClick={onNewMessage}>Start a new one</Button>}
                    </div>
                )}
            </ScrollArea>
       </div>
    );
}
