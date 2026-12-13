import { useEffect, useRef, useState } from 'react';
import { Check, MessageSquare, Pencil, Send, Trash2, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { AuthUser } from '../services/authService';
import {
  appendMessage,
  deleteMessage,
  getMessages,
  MESSAGES_STORAGE_KEY,
  MESSAGES_SYNC_EVENT,
  updateMessage,
  type ChatMessage,
} from '../services/messagesService';

interface MessagesCenterProps {
  currentUser: AuthUser;
}

export function MessagesCenter({ currentUser }: MessagesCenterProps) {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>(getMessages);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncMessages = () => {
      setMessages(getMessages());
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === MESSAGES_STORAGE_KEY || e.key === null) {
        syncMessages();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(MESSAGES_SYNC_EVENT, syncMessages);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(MESSAGES_SYNC_EVENT, syncMessages);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const next = appendMessage(currentUser, draft);
    setMessages(next);
    setDraft('');
  };

  const handleStartEdit = (msg: ChatMessage) => {
    setEditingId(msg.id);
    setEditingText(msg.text);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const handleSaveEdit = (messageId: string) => {
    if (!editingText.trim()) return;
    const next = updateMessage(messageId, currentUser.id, editingText);
    setMessages(next);
    setEditingId(null);
    setEditingText('');
  };

  const handleDelete = (messageId: string) => {
    const next = deleteMessage(messageId, currentUser);
    setMessages(next);
    if (editingId === messageId) {
      handleCancelEdit();
    }
  };

  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {t.messages.heading}
            </h2>
            <p className="text-xs text-slate-500">{t.messages.description}</p>
          </div>
        </div>

        <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70 sm:inline-flex">
          {currentUser.fullName} · {currentUser.role}
        </span>
      </div>

      <div className="h-[440px] space-y-3 overflow-y-auto bg-slate-50/50 p-6">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs font-medium text-slate-400">
            Hozircha xabarlar yo‘q
          </div>
        ) : (
          messages.map((msg) => {
            const isOwnMessage = msg.senderId === currentUser.id;
            const canEdit = isOwnMessage;
            const canDelete = isOwnMessage || currentUser.role === 'ADMIN';
            const isEditing = editingId === msg.id;

            const actionButtons =
              (canEdit || canDelete) && !isEditing ? (
                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleStartEdit(msg)}
                      title="Tahrirlash"
                      aria-label="Xabarni tahrirlash"
                      className="cursor-pointer rounded-lg border border-emerald-200 bg-white p-1.5 text-emerald-600 shadow-2xs transition-colors hover:bg-emerald-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(msg.id)}
                      title="O‘chirish"
                      aria-label="Xabarni o‘chirish"
                      className="cursor-pointer rounded-lg border border-rose-200 bg-white p-1.5 text-rose-500 shadow-2xs transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ) : null;

            return (
              <div
                key={msg.id}
                className={`group flex items-center gap-2 ${
                  isOwnMessage ? 'justify-end' : 'justify-start'
                }`}
              >
                {isOwnMessage && actionButtons}

                <div
                  className={`max-w-lg rounded-2xl px-4 py-3 shadow-2xs ${
                    isOwnMessage
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <p
                    className={`mb-1 text-[11px] font-bold ${
                      isOwnMessage ? 'text-emerald-100' : 'text-emerald-700'
                    }`}
                  >
                    {msg.senderName} · {msg.senderRole}
                  </p>

                  {isEditing ? (
                    <div className="mt-1.5 space-y-2">
                      <input
                        type="text"
                        autoFocus
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveEdit(msg.id);
                          } else if (e.key === 'Escape') {
                            e.preventDefault();
                            handleCancelEdit();
                          }
                        }}
                        className="w-full min-w-[220px] rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-emerald-200"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-700/70 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                        >
                          <X className="h-3 w-3" />
                          Bekor
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(msg.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50"
                        >
                          <Check className="h-3 w-3" />
                          Saqlash
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs leading-relaxed">{msg.text}</p>
                      <p
                        className={`mt-1.5 text-right text-[10px] ${
                          isOwnMessage ? 'text-emerald-100' : 'text-slate-400'
                        }`}
                      >
                        {msg.edited && (
                          <span className="mr-1.5 italic opacity-90">
                            (tahrirlangan)
                          </span>
                        )}
                        {msg.time}
                      </p>
                    </>
                  )}
                </div>

                {!isOwnMessage && actionButtons}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2.5 border-t border-slate-100 bg-white p-4"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.messages.placeholder}
          className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
        />
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
        >
          <Send className="h-3.5 w-3.5" />
          {t.messages.sendBtn}
        </button>
      </form>
    </div>
  );
}
