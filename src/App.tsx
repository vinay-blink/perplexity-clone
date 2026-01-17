import React, { useState } from 'react';
import { useBlinkAuth } from '@blinkdotnew/react';
import { blink } from '@/lib/blink';
import { Sidebar } from '@/components/layout/Sidebar';
import { ChatInterface } from '@/components/research/ChatInterface';
import { useThreads } from '@/hooks/useThreads';
import { LoadingIndicator } from '@/components/ui/loading-indicator';
import { Toaster, toast } from 'sonner';

function App() {
  const { isAuthenticated, isLoading: authLoading } = useBlinkAuth();
  const { createThread, deleteThread, saveMessage, getThreadMessages, threads } = useThreads();
  
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [initialMessages, setInitialMessages] = useState<any[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [pendingQuery, setPendingQuery] = useState<string | null>(null);
  const [pendingMode, setPendingMode] = useState<'search' | 'research'>('search');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  const handleSearchStart = async (query: string, mode: 'search' | 'research') => {
    if (!isAuthenticated) {
      blink.auth.login(window.location.href);
      return '';
    }
    
    try {
      const thread = await createThread(query);
      if (thread) {
        setPendingQuery(query);
        setPendingMode(mode);
        setCurrentThreadId(thread.id);
        return thread.id;
      }
    } catch (error) {
      console.error('Error creating thread:', error);
    }
    return '';
  };

  const handleNewThread = () => {
    setCurrentThreadId(null);
    setInitialMessages([]);
    setPendingQuery(null);
    setPendingMode('search');
  };

  const handleSelectThread = async (threadId: string) => {
    if (threadId === currentThreadId) return;
    
    setLoadingThread(true);
    try {
      const messages = await getThreadMessages(threadId);
      // Map DB message format to UI message format if needed
      // useThreads already parses parts
      setInitialMessages(messages);
      setCurrentThreadId(threadId);
    } catch (error) {
      console.error('Error loading thread:', error);
    } finally {
      setLoadingThread(false);
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    setIsLoading(true);
    setLoadingMessage('Deleting thread...');
    try {
      await deleteThread(threadId);
      toast.success('Thread deleted', { duration: 2000 });
      if (currentThreadId === threadId) {
        handleNewThread();
      }
    } catch (error) {
      console.error('Error deleting thread:', error);
      toast.error('Failed to delete thread', { duration: 2000 });
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    setLoadingMessage('Signing out...');
    try {
      await blink.auth.signOut();
      toast.success('Signed out successfully', { duration: 2000 });
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out', { duration: 2000 });
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleSignIn = () => {
    blink.auth.login(window.location.href);
  };

  if (authLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-xl" />
          <div className="h-4 w-32 bg-muted rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground selection:bg-primary/10 selection:text-primary">
      <Toaster position="top-center" />
      <LoadingIndicator isVisible={isLoading} message={loadingMessage} />
      
      <Sidebar 
        onNewThread={handleNewThread} 
        onSelectThread={handleSelectThread}
        onDeleteThread={handleDeleteThread}
        onSignOut={handleSignOut}
        onSignIn={handleSignIn}
        isAuthenticated={isAuthenticated}
        threads={threads}
      />
      
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[72px] transition-all duration-300">
        {loadingThread ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-pulse w-8 h-8 rounded-full bg-muted" />
          </div>
        ) : (
          <ChatInterface 
            key={currentThreadId || 'new'} // Force remount on thread change
            initialMessages={initialMessages}
            threadId={currentThreadId || undefined}
            onSearchStart={handleSearchStart}
            onMessageComplete={saveMessage}
            onUserMessage={saveMessage}
            pendingQuery={pendingQuery}
            onClearPendingQuery={() => setPendingQuery(null)}
            pendingMode={pendingMode}
          />
        )}
      </div>
    </div>
  );
}

export default App;