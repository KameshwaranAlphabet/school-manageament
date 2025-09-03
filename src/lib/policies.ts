
import { faker } from '@faker-js/faker';
import type { SchoolPolicy } from '@/types';

let mockPolicies: SchoolPolicy[] = [];

const policyCategories = ['Academic', 'Behavior', 'IT & Infrastructure', 'General'];

const sampleIframe = `<div style="position:relative;padding-top:max(60%,324px);width:100%;height:0;"><iframe style="position:absolute;border:none;width:100%;height:100%;left:0;top:0;" src="https://online.fliphtml5.com/oouux/frxx/?&showToolbar=false"  seamless="seamless" scrolling="no" frameborder="0" allowtransparency="true" allowfullscreen="true"></iframe></div>`;

const initialPolicies = [
    { title: "Student Discipline Policy", category: "Behavior" },
    { title: "Assessment Policy", category: "Academic" },
    { title: "Academic Integrity Policy", category: "Academic" },
    { title: "Language Policy", category: "Academic" },
    { title: "Inclusion Policy", category: "General" },
    { title: "IT Policy", category: "IT & Infrastructure" },
    { title: "Lab Policy", category: "IT & Infrastructure" },
    { title: "Admission Policy", category: "General" },
    { title: "Library (Learning Preserve) Policy", category: "IT & Infrastructure" },
    { title: "Escalation Policy", category: "General" },
    { title: "Transport Policy", category: "General" },
];

const generatePolicies = () => {
    if (mockPolicies.length > 0) return;

    mockPolicies = initialPolicies.map(policy => {
        const now = new Date();
        return {
            id: faker.string.uuid(),
            title: policy.title,
            category: policy.category,
            description: faker.lorem.paragraph(),
            iframeEmbedCode: sampleIframe,
            visible: true,
            createdAt: faker.date.past({ years: 1, refDate: now }),
            updatedAt: faker.date.recent({ days: 30, refDate: now }),
        }
    });
};

generatePolicies();


export const getPolicies = async (): Promise<SchoolPolicy[]> => {
    return Promise.resolve(mockPolicies);
};

export const addPolicy = async (policy: Omit<SchoolPolicy, 'id' | 'createdAt' | 'updatedAt'>): Promise<SchoolPolicy> => {
    const newPolicy: SchoolPolicy = { 
        ...policy, 
        id: faker.string.uuid(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    mockPolicies = [newPolicy, ...mockPolicies];
    return Promise.resolve(newPolicy);
};

export const updatePolicy = async (updatedPolicy: SchoolPolicy): Promise<SchoolPolicy> => {
    const policyWithTimestamp = { ...updatedPolicy, updatedAt: new Date() };
    mockPolicies = mockPolicies.map(p => p.id === policyWithTimestamp.id ? policyWithTimestamp : p);
    return Promise.resolve(policyWithTimestamp);
};

export const deletePolicy = async (policyId: string): Promise<{ success: boolean }> => {
    const initialLength = mockPolicies.length;
    mockPolicies = mockPolicies.filter(p => p.id !== policyId);
    return Promise.resolve({ success: mockPolicies.length < initialLength });
};
