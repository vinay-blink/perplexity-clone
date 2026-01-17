import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Share2, Copy, RefreshCw, Layers, Globe, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SourcesSidebar } from './SourcesSidebar';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

interface Source {
  url: string;
  title: string;
  index: number;
}

interface AnswerViewProps {
  content: string;
  isLinksTab?: boolean;
  isImagesTab?: boolean;
}

const Citation = ({ index, source }: { index: number; source?: Source }) => {
  if (!source) return <span className="text-[10px] align-super text-muted-foreground">[{index}]</span>;

  return (
    <HoverCard openDelay={200}>
      <HoverCardTrigger asChild>
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center w-4 h-4 ml-0.5 -mt-2 align-super text-[9px] font-bold text-muted-foreground bg-secondary hover:bg-muted-foreground/20 rounded-full transition-colors cursor-pointer no-underline"
        >
          {index}
        </a>
      </HoverCardTrigger>
      <HoverCardContent className="w-80 p-3" align="start">
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
              <img 
                src={`https://www.google.com/s2/favicons?domain=${new URL(source.url).hostname}&sz=128`} 
                alt="Favicon" 
                className="w-4 h-4 opacity-70"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                }}
              />
              <Globe size={14} className="text-muted-foreground hidden" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium leading-tight line-clamp-2 hover:text-primary transition-colors">
                {source.title}
              </h4>
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {new URL(source.url).hostname}
              </p>
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};

