
"use client";

import { useState, useMemo } from 'react';
import type { User, SchoolClass } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '../ui/button';

interface NewConversationDialogProps {
    isOpen: boolean;
    onClose: () => void;
    currentUser: User;
    allUsers: User[];
    allClasses: SchoolClass[];
    onSelectRecipient: (recipient: User) => void;
}

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

export function NewConversationDialog({
    isOpen,
    onClose,
    currentUser,
    allUsers,
    allClasses,
    onSelectRecipient
}: NewConversationDialogProps) {
    const [search, setSearch] = useState('');

    const contactableUsers = useMemo(() => {
        const getTeachersOfChildren = (): User[] => {
            const childrenIds = currentUser.childrenIds || [];
            const studentUsers = allUsers.filter(u => childrenIds.includes(u.id));
            const classIds = studentUsers.flatMap(s => s.classIds || []);
            const teacherIds = allClasses.filter(c => classIds.includes(c.id)).map(c => c.teacherId);
            const uniqueTeacherIds = [...new Set(teacherIds)];
            return allUsers.filter(u => u.role === 'staff' && uniqueTeacherIds.includes(u.id));
        };

        const getParentsAndStudentsOfClasses = (): User[] => {
            const classIds = currentUser.classIds || [];
            const classesTaught = allClasses.filter(c => classIds.includes(c.id));
            const studentIds = classesTaught.flatMap(c => c.studentIds);
            const studentUsers = allUsers.filter(u => studentIds.includes(u.id));
            const parentIds = studentUsers.flatMap(s => s.parentIds || []);
            const uniqueParentIds = [...new Set(parentIds)];
            const parentUsers = allUsers.filter(u => uniqueParentIds.includes(u.id));
            return [...studentUsers, ...parentUsers];
        };

        const getStudentsAndTeachers = (): User[] => {
            const classIds = currentUser.classIds || [];
            const myClasses = allClasses.filter(c => classIds.includes(c.id));
            const teacherIds = myClasses.map(c => c.teacherId);
            const uniqueTeacherIds = [...new Set(teacherIds)];
            const teacherUsers = allUsers.filter(u => u.role === 'staff' && uniqueTeacherIds.includes(u.id));
            return teacherUsers;
        };

        const admins = allUsers.filter(u => u.role === 'admin');
        let users: User[] = [];

        if (currentUser.role === 'admin') {
            users = allUsers.filter(u => u.id !== currentUser.id);
        } else {
            users = [...admins]; // Everyone can message admin
            if (currentUser.role === 'parent') {
                users.push(...getTeachersOfChildren());
            }
            if (currentUser.role === 'staff') {
                users.push(...getParentsAndStudentsOfClasses());
            }
            if (currentUser.role === 'student') {
                users.push(...getStudentsAndTeachers());
            }
        }
        
        // Remove duplicates and self
        const uniqueUserMap = new Map<string, User>();
        users.forEach(u => {
            if (u.id !== currentUser.id) {
                uniqueUserMap.set(u.id, u);
            }
        });

        return Array.from(uniqueUserMap.values());

    }, [currentUser, allUsers, allClasses]);

    const filteredUsers = useMemo(() => 
        contactableUsers.filter(u => u.name.toLowerCase().includes(search.toLowerCase()))
    , [contactableUsers, search]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>New Message</DialogTitle>
                    <DialogDescription>
                        Select a person to start a conversation with.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-4">
                    <Input 
                        placeholder="Search for a person..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <ScrollArea className="h-72">
                        <div className="pr-4">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map(user => (
                                    <div 
                                        key={user.id} 
                                        className="flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer"
                                        onClick={() => onSelectRecipient(user)}
                                    >
                                        <Avatar>
                                            <AvatarImage src={user.avatarUrl} alt={user.name} />
                                            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold">{user.name}</p>
                                            <p className="text-sm text-muted-foreground">{user.role}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center p-4">No contacts found.</p>
                            )}
                        </div>
                    </ScrollArea>
                </div>
            </DialogContent>
        </Dialog>
    );
}
