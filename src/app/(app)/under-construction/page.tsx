import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { HardHat, ArrowLeft } from 'lucide-react';

export default function UnderConstructionPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-muted/20 p-4 text-center">
      <div className="flex max-w-md flex-col items-center rounded-lg border bg-card p-8 shadow-sm">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <HardHat className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Page Under Construction
        </h1>
        <p className="mt-4 text-muted-foreground">
          Our team is working hard to bring this feature to life. Please check back soon for updates!
        </p>
        <p className="mt-2 text-sm font-medium text-foreground">
          - The aLphabet IT Team -
        </p>
        <Button asChild className="mt-8">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