export const AnswerView: React.FC<AnswerViewProps> = ({ content, isLinksTab, isImagesTab }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Extract sources first
  const { cleanContent, sources } = useMemo(() => {
    const lines = content.split('\n');
    // More robust heading detection (case insensitive, various markers)
    const sourcesHeadingIndex = lines.findIndex(l => {
      const lower = l.toLowerCase().trim();
      // More robust regex-based detection
      return /^(#+\s*)?[\*_]*(sources?|references?|citations?)[\*_]*:?$/i.test(lower);
    });
    
    let cleanContent = content;
    let extractedSources: Source[] = [];

    if (sourcesHeadingIndex !== -1) {
      cleanContent = lines.slice(0, sourcesHeadingIndex).join('\n');
      const sourcesLines = lines.slice(sourcesHeadingIndex + 1);
      
      // Filter out empty lines to avoid parsing issues, but keep structure
      extractedSources = sourcesLines
        .filter(line => line.trim() !== '')
        .map((line, idx) => {
          // Normalize line to remove list markers
          const cleanLine = line.replace(/^\s*(?:\[\d+\]|\d+\.|-|\*)\s*/, '').trim();
          
          // 1. Markdown link: [Title](URL) or [Title](URL) - description
          const markdownMatch = cleanLine.match(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/);
          if (markdownMatch) {
            return {
              title: markdownMatch[1].trim(),
              url: markdownMatch[2].trim(),
              index: 0 // Will assign index later
            };
          }

          // 2. Raw URL with optional title: "Title: URL" or "URL"
          const urlMatch = cleanLine.match(/(?:(.+?)(?::|–|-)\s*)?(https?:\/\/[^\s\)]+)/);
          if (urlMatch) {
            return {
              title: (urlMatch[1] || new URL(urlMatch[2]).hostname).trim(),
              url: urlMatch[2].trim(),
              index: 0
            };
          }
          
          return null;
        })
        .filter((s): s is Omit<Source, 'index'> => s !== null)
        .map((s, i) => ({ ...s, index: i + 1 }));
    } else {
        // Fallback: If no heading found, look for a block of links at the end
        // This handles cases where the agent forgets the "Sources" heading
        const lastLines = lines.slice(-10); // Check last 10 lines
        const linkLines = lastLines.filter(l => /https?:\/\//.test(l));
        
        // If we have a cluster of links at the end (e.g. > 50% of last few lines are links)
        if (linkLines.length > 0 && linkLines.length >= lastLines.filter(l => l.trim()).length * 0.5) {
             // Attempt to extract them
             const potentialSources = linkLines.map((line, idx) => {
                const urlMatch = line.match(/https?:\/\/[^\s\)]+/);
                if (urlMatch) {
                    return {
                        url: urlMatch[0],
                        title: new URL(urlMatch[0]).hostname,
                        index: idx + 1
                    };
                }
                return null;
             }).filter((s): s is Source => s !== null);

             if (potentialSources.length > 0) {
                 extractedSources = potentialSources.map((s, i) => ({...s, index: i + 1}));
                 // Remove these lines from content
                 // Find the start index of these lines in the original array
                 // This is a bit risky but better than duplicating
                 const firstSourceLine = lastLines.find(l => l.includes(potentialSources[0].url));
                 if (firstSourceLine) {
                     const idx = lines.lastIndexOf(firstSourceLine);
                     if (idx !== -1) {
                         cleanContent = lines.slice(0, idx).join('\n');
                     }
                 }
             }
        }
    }
    
    return { cleanContent, sources: extractedSources };
  }, [content]);

  if (isLinksTab) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Layers className="w-5 h-5" />
          {sources.length} Sources
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sources.map((source, i) => (
            <a 
              key={i} 
              href={source.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="group p-4 bg-card border border-border/50 rounded-xl hover:bg-muted/50 hover:border-border transition-all duration-200"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <img 
                    src={`https://www.google.com/s2/favicons?domain=${new URL(source.url).hostname}&sz=128`} 
                    alt="Favicon" 
                    className="w-4 h-4 opacity-70"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                    {source.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="truncate">{new URL(source.url).hostname}</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                    <span>{i + 1}</span>
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    );
  }

  if (isImagesTab) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
          <Globe size={24} className="opacity-20" />
        </div>
        <p className="text-sm font-medium">No images found</p>
      </div>
    );
  }

  if (!content.trim()) return null;

  return (
    <div className="space-y-6 animate-fade-in group">
      <div className="prose prose-zinc prose-sm sm:prose-base max-w-none text-foreground/90">
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ children }) => {
               // Helper to process children and replace [1] with citations
               const processText = (text: string) => {
                 const parts = text.split(/(\[\d+\])/g);
                 return parts.map((part, i) => {
                   const match = part.match(/\[(\d+)\]/);
                   if (match) {
                     const index = parseInt(match[1]);
                     const source = sources.find(s => s.index === index);
                     return <Citation key={`${index}-${i}`} index={index} source={source} />;
                   }
                   return part;
                 });
               };

               return (
                 <p className="mb-4 last:mb-0 leading-7">
                   {React.Children.map(children, child => {
                     if (typeof child === 'string') return processText(child);
                     return child;
                   })}
                 </p>
               );
            },
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline underline-offset-4 decoration-primary/30">
                {children}
              </a>
            ),
            h2: ({ children }) => <h2 className="text-lg font-semibold mt-8 mb-4 tracking-tight">{children}</h2>,
            h3: ({ children }) => <h3 className="text-base font-semibold mt-6 mb-3 tracking-tight">{children}</h3>,
            ul: ({ children }) => <ul className="list-disc pl-5 space-y-2 mb-4 marker:text-muted-foreground/50">{children}</ul>,
            li: ({ children }) => <li className="pl-1">{children}</li>,
          }}
        >
          {cleanContent}
        </ReactMarkdown>
      </div>

      <div className="flex items-center gap-2 pt-2 pb-1">
        <div className="flex items-center gap-2 mr-4">
           {sources.length > 0 && (
             <button 
               onClick={() => setIsSidebarOpen(true)}
               className="flex items-center gap-2 px-4 py-2 rounded-full border border-teal-600/30 bg-teal-50/50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 text-sm font-medium hover:bg-teal-100/50 dark:hover:bg-teal-900/30 transition-all cursor-pointer group shadow-sm"
             >
               <div className="flex items-center -space-x-2 mr-1">
                 {sources.slice(0, 3).map((source, i) => (
                   <div key={i} className="relative w-5 h-5 rounded-full border border-background bg-background flex items-center justify-center overflow-hidden shadow-sm" style={{ zIndex: 10 - i }}>
                     <img 
                       src={`https://www.google.com/s2/favicons?domain=${new URL(source.url).hostname}&sz=64`}
                       alt=""
                       className="w-3.5 h-3.5 object-cover"
                       onError={(e) => {
                         (e.target as HTMLImageElement).style.display = 'none';
                         (e.target as HTMLImageElement).parentElement?.classList.add('hidden');
                       }}
                     />
                   </div>
                 ))}
               </div>
               <span>{sources.length} sources</span>
             </button>
           )}
        </div>
        
        <div className="flex items-center gap-1 ml-auto">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-secondary/80 text-muted-foreground/70 hover:text-foreground transition-all text-xs font-medium">
            <Share2 size={14} />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-secondary/80 text-muted-foreground/70 hover:text-foreground transition-all text-xs font-medium">
            <RefreshCw size={14} />
            <span className="hidden sm:inline">Rewrite</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-secondary/80 text-muted-foreground/70 hover:text-foreground transition-all text-xs font-medium">
            <Copy size={14} />
            <span className="hidden sm:inline">Copy</span>
          </button>
        </div>
      </div>
      <SourcesSidebar 
        open={isSidebarOpen} 
        onOpenChange={setIsSidebarOpen} 
        sources={sources} 
      />
    </div>
  );
};