import { useState, useEffect, useCallback } from 'react';
import { blink } from '@/lib/blink';
import { useBlinkAuth } from '@blinkdotnew/react';

export interface Thread {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  thread_id: string;
  role: 'user' | 'assistant';
  content: string;
  parts?: any[];
  created_at: string;
}

export function useThreads() {
  const { user } = useBlinkAuth();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchThreads = useCallback(async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const data = await blink.db.table<Thread>('threads').list({
        where: { userId: user.id },
        orderBy: { updatedAt: 'desc' },
        limit: 20
      });
      setThreads(data);
    } catch (error) {
      console.error('Failed to fetch threads:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const createThread = async (title: string) => {
    if (!user) return null;
    
    const newThread = {
      userId: user.id,
      title: title || 'New Chat',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const created = await blink.db.table<Thread>('threads').create(newThread);
    setThreads(prev => [created, ...prev]);
    return created;
  };

  const deleteThread = async (threadId: string) => {
    if (!user) return;
    
    try {
      // Delete messages first
      await blink.db.table('messages').deleteMany({
        where: { threadId }
      });
      
      // Delete thread
      await blink.db.table('threads').delete(threadId);
      
      setThreads(prev => prev.filter(t => t.id !== threadId));
    } catch (error) {
      console.error('Failed to delete thread:', error);
    }
  };

  const saveMessage = async (threadId: string, message: any) => {
    if (!user) {
      console.error('saveMessage: No user found');
      return;
    }
    
    // Generate ID if missing
    const messageId = message.id || `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    
    console.log('saveMessage called:', { threadId, messageId, role: message.role });
    
    try {
      // Ensure we capture tool invocations as parts if parts are missing
      let parts = message.parts || [];
      
      if (parts.length === 0 && message.toolInvocations && message.toolInvocations.length > 0) {
        parts = message.toolInvocations.map((ti: any) => ({
          type: 'tool-invocation',
          ...ti
        }));
      }

      // Ensure content is not null (DB might require text)
      const content = message.content || "";

      let partsStr = "[]";
      try {
        partsStr = JSON.stringify(parts);
      } catch (e) {
        console.error("Failed to stringify parts", e);
      }

      const msgData = {
        id: messageId,
        threadId: threadId,
        userId: user.id,
        role: message.role,
        content: content,
        parts: partsStr,
        createdAt: new Date().toISOString()
      };

      // Check if message exists first to avoid upsert issues
      const existing = await blink.db.table('messages').get(messageId);
      
      if (existing) {
        await blink.db.table('messages').update(messageId, msgData);
        console.log('Message updated:', messageId);
      } else {
        await blink.db.table('messages').create(msgData);
        console.log('Message created:', messageId);
      }
      
      // Update thread timestamp
      await blink.db.table('threads').update(threadId, {
        updatedAt: new Date().toISOString()
      });
      
      // Update local thread list order
      setThreads(prev => {
        const newThreads = [...prev];
        const idx = newThreads.findIndex(t => t.id === threadId);
        if (idx !== -1) {
          const t = newThreads[idx];
          newThreads.splice(idx, 1);
          newThreads.unshift({ ...t, updatedAt: new Date().toISOString() });
        }
        return newThreads;
      });
    } catch (error) {
      console.error('Failed to save message:', error);
    }
  };
  
  const getThreadMessages = async (threadId: string) => {
    try {
      const msgs = await blink.db.table<Message>('messages').list({
        where: { threadId },
        orderBy: { createdAt: 'asc' }
      });
      
      return msgs.map(m => {
        let parsedParts = undefined;
        try {
          parsedParts = m.parts ? JSON.parse(m.parts as any) : undefined;
        } catch (e) {
          console.warn(`Failed to parse parts for message ${m.id}`, e);
        }
        
        return {
          ...m,
          parts: parsedParts
        };
      });
    } catch (error) {
      console.error('getThreadMessages failed:', error);
      return [];
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  return {
    threads,
    isLoading,
    fetchThreads,
    createThread,
    deleteThread,
    saveMessage,
    getThreadMessages
  };
}
