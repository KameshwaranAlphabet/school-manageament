

"use client";

import { useState, useRef, useEffect } from 'react';
import type { Conversation, Message, User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNowStrict } from 'date-fns';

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
    if (!date) return null;
    return `last seen ${formatDistanceToNowStrict(date, { addSuffix: true })}`;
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
            scrollViewportRef.current.scrollTop = scrollViewportRef.current.scrollHeight;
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
        <div className="flex flex-col h-full">
            <header className="flex items-center gap-4 p-3 border-b">
                 <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack}>
                    <ArrowLeft className="h-5 w-5" />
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
            <main className="flex-1 overflow-y-auto p-4 bg-muted/20">
                 <ScrollArea className="h-[calc(100vh_-_236px)]" viewportRef={scrollViewportRef}>
                     <div className="px-4 space-y-4">
                        {isLoading ? (
                            <div className="flex justify-center items-center h-full">
                                <Loader2 className="h-8 w-8 animate-spin" />
                            </div>
                        ) : (
                             messages.map(message => {
                                const sender = users.find(u => u.id === message.senderId);
                                const isCurrentUser = message.senderId === currentUser.id;
                                return (
                                    <div key={message.id} className={cn(
                                        "flex items-end gap-2",
                                        isCurrentUser ? "justify-end" : "justify-start"
                                    )}>
                                        {!isCurrentUser && (
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage src={sender?.avatarUrl} />
                                                <AvatarFallback>{getInitials(sender?.name || '')}</AvatarFallback>
                                            </Avatar>
                                        )}
                                        <div className={cn(
                                            "max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl",
                                            isCurrentUser 
                                                ? "bg-primary text-primary-foreground rounded-br-sm" 
                                                : "bg-background border rounded-bl-sm"
                                        )}>
                                            <p className="text-sm">{message.content}</p>
                                            <p className={cn(
                                                "text-xs mt-1 text-right",
                                                isCurrentUser ? "text-primary-foreground/70" : "text-muted-foreground"
                                                )}>
                                                {format(message.timestamp, 'p')}
                                            </p>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                     </div>
                </ScrollArea>
            </main>
            <footer className="p-4 border-t bg-background">
                <div className="flex items-center gap-2">
                    <Input 
                        placeholder="Type a message..." 
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoComplete="off"
                        className="h-11 text-base md:text-sm"
                    />
                    <Button onClick={handleSend} size="lg" className="h-11">
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                </div>
            </footer>
        </div>
    );
}
