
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
import { IconPicker } from './icon-picker';
import Image from 'next/image';

const menuSchema = z.object({
  morningSnackDesc: z.string().min(1, 'Morning snack description is required.'),
  morningSnackIcon: z.string(),
  lunchDesc: z.string().min(1, 'Lunch description is required.'),
  lunchIcon: z.string(),
});

type MenuFormData = z.infer<typeof menuSchema>;

interface MenuDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (date: Date, meals: Omit<Meal, 'type'>[]) => void;
    date: Date;
    menu?: CafeteriaMenu;
    isSaving?: boolean;
}

export function MenuDialog({ isOpen, onClose, onSave, date, menu, isSaving }: MenuDialogProps) {
    const form = useForm<MenuFormData>({
        resolver: zodResolver(menuSchema),
        defaultValues: {
            morningSnackDesc: menu?.meals.find(m => m.type === 'Morning Snack')?.description || "",
            morningSnackIcon: menu?.meals.find(m => m.type === 'Morning Snack')?.icon || "croissant",
            lunchDesc: menu?.meals.find(m => m.type === 'Lunch')?.description || "",
            lunchIcon: menu?.meals.find(m => m.type === 'Lunch')?.icon || "lunch-box",
        },
    });

     useEffect(() => {
        form.reset({
            morningSnackDesc: menu?.meals.find(m => m.type === 'Morning Snack')?.description || "",
            morningSnackIcon: menu?.meals.find(m => m.type === 'Morning Snack')?.icon || "croissant",
            lunchDesc: menu?.meals.find(m => m.type === 'Lunch')?.description || "",
            lunchIcon: menu?.meals.find(m => m.type === 'Lunch')?.icon || "lunch-box",
        });
    }, [menu, form, isOpen]);

    const onSubmit = (data: MenuFormData) => {
        const meals = [
            { type: 'Morning Snack', description: data.morningSnackDesc, icon: data.morningSnackIcon },
            { type: 'Lunch', description: data.lunchDesc, icon: data.lunchIcon },
        ];
        onSave(date, meals);
    };

    const morningSnackIcon = form.watch('morningSnackIcon');
    const lunchIcon = form.watch('lunchIcon');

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
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="space-y-4 rounded-md border p-4">
                             <h4 className="font-medium">Morning Snack</h4>
                             <FormField
                                control={form.control}
                                name="morningSnackIcon"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Icon</FormLabel>
                                        <FormControl>
                                            <IconPicker selectedIcon={field.value} onSelect={field.onChange} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="morningSnackDesc"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="e.g., Apple slices and crackers" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                           
                        </div>
                         <div className="space-y-4 rounded-md border p-4">
                             <h4 className="font-medium">Lunch</h4>
                              <FormField
                                control={form.control}
                                name="lunchIcon"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Icon</FormLabel>
                                        <FormControl>
                                            <IconPicker selectedIcon={field.value} onSelect={field.onChange} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="lunchDesc"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="e.g., Pasta with tomato sauce and a side salad" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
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
