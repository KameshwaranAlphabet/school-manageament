"use client";

import { useForm } from 'react-hook-form';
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

const announcementSchema = z.object({
    title: z.string().min(5, { message: "Title must be at least 5 characters." }),
    content: z.string().min(10, { message: "Content must be at least 10 characters." }),
});

type AnnouncementFormData = z.infer<typeof announcementSchema>;

interface PostAnnouncementFormProps {
    onAnnouncementPosted: () => void;
}

function PostAnnouncementFormComponent({ onAnnouncementPosted }: PostAnnouncementFormProps) {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<AnnouncementFormData>({
        resolver: zodResolver(announcementSchema),
        defaultValues: {
            title: "",
            content: "",
        },
    });

    const onSubmit = async (data: AnnouncementFormData) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to post an announcement.' });
            return;
        }
        setIsSubmitting(true);
        try {
            await addAnnouncement({ ...data, author: user.name });
            toast({
                title: 'Announcement Posted!',
                description: 'Your announcement is now live for everyone to see.',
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
