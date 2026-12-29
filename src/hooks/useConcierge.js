import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FALLBACK_UNAVAILABLE_TEXT,
  buildLocalCatalogueComparisonMessage,
  sendConciergeMessage,
} from '../services/conciergeApi.js';

const MAX_CLIENT_CHARS = 700;
const MAX_SENT_HISTORY = 8;

/**
 * Session-scoped React memory conversation manager for KORA Concierge.
 * Preserves history while minimized, prevents duplicate inflight submits,
 * supports Escape/Abort cancellation + retries, and stores nothing on disk.
 */
export function useConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasEverOpened, setHasEverOpened] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [lastSubmittedText, setLastSubmittedText] = useState('');
  const [announcement, setAnnouncement] = useState('');

  const abortRef = useRef(null);
  const inFlightRef = useRef(false);
  const messagesRef = useRef([]);

  const updateMessages = useCallback((updater) => {
    setMessages((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      messagesRef.current = next;
      return next;
    });
  }, []);

  const openChat = useCallback(() => {
    setIsOpen(true);
    setHasEverOpened(true);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) setHasEverOpened(true);
      return next;
    });
  }, []);

  const cancelPending = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    inFlightRef.current = false;
    setIsLoading(false);
  }, []);

  const clearConversation = useCallback(() => {
    cancelPending();
    updateMessages([]);
    setErrorState(null);
    setLastSubmittedText('');
    setAnnouncement('Conversation cleared.');
  }, [cancelPending, updateMessages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const submitMessage = useCallback(async (rawText, { skipUserAppend = false } = {}) => {
    const trimmed = typeof rawText === 'string' ? rawText.trim() : '';
    if (!trimmed) {
      setErrorState({
        kind: 'validation',
        text: 'Please enter a message before sending.',
        canRetry: false,
      });
      return false;
    }

    if (trimmed.length > MAX_CLIENT_CHARS) {
      setErrorState({
        kind: 'validation',
        text: `Please keep messages within ${MAX_CLIENT_CHARS} characters.`,
        canRetry: false,
      });
      return false;
    }

    if (inFlightRef.current) {
      return false;
    }

    inFlightRef.current = true;
    setErrorState(null);
    setLastSubmittedText(trimmed);
    setIsLoading(true);

    const currentMessages = messagesRef.current;
    const historySource = skipUserAppend ? currentMessages.slice(0, -1) : currentMessages;
    const historySnapshot = historySource
      .filter((item) => !item.isLocalFallback)
      .slice(-MAX_SENT_HISTORY)
      .map((item) => ({
        role: item.role,
        content: item.content,
        ...(Array.isArray(item.residenceIds) && item.residenceIds.length > 0
          ? { residenceIds: item.residenceIds }
          : {}),
      }));

    if (!skipUserAppend) {
      updateMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'user',
          content: trimmed,
        },
      ]);
    }

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await sendConciergeMessage({
        message: trimmed,
        history: historySnapshot,
        signal: controller.signal,
      });

      const assistantMsg = {
        id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: result.reply,
        residenceIds: result.residenceIds,
        actions: result.actions,
      };

      updateMessages((prev) => [...prev, assistantMsg]);
      setAnnouncement(result.reply);
      return true;
    } catch (err) {
      if (err?.isAborted) {
        return false;
      }
      if (err?.isValidation) {
        setErrorState({
          kind: 'validation',
          text: err.message,
          canRetry: false,
        });
        return false;
      }
      setErrorState({
        kind: 'unavailable',
        text: FALLBACK_UNAVAILABLE_TEXT,
        canRetry: true,
      });
      setAnnouncement(FALLBACK_UNAVAILABLE_TEXT);
      return false;
    } finally {
      abortRef.current = null;
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }, [updateMessages]);

  const retryLastMessage = useCallback(() => {
    if (!lastSubmittedText || inFlightRef.current) return;
    void submitMessage(lastSubmittedText, { skipUserAppend: true });
  }, [lastSubmittedText, submitMessage]);

  const showOfflineComparison = useCallback(() => {
    setErrorState(null);
    const localMsg = buildLocalCatalogueComparisonMessage();
    updateMessages((prev) => [...prev, localMsg]);
    setAnnouncement(localMsg.content);
  }, [updateMessages]);

  return {
    isOpen,
    hasEverOpened,
    messages,
    isLoading,
    errorState,
    announcement,
    openChat,
    closeChat,
    toggleChat,
    submitMessage,
    cancelPending,
    retryLastMessage,
    clearConversation,
    showOfflineComparison,
  };
}
