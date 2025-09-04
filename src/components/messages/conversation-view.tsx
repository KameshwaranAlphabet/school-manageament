
"use client";

import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import type { Conversation, Message, User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ArrowLeft, Send, Loader2, Paperclip, X } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNowStrict, isSameDay, isSameMinute } from 'date-fns';
import Image from 'next/image';
import { getUserInitials, getUserColor } from '@/lib/utils';

interface ConversationViewProps {
    conversation: Conversation;
    messages: Message[];
    users: User[];
    currentUser: User;
    onSendMessage: (content: string, imageUrl?: string) => void;
    isLoading: boolean;
    onBack: () => void;
}

const formatLastSeen = (date?: Date) => {
    if (!date) return "Online";
    return `Active ${formatDistanceToNowStrict(date, { addSuffix: true })}`;
};

const DateSeparator = ({ date }: { date: Date }) => (
    <div className="relative text-center my-4">
        <hr className="absolute top-1/2 left-0 w-full" />
        <span className="relative bg-muted px-2 text-xs text-muted-foreground rounded-full">
            {format(date, 'MMMM d, yyyy')}
        </span>
    </div>
);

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
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const scrollViewportRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const otherParticipant = users.find(u => u.id === conversation.participantIds.find(id => id !== currentUser.id));

     useEffect(() => {
        if (scrollViewportRef.current) {
            setTimeout(() => {
                if (scrollViewportRef.current) {
                    scrollViewportRef.current.scrollTop = scrollViewportRef.current.scrollHeight;
                }
            }, 100);
        }
    }, [messages, isLoading]);

    const handleSend = () => {
        if (newMessage.trim() || imagePreview) {
            onSendMessage(newMessage.trim(), imagePreview || undefined);
            setNewMessage('');
            setImagePreview(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="flex flex-col h-full bg-muted">
            <header className="flex items-center gap-3 p-3 border-b bg-card shrink-0">
                 <Button variant="ghost" size="icon" className="md:hidden -ml-2" onClick={onBack}>
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <Avatar className="h-10 w-10 border">
                    <AvatarImage src={otherParticipant?.avatarUrl} />
                    <AvatarFallback className={getUserColor(otherParticipant?.name || '')}>{getUserInitials(otherParticipant?.name || '')}</AvatarFallback>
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

                            const showDateSeparator = !prevMessage || !isSameDay(prevMessage.timestamp, message.timestamp);
                            const isFirstInGroup = !prevMessage || prevMessage.senderId !== message.senderId || !isSameMinute(prevMessage.timestamp, message.timestamp);

                            return (
                                <React.Fragment key={message.id}>
                                {showDateSeparator && <DateSeparator date={message.timestamp} />}
                                <div className={cn(
                                    "flex items-start gap-3 w-full",
                                    isCurrentUser ? "justify-end" : "justify-start"
                                )}>
                                    {!isCurrentUser && isFirstInGroup && sender && (
                                        <Avatar className="h-8 w-8 self-start mt-1 shrink-0">
                                            <AvatarImage src={sender?.avatarUrl} />
                                            <AvatarFallback className={getUserColor(sender.name)}>{getUserInitials(sender.name)}</AvatarFallback>
                                        </Avatar>
                                    )}
                                     <div className={cn(
                                        "max-w-xs md:max-w-md lg:max-w-xl rounded-2xl",
                                        isCurrentUser 
                                            ? "bg-primary text-primary-foreground" 
                                            : "bg-card",
                                        isCurrentUser && isFirstInGroup ? "rounded-tr-lg" : "",
                                        !isCurrentUser && isFirstInGroup ? "rounded-tl-lg" : "",
                                        isCurrentUser && !isFirstInGroup ? "rounded-tr-lg rounded-br-lg" : "",
                                        !isCurrentUser && !isFirstInGroup ? "rounded-tl-lg rounded-bl-lg" : "",
                                        isCurrentUser ? "ml-12" : "mr-12"
                                    )}>
                                        {message.imageUrl && (
                                            <Image 
                                                src={message.imageUrl} 
                                                alt="Attached image"
                                                width={400}
                                                height={300}
                                                className={cn("object-cover", message.content ? "rounded-t-2xl" : "rounded-2xl")} 
                                            />
                                        )}
                                        {message.content && <p className="text-sm whitespace-pre-wrap p-3 break-words">{message.content}</p>}
                                    </div>
                                </div>
                                </React.Fragment>
                            )
                        })
                    )}
                </div>
            </ScrollArea>
            <footer className="p-2 md:p-4 border-t bg-card shrink-0">
                {imagePreview && (
                    <div className="relative w-24 h-24 mb-2 p-2 border rounded-md">
                        <Image src={imagePreview} alt="Image preview" layout="fill" objectFit="cover" className="rounded" />
                        <Button
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                            onClick={() => setImagePreview(null)}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}
                <div className="flex items-center gap-2">
                     <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
                     <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-full" onClick={() => fileInputRef.current?.click()}>
                        <Paperclip className="h-5 w-5" />
                        <span className="sr-only">Attach file</span>
                    </Button>
                    <Input 
                        placeholder="Type a message..." 
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoComplete="off"
                        className="h-11 text-base md:text-sm rounded-full bg-muted border-none focus-visible:ring-primary/50"
                    />
                    <Button onClick={handleSend} size="icon" className="h-11 w-11 rounded-full shrink-0">
                        <Send className="h-5 w-5" />
                        <span className="sr-only">Send</span>
                    </Button>
                </div>
            </footer>
        </div>
    );
}
