
"use client";

import { useState, useMemo } from 'react';
import type { SchoolPolicy } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { getPolicies, addPolicy, updatePolicy, deletePolicy } from '@/lib/policies';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { PolicyList } from './policy-list';
import { PolicyViewer } from './policy-viewer';
import { PolicyDialog } from './policy-dialog';

interface PoliciesClientProps {
    initialPolicies: SchoolPolicy[];
}

export function PoliciesClient({ initialPolicies }: PoliciesClientProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const router = useRouter();

    const [policies, setPolicies] = useState(initialPolicies);
    const [selectedPolicy, setSelectedPolicy] = useState<SchoolPolicy | null>(null);
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [policyToEdit, setPolicyToEdit] = useState<SchoolPolicy | null>(null);

    const isAdmin = user?.role === 'admin';

    const policiesByCategory = useMemo(() => {
        const visiblePolicies = isAdmin ? policies : policies.filter(p => p.visible);
        return visiblePolicies.reduce((acc, policy) => {
            (acc[policy.category] = acc[policy.category] || []).push(policy);
            return acc;
        }, {} as Record<string, SchoolPolicy[]>);
    }, [policies, isAdmin]);

    const categories = useMemo(() => Object.keys(policiesByCategory).sort(), [policiesByCategory]);

    const refreshPolicies = async () => {
        const updatedPolicies = await getPolicies();
        setPolicies(updatedPolicies);
        router.refresh();
    };

    const handleViewPolicy = (policy: SchoolPolicy) => {
        setSelectedPolicy(policy);
        setIsViewerOpen(true);
    };

    const handleOpenNewPolicyDialog = () => {
        setPolicyToEdit(null);
        setIsEditorOpen(true);
    };

    const handleEditPolicy = (policy: SchoolPolicy) => {
        setPolicyToEdit(policy);
        setIsEditorOpen(true);
    };

    const handleSavePolicy = async (data: Omit<SchoolPolicy, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            if (policyToEdit) {
                await updatePolicy({ ...data, id: policyToEdit.id, createdAt: policyToEdit.createdAt, updatedAt: new Date() });
                toast({ title: "Policy updated!", description: "The policy has been saved." });
            } else {
                await addPolicy(data);
                toast({ title: "Policy created!", description: "The new policy has been added." });
            }
            await refreshPolicies();
        } catch (error) {
            toast({ variant: 'destructive', title: "Save failed", description: "Could not save the policy." });
        } finally {
            setIsEditorOpen(false);
        }
    };

    const handleDeletePolicy = async (policyId: string) => {
        try {
            await deletePolicy(policyId);
            await refreshPolicies();
            toast({ title: "Policy deleted" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Delete failed" });
        }
    };

    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">School Policies</h1>
                    <p className="text-lg text-muted-foreground mt-1">
                        Official guidelines and regulations of the school.
                    </p>
                </div>
                {isAdmin && (
                    <Button onClick={handleOpenNewPolicyDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Policy
                    </Button>
                )}
            </div>

            {categories.map(category => (
                <Card key={category}>
                    <CardHeader>
                        <CardTitle>{category}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <PolicyList
                            policies={policiesByCategory[category]}
                            onView={handleViewPolicy}
                            onEdit={isAdmin ? handleEditPolicy : undefined}
                            onDelete={isAdmin ? handleDeletePolicy : undefined}
                            isAdmin={isAdmin}
                        />
                    </CardContent>
                </Card>
            ))}

            {selectedPolicy && (
                <PolicyViewer
                    policy={selectedPolicy}
                    isOpen={isViewerOpen}
                    onClose={() => setIsViewerOpen(false)}
                />
            )}

            {isEditorOpen && (
                 <PolicyDialog
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    onSave={handleSavePolicy}
                    policy={policyToEdit}
                    categories={categories}
                />
            )}
        </div>
    );
}
