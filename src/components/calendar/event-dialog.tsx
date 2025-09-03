

"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { SchoolEvent, EventCategory, EventAudience } from "@/types";
import { cn } from "@/lib/utils";
import { Calendar as CalendarIcon, Sparkles, Loader2, Trash2 } from "lucide-react";
import { format, setHours, setMinutes } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { suggestEventDetails } from "@/ai/flows/smart-event-suggestions";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";

const audienceItems: { id: EventAudience, label: string }[] = [
    { id: 'school', label: 'Whole School' },
    { id: 'staff', label: 'Staff Only' },
    { id: 'student_parent', label: 'Students & Parents' },
];

const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  allDay: z.boolean(),
  start: z.date({ required_error: "Start date is required" }),
  end: z.date({ required_error: "End date is required" }),
  categoryId: z.string({ required_error: "Category is required" }),
  audience: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one audience.",
  }),
}).refine(data => data.end >= data.start, {
    message: "End date cannot be before start date.",
    path: ["end"],
});

type EventFormData = z.infer<typeof eventSchema>;

interface EventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Omit<SchoolEvent, "id" | "createdBy">) => void;
  onDelete: (eventId: string) => void;
  event?: SchoolEvent | null;
  selectedDate?: Date;
  categories: EventCategory[];
}

