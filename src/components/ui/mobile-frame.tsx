import { cn } from "@/lib/utils";

interface MobileFrameProps {
  children: React.ReactNode;
  className?: string;
}

export const MobileFrame = ({ children, className }: MobileFrameProps) => {
  return (
    <div className={cn(
      "max-w-sm mx-auto bg-background rounded-[2.5rem] border-8 border-gray-800 shadow-2xl overflow-hidden",
      "relative before:content-[''] before:absolute before:top-0 before:left-1/2 before:-translate-x-1/2",
      "before:w-16 before:h-1 before:bg-gray-800 before:rounded-b-lg before:z-10",
      className
    )}>
      <div className="bg-background min-h-[600px]">
        {children}
      </div>
    </div>
  );
};