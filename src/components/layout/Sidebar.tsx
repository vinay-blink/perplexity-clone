import React, { useState } from 'react';
import { 
  Plus, 
  Library, 
  Compass, 
  LayoutGrid, 
  PieChart, 
  MoreHorizontal, 
  Bell, 
  User, 
  ArrowUpCircle, 
  Download,
  LogOut,
  LogIn
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { blink } from '@/lib/blink';
import { LibraryPopout } from './LibraryPopout';
import { Thread } from '@/hooks/useThreads';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SidebarProps {
  onNewThread: () => void;
  onSelectThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  onSignOut: () => void;
  onSignIn: () => void;
  isAuthenticated: boolean;
  className?: string;
  threads: Thread[];
}

export const Sidebar: React.FC<SidebarProps> = ({ onNewThread, onSelectThread, onDeleteThread, onSignOut, onSignIn, isAuthenticated, className, threads }) => {
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { icon: Library, label: 'Library', href: '#' },
    { icon: Compass, label: 'Discover', href: '#' },
    { icon: LayoutGrid, label: 'Spaces', href: '#' },
    { icon: PieChart, label: 'Finance', href: '#' },
  ];

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 bottom-0 w-[72px] bg-background border-r border-border/40 flex flex-col items-center py-4 z-50 hidden lg:flex",
        className
      )}
      onMouseLeave={() => {
        if (!isMenuOpen) setIsLibraryOpen(false);
      }}
    >
      <LibraryPopout 
        isVisible={isLibraryOpen}
        threads={threads}
        isLoading={false} // Loading handled by parent or SWR usually, simplified here
        onSelectThread={(id) => {
          setIsLibraryOpen(false);
          onSelectThread(id);
        }}
        onDeleteThread={onDeleteThread}
        onMenuOpenChange={setIsMenuOpen}
      />

      {/* Logo */}
      <div 
        className="mb-6 w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity border border-border/50 shadow-sm" 
        onClick={() => window.location.href = '/'}
      >
        <svg width="20" height="20" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
          <path fillRule="evenodd" clipRule="evenodd" d="M101.008 42L190.99 124.905V124.886V42.1913H208.506V125.276L298.891 42V136.524H336V272.866H299.005V357.035L208.506 277.525V357.948H190.99V278.836L101.11 358V272.866H64V136.524H101.008V42ZM177.785 153.826H81.5159V255.564H101.088V223.472L177.785 153.826ZM118.625 231.149V319.392L190.99 255.655V165.421L118.625 231.149ZM209.01 254.812V165.336L281.396 231.068V272.866H281.489V318.491L209.01 254.812ZM299.005 255.564H318.484V153.826H222.932L299.005 222.751V255.564ZM281.375 136.524V81.7983L221.977 136.524H281.375ZM177.921 136.524H118.524V81.7983L177.921 136.524Z" fill="currentColor"/>
        </svg>
      </div>

      {/* New Thread Button */}
      <button 
        onClick={onNewThread}
        className="w-10 h-10 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-primary mb-6 transition-colors border border-border/50 shadow-sm"
        title="New Thread"
      >
        <Plus size={20} strokeWidth={2.5} />
      </button>

      {/* Navigation Items */}
      <nav className="flex flex-col items-center gap-6 w-full">
        {navItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors group relative"
            onClick={(e) => {
              if (item.label === 'Library') {
                e.preventDefault();
                setIsLibraryOpen(!isLibraryOpen);
              }
            }}
          >
            <item.icon size={24} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </a>
        ))}
        
        <button className="flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors group mt-2">
          <MoreHorizontal size={24} strokeWidth={1.5} />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>

      <div className="flex-1" />

      {/* Bottom Actions */}
      <div className="flex flex-col items-center gap-6 mb-2">
        <button className="text-muted-foreground hover:text-primary transition-colors">
          <Bell size={24} strokeWidth={1.5} />
        </button>

        {isAuthenticated ? (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground cursor-pointer hover:bg-muted-foreground/10 transition-colors border border-transparent hover:border-border overflow-hidden">
                {/* Simplified avatar placeholder */}
                <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <User size={16} />
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="right" className="w-56 ml-2">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>Profile</DropdownMenuItem>
              <DropdownMenuItem disabled>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => onSignOut()} 
                className="gap-2 text-destructive focus:text-destructive focus:bg-muted cursor-pointer"
              >
                <LogOut size={14} />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <button 
            onClick={onSignIn}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground cursor-pointer hover:bg-muted-foreground/10 transition-colors border border-transparent hover:border-border overflow-hidden group"
            title="Sign In"
          >
             <LogIn size={16} className="group-hover:text-primary transition-colors" />
          </button>
        )}

        <div className="h-px w-8 bg-border/50" />

        <button className="flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors group">
           <div className="w-8 h-8 rounded-full bg-muted/30 flex items-center justify-center border border-border/30 group-hover:border-primary/20">
             <ArrowUpCircle size={18} strokeWidth={1.5} />
           </div>
           <span className="text-[10px] font-medium">Upgrade</span>
        </button>

        <button className="flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors group">
           <Download size={20} strokeWidth={1.5} />
           <span className="text-[10px] font-medium">Install</span>
        </button>
      </div>
    </aside>
  );
};