
"use client";

import { useState, useRef, useEffect } from 'react';
import type { Conversation, Message, User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNowStrict, isSameDay } from 'date-fns';

interface ConversationViewProps {
    conversation: Conversation;
    messages: Message[];
    users: User[];
    currentUser: User;
    onSendMessage: (content: string) => void;
    isLoading: boolean;
    onBack: () => void;
}

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

const formatLastSeen = (date?: Date) => {
    if (!date) return "Online";
    return `Active ${formatDistanceToNowStrict(date, { addSuffix: true })}`;
};

export function ConversationView({
    conversation,
    messages,
    users,
    currentUser,
    onSendMessage,
    isLoading,
    onBack,
}: ConversationViewProps) {
    const [newMessage, setNewMessage] = useState('');
    const scrollViewportRef = useRef<HTMLDivElement>(null);

    const otherParticipant = users.find(u => u.id === conversation.participantIds.find(id => id !== currentUser.id));

     useEffect(() => {
        if (scrollViewportRef.current) {
            setTimeout(() => {
                if (scrollViewportRef.current) {
                    scrollViewportRef.current.scrollTop = scrollViewportRef.current.scrollHeight;
                }
            }, 100);
        }
    }, [messages]);

    const handleSend = () => {
        if (newMessage.trim()) {
            onSendMessage(newMessage);
            setNewMessage('');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    }

    return (
        <div className="flex flex-col h-full bg-muted/20">
            <header className="flex items-center gap-3 p-3 border-b bg-card shrink-0">
                 <Button variant="ghost" size="icon" className="md:hidden -ml-2" onClick={onBack}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <Avatar className="h-10 w-10 border">
                    <AvatarImage src={otherParticipant?.avatarUrl} />
                    <AvatarFallback>{getInitials(otherParticipant?.name || '')}</AvatarFallback>
                </Avatar>
                <div>
                    <h2 className="text-lg font-semibold">{otherParticipant?.name}</h2>
                    <p className="text-xs text-muted-foreground">{formatLastSeen(otherParticipant?.lastSeen)}</p>
                </div>
            </header>
            <ScrollArea className="flex-1" viewportRef={scrollViewportRef}>
                <div className="p-4 md:p-6 space-y-1">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        messages.map((message, index) => {
                            const sender = users.find(u => u.id === message.senderId);
                            const isCurrentUser = message.senderId === currentUser.id;
                            const prevMessage = messages[index - 1];
                            const nextMessage = messages[index + 1];

                            const isFirstInGroup = !prevMessage || prevMessage.senderId !== message.senderId || !isSameDay(prevMessage.timestamp, message.timestamp);
                            const isLastInGroup = !nextMessage || nextMessage.senderId !== message.senderId || !isSameDay(nextMessage.timestamp, message.timestamp);

                            return (
                                <div key={message.id} className={cn(
                                    "flex items-end gap-2 w-full",
                                    isCurrentUser ? "justify-end" : "justify-start",
                                    isFirstInGroup ? 'mt-4' : 'mt-0.5'
                                )}>
                                    {!isCurrentUser && isLastInGroup && (
                                        <Avatar className="h-8 w-8 self-end">
                                            <AvatarImage src={sender?.avatarUrl} />
                                            <AvatarFallback>{getInitials(sender?.name || '')}</AvatarFallback>
                                        </Avatar>
                                    )}
                                     <div className={cn(
                                        "max-w-xs md:max-w-md lg:max-w-xl px-4 py-2.5 rounded-3xl",
                                        isCurrentUser 
                                            ? "bg-primary text-primary-foreground" 
                                            : "bg-card border",
                                        isLastInGroup && (isCurrentUser ? "rounded-br-lg" : "rounded-bl-lg"),
                                        isFirstInGroup && (isCurrentUser ? "rounded-tr-lg" : "rounded-tl-lg"),
                                        isCurrentUser ? "ml-8" : "mr-8"
                                    )}>
                                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </ScrollArea>
            <footer className="p-2 md:p-4 border-t bg-card shrink-0">
                <div className="flex items-center gap-2">
                    <Input 
                        placeholder="Type a message..." 
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoComplete="off"
                        className="h-12 text-base md:text-sm rounded-full"
                    />
                    <Button onClick={handleSend} size="icon" className="h-12 w-12 rounded-full">
                        <Send className="h-5 w-5" />
                        <span className="sr-only">Send</span>
                    </Button>
                </div>
            </footer>
        </div>
    );
}
