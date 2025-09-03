
"use client";

import { useState, useEffect } from 'react';
import type { CafeteriaMenu, Meal } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';

const menuSchema = z.object({
  morningSnack: z.string().min(1, 'Morning snack description is required.'),
  lunch: z.string().min(1, 'Lunch description is required.'),
});

type MenuFormData = z.infer<typeof menuSchema>;

interface MenuDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (date: Date, meals: Meal[]) => void;
    date: Date;
    menu?: CafeteriaMenu;
}

export function MenuDialog({ isOpen, onClose, onSave, date, menu }: MenuDialogProps) {
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm<MenuFormData>({
        resolver: zodResolver(menuSchema),
        defaultValues: {
            morningSnack: menu?.meals.find(m => m.type === 'Morning Snack')?.description || "",
            lunch: menu?.meals.find(m => m.type === 'Lunch')?.description || "",
        },
    });

     useEffect(() => {
        form.reset({
            morningSnack: menu?.meals.find(m => m.type === 'Morning Snack')?.description || "",
            lunch: menu?.meals.find(m => m.type === 'Lunch')?.description || "",
        });
    }, [menu, form]);

    const onSubmit = (data: MenuFormData) => {
        setIsSaving(true);
        const meals: Meal[] = [
            { type: 'Morning Snack', description: data.morningSnack },
            { type: 'Lunch', description: data.lunch },
        ];
        onSave(date, meals);
        // isSaving will be set to false in parent component
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Edit Menu for {format(date, 'eeee, do MMMM')}</DialogTitle>
                    <DialogDescription>
                        Set the morning snack and lunch for the selected day.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="morningSnack"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Morning Snack</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="e.g., Apple slices and crackers" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="lunch"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Lunch</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="e.g., Pasta with tomato sauce and a side salad" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Menu
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
