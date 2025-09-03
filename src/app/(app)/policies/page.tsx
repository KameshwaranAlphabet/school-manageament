
import { getPolicies } from "@/lib/policies";
import { PoliciesClient } from "@/components/policies/policies-client";

export default async function PoliciesPage() {
    const initialPolicies = await getPolicies();

    return <PoliciesClient initialPolicies={initialPolicies} />;
}
