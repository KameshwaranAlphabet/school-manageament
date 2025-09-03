
"use client";

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { addAnnouncement } from '@/lib/announcements';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';
import { memo, useState } from 'react';
import type { AnnouncementTargetType, Department, AnnouncementCategory } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { ScrollArea } from '../ui/scroll-area';

const announcementSchema = z.object({
    title: z.string().min(5, { message: "Title must be at least 5 characters." }),
    content: z.string().min(10, { message: "Content must be at least 10 characters." }),
    targetType: z.custom<AnnouncementTargetType>(),
    targetValues: z.array(z.string()).optional(),
    category: z.custom<AnnouncementCategory>(),
}).refine(data => {
    if (data.targetType === 'grade' || data.targetType === 'department') {
        return Array.isArray(data.targetValues) && data.targetValues.length > 0;
    }
    return true;
}, {
    message: "Please select at least one option for the target audience.",
    path: ["targetValues"],
});


type AnnouncementFormData = z.infer<typeof announcementSchema>;

interface PostAnnouncementFormProps {
    onAnnouncementPosted: () => void;
}

const targetTypes: { value: AnnouncementTargetType, label: string }[] = [
    { value: 'school', label: 'School-wide' },
    { value: 'staff', label: 'Staff Only' },
    { value: 'grade', label: 'Specific Grade(s)' },
    { value: 'department', label: 'Specific Department(s)' },
];

const departments: { value: Department, label: string }[] = [
    { value: 'EYP - PC', label: 'EYP (Early Years Programme)' },
    { value: 'EYP - SMC', label: 'EYP (Primary Years Programme)' },
    { value: 'PYP', label: 'PYP (Primary Years Programme)' },
    { value: 'MYP', label: 'MYP (Middle Years Programme)' },
    { value: 'DP', label: 'DP (Diploma Programme)' },
];

const categories: AnnouncementCategory[] = ["Academics", "Sports", "Events", "General", "IT"];

const grades = Array.from({ length: 12 }, (_, i) => ({ value: `Grade ${i + 1}`, label: `Grade ${i + 1}` }));


function PostAnnouncementFormComponent({ onAnnouncementPosted }: PostAnnouncementFormProps) {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<AnnouncementFormData>({
        resolver: zodResolver(announcementSchema),
        defaultValues: {
            title: "",
            content: "",
            targetType: "school",
            targetValues: [],
            category: "General",
        },
    });

    const targetType = form.watch('targetType');

    const onSubmit = async (data: AnnouncementFormData) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to post an announcement.' });
            return;
        }
        setIsSubmitting(true);
        try {
            const announcementData = {
                title: data.title,
                content: data.content,
                author: user.name,
                authorAvatar: user.avatarUrl,
                targetType: data.targetType,
                targetValues: (data.targetType === 'school' || data.targetType === 'staff') ? undefined : data.targetValues,
                category: data.category,
            };

            await addAnnouncement(announcementData);
            toast({
                title: 'Announcement Posted!',
                description: 'Your announcement is now live for the selected audience.',
            });
            form.reset();
            onAnnouncementPosted();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Failed to post',
                description: 'Could not post announcement. Please try again.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., School Re-opening Date" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="targetType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Target Audience</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select audience" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {targetTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                {(targetType === 'grade' || targetType === 'department') && (
                     <FormField
                        control={form.control}
                        name="targetValues"
                        render={() => (
                             <FormItem>
                                 <FormLabel>{targetType === 'grade' ? 'Select Grade(s)' : 'Select Department(s)'}</FormLabel>
                                 <ScrollArea className="h-40 w-full rounded-md border p-4">
                                     <div className="space-y-2">
                                        {(targetType === 'grade' ? grades : departments).map((item) => (
                                            <FormField
                                                key={item.value}
                                                control={form.control}
                                                name="targetValues"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                         <FormControl>
                                                            <Checkbox
                                                                checked={field.value?.includes(item.value)}
                                                                onCheckedChange={(checked) => {
                                                                    return checked
                                                                        ? field.onChange([...(field.value || []), item.value])
                                                                        : field.onChange(field.value?.filter(v => v !== item.value))
                                                                }}
                                                            />
                                                         </FormControl>
                                                         <FormLabel className="font-normal">{item.label}</FormLabel>
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                     </div>
                                 </ScrollArea>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}

                 <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Content</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Write the full announcement here..." {...field} rows={5} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" disabled={isSubmitting}>
                     {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Post Announcement
                </Button>
            </form>
        </Form>
    );
}

export const PostAnnouncementForm = memo(PostAnnouncementFormComponent);
