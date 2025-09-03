
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Loader2, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { House } from "@/types";
import { awardPointsToHouse } from "@/lib/points";
import { useAuth } from "@/hooks/use-auth";

const bulkAwardSchema = z.object({
  houseId: z.string({ required_error: "Please select a house." }),
  points: z.coerce.number().int("Points must be a whole number.").min(-100, "Cannot deduct more than 100 points at once.").max(100, "Cannot award more than 100 points at once."),
  reason: z.string().min(5, "Please provide a reason of at least 5 characters.").max(100, "Reason cannot exceed 100 characters."),
});

type BulkAwardFormData = z.infer<typeof bulkAwardSchema>;

interface BulkAwardDialogProps {
    onPointsAwarded: () => void;
    houses: House[];
}

export function BulkAwardDialog({ onPointsAwarded, houses }: BulkAwardDialogProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<BulkAwardFormData>({
    resolver: zodResolver(bulkAwardSchema),
    defaultValues: {
        reason: "",
        points: 0,
    }
  });

  const onSubmit = async (data: BulkAwardFormData) => {
    if (!user) return;
    setIsSubmitting(true);
    try {
        const result = await awardPointsToHouse(data.houseId, data.points, data.reason, user.id);
        
        toast({
            title: "Bulk Points Awarded!",
            description: `${data.points} points have been awarded to ${result.count} students.`,
        });
        
        onPointsAwarded();
        setIsOpen(false);
        form.reset();

    } catch (error) {
         toast({
            variant: "destructive",
            title: "Failed to award points",
            description: "Could not save points. Please try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">
          <Trophy className="mr-2 h-4 w-4" />
          Bulk Award
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Bulk Award Points</DialogTitle>
          <DialogDescription>
            Award or deduct points from every student in an entire house. This action will be logged.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="houseId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>House</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a house" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {houses.map(house => (
                                        <SelectItem key={house.id} value={house.id}>
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full" style={{backgroundColor: house.color}}></div>
                                                {house.name}
                                            </div>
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
                    name="points"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Points (+/-)</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="e.g., 50 or -20" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Reason</FormLabel>
                            <FormControl>
                                <Textarea placeholder="e.g., Winning the annual sports day" {...field} />
                            </FormControl>
                             <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Award to House
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
