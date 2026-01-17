import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { Layers, X } from 'lucide-react';

interface Source {
  url: string;
  title: string;
  index: number;
}

interface SourcesSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sources: Source[];
}

export const SourcesSidebar: React.FC<SourcesSidebarProps> = ({ open, onOpenChange, sources }) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto p-0">
        <div className="p-6 border-b sticky top-0 bg-background/95 backdrop-blur z-10">
          <SheetHeader className="flex flex-row items-center justify-between space-y-0">
            <SheetTitle className="flex items-center gap-2 text-lg">
              <Layers className="w-5 h-5" />
              {sources.length} sources
            </SheetTitle>
            <SheetClose className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </SheetClose>
          </SheetHeader>
        </div>
        
        <div className="p-4 space-y-3">
          {sources.map((source, i) => (
            <a 
              key={i} 
              href={source.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="group block p-4 bg-card hover:bg-muted/50 border border-border/40 hover:border-border rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 border border-border/50">
                    <img 
                      src={`https://www.google.com/s2/favicons?domain=${new URL(source.url).hostname}&sz=64`} 
                      alt="" 
                      className="w-3.5 h-3.5 opacity-70"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground truncate font-medium max-w-[200px]">
                    {new URL(source.url).hostname}
                  </span>
                  <span className="text-[10px] text-muted-foreground/50 ml-auto font-mono">
                    {i + 1}
                  </span>
                </div>
                
                <h3 className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {source.title}
                </h3>
                
                <div className="flex items-center gap-1 mt-1">
                   <p className="text-xs text-muted-foreground line-clamp-1 opacity-70 break-all">
                     {source.url}
                   </p>
                </div>
              </div>
            </a>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
};
