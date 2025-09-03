
"use client"

import { Pie, PieChart, ResponsiveContainer, Cell, Legend, Tooltip } from 'recharts';

interface AttendancePieChartProps {
    data: { name: string; value: number; fill: string; }[];
}

export function AttendancePieChart({ data }: AttendancePieChartProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={120}
                    innerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    strokeWidth={2}
                    paddingAngle={5}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} stroke={entry.fill} />
                    ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ 
                        background: 'hsl(var(--background))', 
                        border: '1px solid hsl(var(--border))', 
                        borderRadius: 'var(--radius)' 
                    }} 
                />
                <Legend iconType="circle" />
            </PieChart>
        </ResponsiveContainer>
    );
}
