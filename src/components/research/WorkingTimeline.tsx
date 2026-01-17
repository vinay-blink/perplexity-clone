import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Search, Globe, ChevronDown, Check, Loader2, FileText, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import gsap from 'gsap';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface WorkingTimelineProps {
  parts: any[];
  userQuery: string;
  isComplete?: boolean;
  mode?: 'search' | 'research';
  hasContent?: boolean;
}

export const WorkingTimeline: React.FC<WorkingTimelineProps> = ({ parts, userQuery, isComplete = false, mode = 'search', hasContent = true }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [hasAnimatedComplete, setHasAnimatedComplete] = useState(false);
  
  // Collapse automatically when complete AND has content, but allow user to reopen
  useEffect(() => {
    if (isComplete && hasContent && !hasAnimatedComplete) {
      const timer = setTimeout(() => {
        setIsOpen(false);
        setHasAnimatedComplete(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
    // If complete but NO content, force open to show what happened (likely empty search result)
    if (isComplete && !hasContent && !isOpen) {
        setIsOpen(true);
    }
  }, [isComplete, hasContent, hasAnimatedComplete, isOpen]);

  // Extract tool calls with robust property checking
  const toolCalls = useMemo(() => {
    return parts.filter(p => p.type === 'tool-invocation');
  }, [parts]);
  
  // Extract search queries
  const searchQueries = useMemo(() => {
    return toolCalls
      .filter(t => (t.toolName === 'webSearch' || t.toolName === 'web_search' || t.toolName === 'google_search'))
      .map(t => {
        const args = t.args || t.input || {};
        return args.query || args.prompt;
      })
      .filter(Boolean);
  }, [toolCalls]);
  
  const uniqueQueries = Array.from(new Set(searchQueries));

  // Extract sources
  const sources = useMemo(() => {
    return toolCalls
      .filter(t => 
        (t.toolName === 'webSearch' || t.toolName === 'web_search' || t.toolName === 'google_search') && 
        t.state === 'result'
      )
      .flatMap(t => {
        const output = t.result || t.output;
        if (!output) return [];
        // Handle different output structures
        if (Array.isArray(output)) return output;
        if (output.results && Array.isArray(output.results)) return output.results;
        return [];
      })
      .slice(0, 10); // Show top 10 sources
  }, [toolCalls]);

  // Animate new items
  useEffect(() => {
    if (containerRef.current && isOpen) {
      const items = containerRef.current.querySelectorAll('.animate-item:not(.animated)');
      if (items.length > 0) {
        gsap.to(items, {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.1,
          ease: "power2.out",
          onComplete: () => {
            items.forEach(item => item.classList.add('animated'));
          }
        });
      }
    }
  }, [uniqueQueries.length, sources.length, isOpen]);

  // Loading state for the "Searching" text
  const isSearching = !isComplete && uniqueQueries.length > 0 && sources.length === 0;
  const isReviewing = !isComplete && sources.length > 0;
  
  if (!userQuery && parts.length === 0) return null;

  return (
    <div className="mb-6 w-full max-w-3xl mx-auto font-sans">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center justify-between mb-3 px-1">
          <CollapsibleTrigger className="flex items-center gap-2 group cursor-pointer">
            <div className="flex items-center gap-2">
              {isComplete ? (
                <div className="w-4 h-4 rounded-full bg-teal-500/10 flex items-center justify-center">
                  <Check size={10} className="text-teal-600" />
                </div>
              ) : (
                <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
              )}
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                {isComplete ? (mode === 'research' ? "Research complete" : "Search complete") : "Working..."}
              </span>
            </div>
            <ChevronDown 
              size={14} 
              className={cn(
                "text-muted-foreground transition-transform duration-300",
                isOpen ? "rotate-180" : ""
              )} 
            />
          </CollapsibleTrigger>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
            <span className={cn("w-1.5 h-1.5 rounded-full", isComplete ? "bg-muted" : "bg-teal-500 animate-pulse")} />
            <span>{isComplete ? "Finished" : "Active"}</span>
          </div>
        </div>

        <CollapsibleContent>
          <div ref={containerRef} className="relative pl-4 border-l-[1.5px] border-border/40 space-y-6 ml-2 pb-2">
            
            {/* Step 1: Plan */}
            <div className="relative animate-item opacity-0 translate-y-2">
              <div className={cn(
                "absolute -left-[21.5px] top-1.5 w-2.5 h-2.5 rounded-full border-[1.5px] bg-background z-10 transition-colors duration-300",
                isComplete ? "border-muted-foreground/30" : "border-teal-500"
              )} />
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                {mode === 'research' ? (
                  <>I will conduct an <span className="text-foreground font-medium">in-depth research</span> on <span className="text-foreground font-medium">{userQuery}</span>, review multiple sources, and provide comprehensive details with analysis.</>
                ) : (
                  <>I will search the web for <span className="text-foreground font-medium">{userQuery}</span> and provide a quick answer with key sources.</>
                )}
              </p>
            </div>

            {/* Step 2: Searching */}
            {uniqueQueries.length > 0 && (
              <div className="relative animate-item opacity-0 translate-y-2">
                 <div className="absolute -left-[21.5px] top-1.5 w-2.5 h-2.5 rounded-full border-[1.5px] border-muted-foreground/30 bg-background z-10" />
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="text-[13px] font-medium text-muted-foreground">
                    {mode === 'research' ? 'Researching' : 'Searching'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uniqueQueries.map((query, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full text-[12px] font-medium text-secondary-foreground border border-border/50 hover:bg-secondary/80 transition-colors cursor-default"
                    >
                      <Search size={10} className="text-muted-foreground" />
                      <span className="max-w-[200px] truncate">{query}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Reviewing */}
            {sources.length > 0 && (
              <div className="relative animate-item opacity-0 translate-y-2">
                 <div className="absolute -left-[21.5px] top-1.5 w-2.5 h-2.5 rounded-full border-[1.5px] border-muted-foreground/30 bg-background z-10" />
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="text-[13px] font-medium text-muted-foreground">
                    {isReviewing ? 'Reviewing sources' : 'Reviewed sources'} · {sources.length}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {sources.map((source: any, i: number) => (
                    <a 
                      key={i}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-2.5 rounded-md bg-background border border-border/40 hover:bg-muted/30 hover:border-border/80 transition-all group"
                    >
                      <div className="w-4 h-4 rounded-sm bg-muted/50 flex items-center justify-center overflow-hidden flex-shrink-0">
                        <img 
                          src={`https://www.google.com/s2/favicons?domain=${new URL(source.url).hostname}&sz=64`}
                          alt="" 
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                        <Globe size={10} className="text-muted-foreground/70 hidden" />
                      </div>
                      <div className="flex items-center justify-between flex-1 min-w-0">
                        <span className="text-[12px] font-medium text-foreground/80 truncate group-hover:text-primary transition-colors">
                          {source.title || source.url}
                        </span>
                        <span className="text-[10px] text-muted-foreground truncate ml-2">
                          {(() => { try { return new URL(source.url).hostname.replace('www.', '') } catch { return source.url } })()}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
            
            {/* Active Processing Step (Bottom) */}
            {!isComplete && (
               <div className="relative animate-item opacity-0 translate-y-2 pb-1">
                 <div className="absolute -left-[21.5px] top-1.5 w-2.5 h-2.5 rounded-full bg-teal-500 border-[1.5px] border-background shadow-[0_0_0_2px_rgba(20,184,166,0.2)] animate-pulse z-10" />
                 <span className="text-[13px] text-muted-foreground animate-pulse">
                   {sources.length > 0 ? (
                     mode === 'research' ? "Building comprehensive report..." : "Composing answer..."
                   ) : uniqueQueries.length > 0 ? (
                     "Browsing results..."
                   ) : (
                     "Planning search..."
                   )}
                 </span>
               </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};
