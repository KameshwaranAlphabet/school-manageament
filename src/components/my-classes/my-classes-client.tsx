
"use client";

import { useState, useMemo, useEffect } from 'react';
import type { SchoolClass, User } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Skeleton } from '../ui/skeleton';
import { getUserInitials, getUserColor } from '@/lib/utils';

interface MyClassesClientProps {
    initialClasses: SchoolClass[];
    initialUsers: User[];
}

export function MyClassesClient({ initialClasses, initialUsers }: MyClassesClientProps) {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [myClasses, setMyClasses] = useState<SchoolClass[]>([]);

    useEffect(() => {
        if (user) {
            const userClasses = initialClasses.filter(c => {
                if (user.role === 'staff') return c.teacherId === user.id;
                if (user.role === 'student') return c.studentIds.includes(user.id);
                return false;
            });
            setMyClasses(userClasses);
        }
        setLoading(false);
    }, [user, initialClasses]);

    const studentsById = useMemo(() => {
        const map = new Map<string, User>();
        initialUsers.filter(u => u.role === 'student').forEach(u => map.set(u.id, u));
        return map;
    }, [initialUsers]);

    if (loading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
            </div>
        )
    }
    
    if (myClasses.length === 0) {
        return (
            <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                    You are not currently assigned to any classes.
                </CardContent>
            </Card>
        )
    }

    return (
        <Accordion type="single" collapsible className="w-full space-y-4">
            {myClasses.map(cls => (
                 <AccordionItem value={cls.id} key={cls.id} className="border rounded-lg bg-card">
                    <AccordionTrigger className="p-6 hover:no-underline">
                        <div className="text-left">
                            <h3 className="text-xl font-bold">{cls.name}</h3>
                            <p className="text-sm text-muted-foreground">{cls.description}</p>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="p-6 pt-0">
                         <h4 className="text-md font-semibold mb-4 text-primary">Enrolled Students ({cls.studentIds.length})</h4>
                         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {cls.studentIds.map(studentId => {
                                const student = studentsById.get(studentId);
                                if (!student) return null;
                                return (
                                    <div key={student.id} className="flex items-center gap-3 p-2 rounded-md border">
                                        <Avatar className="h-9 w-9">
                                            <AvatarImage src={student.avatarUrl} alt={student.name} />
                                            <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{student.name}</p>
                                            <p className="text-xs text-muted-foreground">{student.email}</p>
                                        </div>
                                    </div>
                                )
                            })}
                         </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    )
}
