
"use client";

import type { AttendanceRecord, User, SchoolClass, AttendanceStatus } from "@/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { ScrollArea } from "../ui/scroll-area";
import { format } from "date-fns";
import { Button } from "../ui/button";
import { getUserInitials, getUserColor } from "@/lib/utils";

interface ClasswiseAttendanceDialogProps {
    isOpen: boolean;
    onClose: () => void;
    status: AttendanceStatus;
    date: Date;
    records: AttendanceRecord[];
    allUsers: User[];
    allClasses: SchoolClass[];
}

export function ClasswiseAttendanceDialog({
    isOpen,
    onClose,
    status,
    date,
    records,
    allUsers,
    allClasses,
}: ClasswiseAttendanceDialogProps) {
    const recordsByClass = records.reduce((acc, record) => {
        const classId = record.classId;
        if (!acc[classId]) {
            acc[classId] = [];
        }
        acc[classId].push(record);
        return acc;
    }, {} as Record<string, AttendanceRecord[]>);

    const getUserById = (id: string) => allUsers.find(u => u.id === id);
    const getClassById = (id: string) => allClasses.find(c => c.id === id);

    const statusText = status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{statusText} Students on {format(date, 'do MMMM')}</DialogTitle>
                    <DialogDescription>
                        A class-wise breakdown of all students marked as "{statusText}".
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-96 pr-6">
                    <Accordion type="multiple" className="w-full">
                        {Object.entries(recordsByClass).map(([classId, classRecords]) => {
                            const schoolClass = getClassById(classId);
                            if (!schoolClass) return null;

                            return (
                                <AccordionItem value={classId} key={classId}>
                                    <AccordionTrigger>
                                        {schoolClass.name} ({classRecords.length} students)
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <ul className="space-y-3">
                                            {classRecords.map(record => {
                                                const student = getUserById(record.studentId);
                                                if (!student) return null;
                                                return (
                                                     <li key={record.id} className="flex items-center gap-3">
                                                        <Avatar>
                                                            <AvatarImage src={student.avatarUrl} alt={student.name} />
                                                            <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-medium">{student.name}</p>
                                                            <p className="text-sm text-muted-foreground">{student.email}</p>
                                                        </div>
                                                     </li>
                                                )
                                            })}
                                        </ul>
                                    </AccordionContent>
                                </AccordionItem>
                            )
                        })}
                    </Accordion>
                     {records.length === 0 && (
                        <div className="text-center text-muted-foreground py-10">
                            No students found with this status for the selected date.
                        </div>
                    )}
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
