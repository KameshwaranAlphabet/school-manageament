
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FlaskConical, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function UnderConstructionPage() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-background p-4 text-center">
      {/* Animated Background using theme colors */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-background to-primary/5"></div>
        <div className="absolute -bottom-1/4 left-0 h-1/2 w-1/2 animate-[pulse_8s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-full bg-primary/10 blur-3xl"></div>
        <div className="absolute -top-1/4 right-0 h-1/2 w-1/2 animate-[pulse_6s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-full bg-accent/20 blur-3xl"></div>
      </div>

      {/* Themed Card */}
      <Card className="relative z-10 w-full max-w-lg text-center shadow-2xl">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-dashed border-primary/20 bg-primary/10 text-primary">
            <FlaskConical className="h-12 w-12" strokeWidth={1.5} />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight">
            Feature in Incubation
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Our digital architects are currently crafting a new experience.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-6">
            This area is being meticulously developed and will be deployed upon completion.
          </p>
          <p className="text-sm font-medium text-accent-foreground">
            - The aLphabet IT Team -
          </p>
          <Button asChild className="mt-8">
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return to Dashboard
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
