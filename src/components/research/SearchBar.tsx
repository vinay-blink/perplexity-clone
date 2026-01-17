import React, { useState, useRef, useEffect } from 'react';
import { Search, ArrowRight, Globe, Paperclip, Telescope } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface SearchBarProps {
  onSearch: (query: string, mode: 'search' | 'research') => void;
  isLoading?: boolean;
  compact?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading, compact }) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'search' | 'research'>('search');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!query.trim()) {
        setSuggestions([]);
        return;
      }

      try {
        const response = await fetch(`https://za9db8ln--suggestions.functions.blink.new?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        setSuggestions(data.suggestions || []);
      } catch (error) {
        console.error("Failed to fetch suggestions", error);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim(), mode);
      setQuery(''); // Clear input after search
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'; // Reset height
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [query]);

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative w-full transition-all duration-300",
        compact ? "max-w-3xl" : "max-w-2xl mx-auto",
        showSuggestions && suggestions.length > 0 ? "z-50" : "z-auto"
      )}
    >
      <form 
        onSubmit={handleSubmit}
        className={cn(
          "relative flex flex-col bg-card border border-border/40 transition-all duration-200 focus-within:border-border/60 focus-within:shadow-sm",
          compact ? "rounded-3xl p-3 shadow-sm" : "rounded-2xl p-4 shadow-md"
        )}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          className={cn(
            "w-full bg-transparent border-none outline-none focus:outline-none focus:ring-0 resize-none px-2 text-[16px] leading-relaxed placeholder:text-muted-foreground/50",
            compact ? "min-h-[24px]" : "min-h-[40px] max-h-[200px]"
          )}
          style={{ 
            height: 'auto',
            overflowY: query.split('\n').length > 8 ? 'auto' : 'hidden' 
          }}
        />

        <div className="flex items-center justify-between mt-3 px-1">
          {/* Left Side: Search Modes */}
          <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-[10px] border border-border/10">
            <HoverCard openDelay={200}>
              <HoverCardTrigger asChild>
                <button
                  type="button"
                  onClick={() => setMode('search')}
                  className={cn(
                    "flex items-center justify-center p-2 rounded-[8px] transition-all duration-200",
                    mode === 'search'
                      ? "bg-background text-emerald-600 shadow-sm ring-1 ring-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.15)]"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                  )}
                >
                  <Search size={16} strokeWidth={2.5} />
                </button>
              </HoverCardTrigger>
              <HoverCardContent side="bottom" align="start" className="w-80 p-4 bg-[#18181b] text-white border-zinc-800">
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-sm text-zinc-100">Search</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">Fast answers to everyday questions</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-zinc-400">Pro</span>
                      <Switch className="scale-75 data-[state=checked]:bg-emerald-500" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-zinc-300 leading-relaxed">
                      <span className="text-emerald-400 font-medium">Try Pro Search</span>
                      <br />
                      Advanced search with 10x the sources; powered by top models
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">
                      3 queries remaining today
                    </div>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs font-medium rounded-full mt-1">
                    Upgrade to Pro
                  </Button>
                </div>
              </HoverCardContent>
            </HoverCard>

            <HoverCard openDelay={200}>
              <HoverCardTrigger asChild>
                <button
                  type="button"
                  onClick={() => setMode('research')}
                  className={cn(
                    "flex items-center justify-center p-2 rounded-[8px] transition-all duration-200",
                    mode === 'research'
                      ? "bg-background text-emerald-600 shadow-sm ring-1 ring-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.15)]"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                  )}
                >
                  <Telescope size={16} strokeWidth={2.5} />
                </button>
              </HoverCardTrigger>
              <HoverCardContent side="bottom" align="start" className="w-80 p-4 bg-[#18181b] text-white border-zinc-800">
                <div className="flex flex-col gap-3">
                  <div>
                    <h4 className="font-medium text-sm text-zinc-100">Research</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">Deep research on any topic</p>
                  </div>
                  <Separator className="bg-zinc-800/80" />
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-blue-400">Extended access for subscribers</p>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      In-depth reports with more sources, charts, and advanced reasoning
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">Upgrade to get access</p>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs font-medium rounded-full mt-1">
                    Upgrade to Pro
                  </Button>
                </div>
              </HoverCardContent>
            </HoverCard>
          </div>

          {/* Right Side: Tools & Send */}
          <div className="flex items-center gap-2">
            <button 
              type="button" 
              className="p-2 text-muted-foreground/70 hover:text-foreground hover:bg-muted/50 rounded-full transition-all"
              title="Focus"
            >
              <Globe size={18} strokeWidth={1.8} />
            </button>
            
            <button 
              type="button" 
              className="p-2 text-muted-foreground/70 hover:text-foreground hover:bg-muted/50 rounded-full transition-all"
              title="Attach"
            >
              <Paperclip size={18} strokeWidth={1.8} />
            </button>

            <button
              type="submit"
              disabled={!query.trim() || isLoading}
              className={cn(
                "p-2 ml-1 rounded-full transition-all duration-200 flex items-center justify-center",
                query.trim() && !isLoading 
                  ? "opacity-100 hover:scale-105" 
                  : "opacity-40"
              )}
              style={query.trim() && !isLoading ? {
                backgroundColor: 'var(--super-color, #10b981)', // Fallback to emerald if var missing
                color: 'white'
              } : {
                backgroundColor: 'var(--muted)',
                color: 'hsl(var(--muted-foreground))'
              }}
            >
              <ArrowRight size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border/50 rounded-xl shadow-lg overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              className="w-full text-left px-4 py-3 hover:bg-muted/50 flex items-center gap-3 transition-colors group"
              onClick={() => {
                setQuery(suggestion);
                onSearch(suggestion, mode);
                setShowSuggestions(false);
              }}
            >
              <Search size={16} className="text-muted-foreground group-hover:text-primary transition-colors mt-0.5" />
              <span className="text-sm text-foreground/90">{suggestion}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
