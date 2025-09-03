
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FlaskConical, ArrowLeft } from 'lucide-react';

export default function UnderConstructionPage() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0a192f] p-4 text-center">
      {/* Animated Blueprint Background */}
      <div className="absolute inset-0 z-0 opacity-20">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute inset-0 animate-[pulse_4s_cubic-bezier(0.4,0,0.6,1)_infinite] bg-[radial-gradient(circle_at_50%_50%,#3b82f644,transparent_40%)]"></div>
        <div className="absolute bottom-0 left-1/4 h-1/2 w-1/2 animate-[pulse_6s_cubic-bezier(0.4,0,0.6,1)_infinite] rounded-full bg-[radial-gradient(circle_at_50%_50%,#3b82f622,transparent_60%)]"></div>
      </div>

      {/* Glassmorphism Card */}
      <div className="relative z-10 flex max-w-lg flex-col items-center rounded-2xl border border-primary/20 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-cyan-400/50 bg-primary/20 text-cyan-300">
          <FlaskConical className="h-12 w-12 animate-pulse" />
        </div>
        <h1 className="bg-gradient-to-br from-white to-slate-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent">
          Feature in Incubation
        </h1>
        <p className="mt-4 text-lg text-slate-300/80">
          Our digital architects are currently crafting a new experience. This area is being meticulously developed and will be deployed upon completion.
        </p>
        <p className="mt-4 text-sm font-medium text-cyan-400/70">
          - The aLphabet IT Team -
        </p>
        <Button asChild className="mt-8 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/20">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Return to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
