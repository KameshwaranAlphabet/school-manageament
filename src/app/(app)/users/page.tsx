import { getUsers } from "@/lib/users";
import { UsersClient } from "@/components/users/users-client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Book, Link2 } from "lucide-react";
import { ParentStudentMappingClient } from "@/components/parent-student-mapping/parent-student-mapping-client";
import { getParentStudentMappings } from "@/lib/parent-student-mapping";
import { ClassesClient } from "@/components/classes/classes-client";
import { getClasses } from "@/lib/classes";


export default async function UsersPage() {
    const initialUsers = await getUsers();
    const initialMappings = await getParentStudentMappings();
    const initialClasses = await getClasses();

    return (
        <div className="p-4 md:p-8 flex flex-col h-full">
            <div>
                <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">School Setup</h1>
                <p className="mb-8 text-muted-foreground">
                    Manage users, classes, and parent-student relationships.
                </p>
            </div>

            <Tabs defaultValue="users" className="flex flex-col flex-grow">
                <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 md:w-[400px]">
                    <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />Users</TabsTrigger>
                    <TabsTrigger value="classes"><Book className="mr-2 h-4 w-4" />Classes</TabsTrigger>
                    <TabsTrigger value="mapping"><Link2 className="mr-2 h-4 w-4" />Parent-Student</TabsTrigger>
                </TabsList>
                <div className="flex-grow overflow-y-auto mt-4">
                    <TabsContent value="users">
                        <UsersClient initialUsers={initialUsers} />
                    </TabsContent>
                    <TabsContent value="classes">
                        <ClassesClient 
                            initialClasses={initialClasses} 
                            initialUsers={initialUsers}
                        />
                    </TabsContent>
                    <TabsContent value="mapping">
                    <ParentStudentMappingClient 
                            initialUsers={initialUsers} 
                            initialMappings={initialMappings} 
                        />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
