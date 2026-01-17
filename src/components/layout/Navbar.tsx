import React from 'react';
import { Globe, Image as ImageIcon, Link as LinkIcon, Share2, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface NavbarProps {
  activeTab: 'answer' | 'links' | 'images';
  onTabChange: (tab: 'answer' | 'links' | 'images') => void;
  onNewThread?: () => void;
  showTabs?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur-sm border-b border-border/40">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Tabs - Centered/Left aligned */}
        <div className="flex items-center gap-4 sm:gap-6 flex-1">
          {[
            { id: 'answer', label: 'Answer', icon: Globe },
            { id: 'links', label: 'Links', icon: LinkIcon },
            { id: 'images', label: 'Images', icon: ImageIcon },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as any)}
              className={cn(
                "relative flex items-center gap-2 py-4 text-sm font-medium transition-colors",
                activeTab === tab.id 
                  ? "text-foreground" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="navbar-indicator"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground rounded-full"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Right Actions - Icons only for mobile optimization */}
        <div className="flex items-center gap-1 text-muted-foreground">
           <button className="p-2 hover:text-foreground hover:bg-muted/50 rounded-full transition-colors">
             <MoreHorizontal size={18} />
           </button>
           <button className="p-2 hover:text-foreground hover:bg-muted/50 rounded-full transition-colors">
             <Share2 size={18} />
           </button>
        </div>
      </div>
    </header>
  );
};
