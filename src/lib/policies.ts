
import { faker } from '@faker-js/faker';
import type { SchoolPolicy } from '@/types';

let mockPolicies: SchoolPolicy[] = [];

const policyCategories = ['Academic', 'Behavior', 'IT & Infrastructure', 'General'];

const sampleIframe = `<div style="position:relative;padding-top:max(60%,324px);width:100%;height:0;"><iframe style="position:absolute;border:none;width:100%;height:100%;left:0;top:0;" src="https://online.fliphtml5.com/oouux/frxx/?&showToolbar=false"  seamless="seamless" scrolling="no" frameborder="0" allowtransparency="true" allowfullscreen="true"></iframe></div>`;

const initialPolicies = [
    { title: "Student Discipline Policy", category: "Behavior", description: "Outlines the school's expectations for student conduct, disciplinary procedures, and consequences for misconduct to ensure a safe and orderly learning environment." },
    { title: "Assessment Policy", category: "Academic", description: "Details the principles and practices of student assessment, including grading scales, examination rules, and procedures for evaluating academic progress." },
    { title: "Academic Integrity Policy", category: "Academic", description: "Defines academic honesty and outlines the consequences for plagiarism, cheating, and other forms of academic dishonesty." },
    { title: "Language Policy", category: "Academic", description: "Describes the school's approach to language instruction and use, supporting multilingualism and the development of communication skills." },
    { title: "Inclusion Policy", category: "General", description: "Affirms the school's commitment to providing an inclusive and equitable environment for all students, regardless of background or ability." },
    { title: "IT Policy", category: "IT & Infrastructure", description: "Governs the acceptable use of school technology resources, including networks, devices, and internet access, to ensure safety and security." },
    { title: "Lab Policy", category: "IT & Infrastructure", description: "Specifies the rules and safety procedures for the use of science labs, computer labs, and other specialized facilities." },
    { title: "Admission Policy", category: "General", description: "Outlines the criteria, procedures, and timelines for student admission and enrollment at the school." },
    { title: "Library (Learning Preserve) Policy", category: "IT & Infrastructure", description: "Details the rules for borrowing materials, use of library space, and access to digital resources to support research and reading." },
    { title: "Escalation Policy", category: "General", description: "Provides a clear pathway for students and parents to raise concerns or grievances and ensures they are addressed in a timely manner." },
    { title: "Transport Policy", category: "General", description: "Sets out the rules and regulations for students using school-provided transportation, ensuring their safety and well-being." },
];

const generatePolicies = () => {
    if (mockPolicies.length > 0) return;

    mockPolicies = initialPolicies.map(policy => {
        const now = new Date();
        return {
            id: faker.string.uuid(),
            title: policy.title,
            category: policy.category,
            description: policy.description,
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