export function EventDialog({
  isOpen,
  onClose,
  onSave,
  onDelete,
  event,
  selectedDate,
  categories,
}: EventDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSuggesting, setIsSuggesting] = useState(false);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: event?.title || "",
      description: event?.description || "",
      allDay: event?.allDay ?? true,
      start: event?.start || selectedDate || new Date(),
      end: event?.end || selectedDate || new Date(),
      categoryId: event?.categoryId || (categories.length > 0 ? categories[0].id : ""),
      audience: event?.audience || ['school'],
    },
  });
  
  const allDay = useWatch({ control: form.control, name: 'allDay' });

  useEffect(() => {
    form.reset({
      title: event?.title || "",
      description: event?.description || "",
      allDay: event?.allDay ?? true,
      start: event?.start || selectedDate || new Date(),
      end: event?.end || selectedDate || new Date(),
      categoryId: event?.categoryId || (categories.length > 0 ? categories[0].id : ""),
      audience: event?.audience || ['school'],
    });
  }, [isOpen, event, selectedDate, categories, form]);


  const handleTimeChange = (date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return setMinutes(setHours(date, hours), minutes);
  };
  
  const canCreateEvent = user?.role === 'admin' || user?.role === 'staff';
  const canDeleteEvent = user?.role === 'admin';

  const onSubmit = (data: EventFormData) => {
    if (!canCreateEvent) return;
    onSave(data as Omit<SchoolEvent, "id" | "createdBy">);
    onClose();
  };
  
  const handleDelete = () => {
    if (event && canDeleteEvent) {
        onDelete(event.id);
        onClose();
    }
  }

  const handleSuggestion = async () => {
    setIsSuggesting(true);
    try {
      const suggestions = await suggestEventDetails({
          classDetails: 'This is a Grade 10 Math class focusing on Algebra and Geometry. The students are preparing for their mid-term exams.',
          existingEvents: 'Mid-term exams start next week. Parent-teacher conference is scheduled for the end of the month.'
      });
      form.setValue('title', suggestions.title);
      form.setValue('description', suggestions.description);
      
      const suggestedCategoryName = suggestions.category.toLowerCase();
      const foundCategory = categories.find(c => c.name.toLowerCase() === suggestedCategoryName);
      if (foundCategory) {
          form.setValue('categoryId', foundCategory.id);
      }
      
      toast({
          title: "Suggestions applied!",
          description: "AI has filled in the event details for you.",
      });
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Suggestion failed",
            description: "Could not get AI suggestions. Please try again.",
        });
    } finally {
        setIsSuggesting(false);
    }
  };
  
  const formattedTime = (date: Date) => format(date, 'HH:mm');

  const getCategoryFromId = (id: string) => categories.find(c => c.id === id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{event ? (canCreateEvent ? "Edit Event" : "Event Details") : "Create New Event"}</DialogTitle>
          {!canCreateEvent && event ? (
             <div className="flex items-center space-x-2 pt-2">
                <Badge style={{ backgroundColor: getCategoryFromId(event.categoryId)?.color }}>
                  {getCategoryFromId(event.categoryId)?.name}
                </Badge>
                <span className="text-sm text-muted-foreground">
                    {format(event.start, 'PPP')}
                    {!event.allDay && ` at ${format(event.start, 'p')}`}
                    {' - '}
                    {format(event.end, 'PPP')}
                    {!event.allDay && ` at ${format(event.end, 'p')}`}
                </span>
             </div>
          ) : (
            <DialogDescription>
              {event ? "Edit the details for your event." : "Fill in the details for your new event."}
            </DialogDescription>
          )}
        </DialogHeader>

        {canCreateEvent ? (
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="flex items-center gap-2">
                    <div className="flex-grow">
                        <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Mid-term Exam" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleSuggestion}
                        disabled={isSuggesting}
                        className="mt-8 flex-shrink-0"
                        aria-label="Get AI Suggestions"
                    >
                        {isSuggesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    </Button>
                </div>
                 <FormField
                    control={form.control}
                    name="audience"
                    render={() => (
                        <FormItem>
                        <div className="mb-4">
                            <FormLabel className="text-base">Target Audience</FormLabel>
                            <p className="text-sm text-muted-foreground">
                                Select who should see this event.
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                            {audienceItems.map((item) => (
                                <FormField
                                key={item.id}
                                control={form.control}
                                name="audience"
                                render={({ field }) => {
                                    return (
                                    <FormItem
                                        key={item.id}
                                        className="flex flex-row items-start space-x-3 space-y-0"
                                    >
                                        <FormControl>
                                        <Checkbox
                                            checked={field.value?.includes(item.id)}
                                            onCheckedChange={(checked) => {
                                            return checked
                                                ? field.onChange([...field.value, item.id])
                                                : field.onChange(
                                                    field.value?.filter(
                                                    (value) => value !== item.id
                                                    )
                                                )
                                            }}
                                        />
                                        </FormControl>
                                        <FormLabel className="font-normal">
                                            {item.label}
                                        </FormLabel>
                                    </FormItem>
                                    )
                                }}
                                />
                            ))}
                        </div>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                        <Textarea placeholder="Describe the event..." {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                    control={form.control}
                    name="allDay"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                             <FormControl>
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <FormLabel className="font-normal">
                                All-day event
                            </FormLabel>
                        </FormItem>
                    )}
                />

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                     <FormField
                        control={form.control}
                        name="start"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Start Date & Time</FormLabel>
                            <div className="grid grid-cols-1 gap-2">
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus/>
                                    </PopoverContent>
                                </Popover>
                                {!allDay && <Input type="time" value={formattedTime(field.value)} onChange={(e) => field.onChange(handleTimeChange(field.value, e.target.value))} />}
                            </div>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="end"
                        render={({ field }) => (
                         <FormItem>
                            <FormLabel>End Date & Time</FormLabel>
                            <div className="grid grid-cols-1 gap-2">
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus/>
                                    </PopoverContent>
                                </Popover>
                                {!allDay && <Input type="time" value={formattedTime(field.value)} onChange={(e) => field.onChange(handleTimeChange(field.value, e.target.value))} />}
                            </div>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
                
                <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {categories.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full" style={{backgroundColor: cat.color}}></div>
                                        {cat.name}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />

                <DialogFooter className="sm:justify-between pt-4">
                    <div>
                        {event && canDeleteEvent && (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={handleDelete}
                                className="mr-auto"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </Button>
                        )}
                    </div>
                    <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit">Save Event</Button>
                    </div>
                </DialogFooter>
            </form>
            </Form>
        ) : (
            event && (
                <div className="space-y-4 pt-4">
                    <p className="whitespace-pre-wrap text-foreground/90">{event.description}</p>
                    <DialogFooter>
                         <Button type="button" variant="outline" onClick={onClose}>
                            Close
                        </Button>
                    </DialogFooter>
                </div>
            )
        )}

      </DialogContent>
    </Dialog>
  );
}
