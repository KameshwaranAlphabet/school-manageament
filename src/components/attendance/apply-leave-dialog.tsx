
"use client";

import { useState } from 'react';
import type { User } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, startOfTomorrow, addMonths } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { DateRange } from 'react-day-picker';

interface ApplyLeaveDialogProps {
    isOpen: boolean;
    onClose: () => void;
    students: User[];
    onSubmit: (studentId: string, startDate: Date, endDate: Date, reason: string) => void;
}

const leaveSchema = z.object({
    studentId: z.string({ required_error: "Please select a student." }),
    dateRange: z.object({
        from: z.date({ required_error: "Please select a start date." }),
        to: z.date({ required_error: "Please select an end date." }),
    }),
    reason: z.string().min(10, "Reason must be at least 10 characters long."),
}).refine(data => data.dateRange.from >= startOfTomorrow(), {
    message: "Leave must be applied for at least one day in advance.",
    path: ['dateRange'],
});


type LeaveFormData = z.infer<typeof leaveSchema>;

export function ApplyLeaveDialog({ isOpen, onClose, students, onSubmit }: ApplyLeaveDialogProps) {
    const form = useForm<LeaveFormData>({
        resolver: zodResolver(leaveSchema),
        defaultValues: {
            studentId: students.length === 1 ? students[0].id : undefined,
            reason: ""
        }
    });

    const handleFormSubmit = (data: LeaveFormData) => {
        onSubmit(data.studentId, data.dateRange.from, data.dateRange.to, data.reason);
    }
    
    const tomorrow = startOfTomorrow();
    const oneMonthFromNow = addMonths(new Date(), 1);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Apply for Leave</DialogTitle>
                    <DialogDescription>
                        Submit a leave request for your child. It will be sent to the school administration for approval.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
                         <FormField
                            control={form.control}
                            name="studentId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Student</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a student" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {students.map(student => (
                                                <SelectItem key={student.id} value={student.id}>
                                                    {student.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="dateRange"
                            render={({ field }) => (
                                <FormItem>
                                     <FormLabel>Leave Dates</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal",
                                                        !field.value?.from && "text-muted-foreground"
                                                    )}
                                                >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value?.from ? (
                                                    field.value.to ? (
                                                    <>
                                                        {format(field.value.from, "LLL dd, y")} -{" "}
                                                        {format(field.value.to, "LLL dd, y")}
                                                    </>
                                                    ) : (
                                                    format(field.value.from, "LLL dd, y")
                                                    )
                                                ) : (
                                                    <span>Pick a date range</span>
                                                )}
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            initialFocus
                                            mode="range"
                                            defaultMonth={field.value?.from}
                                            selected={{from: field.value?.from, to: field.value?.to || field.value?.from}}
                                            onSelect={(range) => field.onChange({from: range?.from, to: range?.to || range?.from})}
                                            numberOfMonths={2}
                                            disabled={{ before: tomorrow, after: oneMonthFromNow }}
                                        />
                                        </PopoverContent>
                                    </Popover>
                                     <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="reason"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Reason for Leave</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Please provide a brief reason for the absence." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                            <Button type="submit">Submit Request</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
