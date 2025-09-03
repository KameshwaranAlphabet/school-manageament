
"use client";

import { useState, useEffect } from "react";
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
import { Plus, Loader2, TrendingUp, TrendingDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { User, PointCriterion } from "@/types";
import { getUsers } from "@/lib/users";
import { getPointCriteria, awardPoints } from "@/lib/points";
import { StudentSelector } from "./student-selector";
import { ScrollArea } from "../ui/scroll-area";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { cn } from "@/lib/utils";

const awardPointsSchema = z.object({
  studentId: z.string({ required_error: "Please select a student." }),
  criteriaId: z.string({ required_error: "Please select a reason." }),
});

type AwardPointsFormData = z.infer<typeof awardPointsSchema>;

interface AwardPointsDialogProps {
    onPointsAwarded: () => void;
}

export function AwardPointsDialog({ onPointsAwarded }: AwardPointsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [students, setStudents] = useState<User[]>([]);
  const [criteria, setCriteria] = useState<PointCriterion[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      const fetchData = async () => {
        const allUsers = await getUsers();
        const allCriteria = await getPointCriteria();
        setStudents(allUsers.filter((u) => u.role === "student"));
        setCriteria(allCriteria.filter(c => c.active));
      };
      fetchData();
    }
  }, [isOpen]);

  const form = useForm<AwardPointsFormData>({
    resolver: zodResolver(awardPointsSchema),
  });

  const selectedCriterionId = form.watch("criteriaId");
  const selectedCriterion = criteria.find(c => c.id === selectedCriterionId);

  const onSubmit = async (data: AwardPointsFormData) => {
    setIsSubmitting(true);
    try {
        // In a real app, you would get the logged-in user's ID
        const mockAssignerId = 'user-admin-01'; 
        await awardPoints(data.studentId, data.criteriaId, mockAssignerId);
        
        toast({
            title: "Points Awarded!",
            description: "The student's points have been updated.",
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
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Award Points
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Award House Points</DialogTitle>
          <DialogDescription>
            Select a student and a reason to award or deduct points.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                    <div className="space-y-4">
                        <FormField
                            control={form.control}
                            name="studentId"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Student</FormLabel>
                                <FormControl>
                                    <StudentSelector
                                        students={students}
                                        value={field.value}
                                        onChange={field.onChange}
                                    />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         {selectedCriterion && (
                            <div className="p-4 rounded-lg bg-muted border text-center space-y-2">
                                <p className="text-sm text-muted-foreground">Points to be awarded/deducted</p>
                                <p className={cn(
                                    "text-5xl font-bold flex items-center justify-center gap-2",
                                    selectedCriterion.points > 0 ? "text-green-500" : "text-red-500"
                                )}>
                                    {selectedCriterion.points > 0 ? <TrendingUp /> : <TrendingDown />}
                                    {Math.abs(selectedCriterion.points)}
                                </p>
                            </div>
                        )}
                    </div>
                    <FormField
                        control={form.control}
                        name="criteriaId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Reason for Award/Deduction</FormLabel>
                                <FormControl>
                                     <RadioGroup
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        className="grid grid-cols-2 gap-2"
                                     >
                                        <ScrollArea className="h-72 rounded-md border p-2">
                                             <div className="space-y-2">
                                                <h4 className="font-semibold text-green-600 px-2">Positive</h4>
                                                {criteria.filter(c => c.points > 0).map(c => (
                                                    <FormItem key={c.id} className="flex items-center space-x-3 space-y-0">
                                                        <FormControl>
                                                            <RadioGroupItem value={c.id} />
                                                        </FormControl>
                                                         <FormLabel className="font-normal flex justify-between items-center w-full cursor-pointer p-2 rounded-md hover:bg-muted/50">
                                                            <span>{c.name}</span>
                                                            <span className="font-semibold">{c.points} pts</span>
                                                         </FormLabel>
                                                    </FormItem>
                                                ))}
                                             </div>
                                        </ScrollArea>
                                        <ScrollArea className="h-72 rounded-md border p-2">
                                             <div className="space-y-2">
                                                <h4 className="font-semibold text-red-600 px-2">Negative</h4>
                                                {criteria.filter(c => c.points < 0).map(c => (
                                                    <FormItem key={c.id} className="flex items-center space-x-3 space-y-0">
                                                        <FormControl>
                                                            <RadioGroupItem value={c.id} />
                                                        </FormControl>
                                                        <FormLabel className="font-normal flex justify-between items-center w-full cursor-pointer p-2 rounded-md hover:bg-muted/50">
                                                           <span>{c.name}</span>
                                                           <span className="font-semibold">{c.points} pts</span>
                                                         </FormLabel>
                                                    </FormItem>
                                                ))}
                                             </div>
                                        </ScrollArea>
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                 </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
