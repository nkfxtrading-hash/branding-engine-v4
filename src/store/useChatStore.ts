import { create } from 'zustand';
import { supabase } from '../services/supabase';

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  timestamp: string;
  components?: { name: string; content: string }[];
}

interface ChatState {
  messages: ChatMessage[];
  isInitialized: boolean;
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => Promise<void>;
  initRealtime: () => void;
  cleanup: () => void;
}

// Keep channel ref outside store so it can be unsubscribed
let _channel: ReturnType<typeof supabase.channel> | null = null;

export const useChatStore = create<ChatState>()((set, get) => ({
  messages: [],
  isInitialized: false,

  addMessage: async (msg) => {
    // Optimistic UI update
    const optimisticMsg: ChatMessage = {
      ...msg,
      id: 'optimistic_' + Date.now(),
      timestamp: new Date().toISOString()
    };

    set(state => ({ messages: [...state.messages, optimisticMsg] }));

    // Send to Supabase
    await supabase.from('chat_messages').insert({
      channelId: msg.channelId,
      senderId: msg.senderId,
      senderName: msg.senderName,
      senderAvatar: msg.senderAvatar,
      text: msg.text,
      components: msg.components
    });
  },

  initRealtime: async () => {
    if (get().isInitialized) return;
    set({ isInitialized: true });

    // Initial fetch
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .order('timestamp', { ascending: true });

    if (data && !error) {
      set({ messages: data as ChatMessage[] });
    }

    // Subscribe to new messages — store channel ref for cleanup
    _channel = supabase.channel('public:chat_messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          set((state) => {
            const filtered = state.messages.filter(
              m => !(m.id.startsWith('optimistic_') && m.text === newMsg.text && m.senderId === newMsg.senderId)
            );
            if (filtered.some(m => m.id === newMsg.id)) return state;
            return { messages: [...filtered, newMsg] };
          });
        }
      )
      .subscribe();
  },

  // Call this when the Messenger component unmounts or user logs out
  cleanup: () => {
    if (_channel) {
      supabase.removeChannel(_channel);
      _channel = null;
    }
    set({ isInitialized: false, messages: [] });
  },
}));
