
"use client";

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const mealIcons = [
    'apple', 'sandwich', 'salad', 'soup', 'pizza-slice', 'cookie', 
    'milk-carton', 'juice-box', 'croissant', 'lunch-box', 'taco', 'cupcake'
];

interface IconPickerProps {
    selectedIcon: string;
    onSelect: (icon: string) => void;
}

export function IconPicker({ selectedIcon, onSelect }: IconPickerProps) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start gap-4">
                     <Image 
                        src={`/icons/meals/${selectedIcon}.svg`} 
                        alt={selectedIcon} 
                        width={20} 
                        height={20}
                    />
                    <span>{selectedIcon.replace(/-/g, ' ')}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2">
                <div className="grid grid-cols-6 gap-2">
                    {mealIcons.map(icon => (
                        <Button
                            key={icon}
                            variant="ghost"
                            size="icon"
                            className={cn("h-10 w-10", selectedIcon === icon && "bg-accent border")}
                            onClick={() => onSelect(icon)}
                        >
                            <Image 
                                src={`/icons/meals/${icon}.svg`} 
                                alt={icon} 
                                width={24} 
                                height={24}
                            />
                        </Button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}
