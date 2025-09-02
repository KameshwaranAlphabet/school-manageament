import { getUsers } from "@/lib/users";
import { UsersClient } from "@/components/users/users-client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Book, Link2 } from "lucide-react";
import { ParentStudentMappingClient } from "@/components/parent-student-mapping/parent-student-mapping-client";
import { getParentStudentMappings } from "@/lib/parent-student-mapping";


export default async function UsersPage() {
    const initialUsers = await getUsers();
    const initialMappings = await getParentStudentMappings();

    return (
        <div className="p-4 md:p-8">
            <h1 className="mb-4 text-3xl font-bold tracking-tight">School Setup</h1>
            <p className="mb-8 text-muted-foreground">
                Manage users, classes, and parent-student relationships.
            </p>

            <Tabs defaultValue="users">
                <TabsList className="grid w-full grid-cols-3 md:w-[400px]">
                    <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />Users</TabsTrigger>
                    <TabsTrigger value="classes"><Book className="mr-2 h-4 w-4" />Classes</TabsTrigger>
                    <TabsTrigger value="mapping"><Link2 className="mr-2 h-4 w-4" />Parent-Student</TabsTrigger>
                </TabsList>
                <TabsContent value="users">
                    <UsersClient initialUsers={initialUsers} />
                </TabsContent>
                <TabsContent value="classes">
                     <Card>
                        <CardHeader>
                            <CardTitle>Class Management</CardTitle>
                            <CardDescription>Create and manage school classes.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">This feature is coming soon.</p>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="mapping">
                   <ParentStudentMappingClient 
                        initialUsers={initialUsers} 
                        initialMappings={initialMappings} 
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}
