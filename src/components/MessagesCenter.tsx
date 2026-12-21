import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ClipboardCheck,
  Copy,
  ImagePlus,
  MessageSquare,
  Pencil,
  Send,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { AuthUser } from '../services/authService';
import {
  appendMessage,
  getMessages,
  MESSAGES_STORAGE_KEY,
  MESSAGES_SYNC_EVENT,
  updateMessage,
  type ChatMessage,
} from '../services/messagesService';
import {
  getTasks,
  TASKS_STORAGE_KEY,
  TASKS_SYNC_EVENT,
  type TaskDirective,
} from '../services/tasksService';
import { TasksControlTab } from './TasksControlTab';

interface MessagesCenterProps {
  currentUser: AuthUser;
}

function readImageAsDataUrl(file: File, onReady: (dataUrl: string) => void): void {
  const reader = new FileReader();
  reader.onload = () => {
    const raw = reader.result;
    if (typeof raw !== 'string') return;
    const img = new Image();
    img.onload = () => {
      const maxDim = 1024;
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h || (w <= maxDim && h <= maxDim)) {
        onReady(raw);
        return;
      }
      const scale = Math.min(maxDim / w, maxDim / h);
      const targetW = Math.max(1, Math.round(w * scale));
      const targetH = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onReady(raw);
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      onReady(canvas.toDataURL(mime, 0.88));
    };
    img.onerror = () => onReady(raw);
    img.src = raw;
  };
  reader.readAsDataURL(file);
}

async function copyImageToClipboard(dataUrl: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
      return false;
    }
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = dataUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

export function MessagesCenter({ currentUser }: MessagesCenterProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(getMessages);
  const [tasks, setTasks] = useState<TaskDirective[]>(getTasks);
  const [draft, setDraft] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyToast, setCopyToast] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncMessages = () => {
      setMessages(getMessages());
    };

    const syncTasks = () => {
      setTasks(getTasks());
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === MESSAGES_STORAGE_KEY || e.key === null) {
        syncMessages();
      }
      if (e.key === TASKS_STORAGE_KEY || e.key === null) {
        syncTasks();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(MESSAGES_SYNC_EVENT, syncMessages);
    window.addEventListener(TASKS_SYNC_EVENT, syncTasks);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(MESSAGES_SYNC_EVENT, syncMessages);
      window.removeEventListener(TASKS_SYNC_EVENT, syncTasks);
    };
  }, []);

  const activeTasksCount =
    currentUser.role === 'ADMIN'
      ? tasks.filter((t) => t.status === 'PENDING' || t.status === 'SUBMITTED')
          .length
      : tasks.filter(
          (t) =>
            (t.assignedToUserId === currentUser.id ||
              (currentUser.code && t.assignedToCode === currentUser.code)) &&
            (t.status === 'PENDING' || t.status === 'REJECTED')
        ).length;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxImage(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  useEffect(() => {
    if (!copyToast) return;
    const timer = window.setTimeout(() => {
      setCopyToast(false);
      setCopiedId(null);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [copyToast]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() && !pendingImage) return;
    const next = appendMessage(
      currentUser,
      draft,
      pendingImage ? { imageUrl: pendingImage } : undefined
    );
    setMessages(next);
    setDraft('');
    setPendingImage(null);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      readImageAsDataUrl(file, setPendingImage);
    }
    e.target.value = '';
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          readImageAsDataUrl(file, setPendingImage);
        }
        return;
      }
    }
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    let copied = false;
    if (msg.imageUrl) {
      copied = await copyImageToClipboard(msg.imageUrl);
    }
    if (!copied && msg.text) {
      try {
        await navigator.clipboard.writeText(msg.text);
        copied = true;
      } catch {
        copied = false;
      }
    } else if (!copied && msg.imageUrl) {
      try {
        await navigator.clipboard.writeText(msg.imageUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedId(msg.id);
      setCopyToast(true);
    }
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

  return (
    <div
      onPaste={handlePaste}
      className={`relative mx-auto overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition-all ${
        activeTab === 'tasks' ? 'max-w-6xl' : 'max-w-4xl'
      }`}
    >
      {copyToast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 shadow-lg"
        >
          <Check className="h-4 w-4 text-emerald-600" />
          <span>Nusxalandi</span>
        </div>
      )}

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

      {/* Main Tabs: JAMOA CHATI & VAZIFALAR & NAZORAT */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/70 px-6 pt-2">
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-wide uppercase transition-colors ${
            activeTab === 'chat'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>JAMOA CHATI</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-wide uppercase transition-colors ${
            activeTab === 'tasks'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          <span>VAZIFALAR &amp; NAZORAT</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
              activeTab === 'tasks'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-600 text-white'
            }`}
          >
            {activeTasksCount}
          </span>
        </button>
      </div>

      {activeTab === 'tasks' ? (
        <TasksControlTab currentUser={currentUser} tasks={tasks} />
      ) : (
        <>

      <div className="h-[440px] space-y-3 overflow-y-auto bg-slate-50/50 p-6">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs font-medium text-slate-400">
            Hozircha xabarlar yo‘q
          </div>
        ) : (
          messages.map((msg) => {
            const isOwnMessage = msg.senderId === currentUser.id;
            const canEdit = isOwnMessage && Boolean(msg.text);
            const isEditing = editingId === msg.id;
            const isCopied = copiedId === msg.id;

            const actionButtons = !isEditing ? (
              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <button
                  type="button"
                  onClick={() => void handleCopyMessage(msg)}
                  title="Nusxalash (Copy)"
                  aria-label="Nusxalash"
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 shadow-2xs transition-colors hover:bg-slate-50 hover:text-emerald-600"
                >
                  {isCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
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
                      {msg.imageUrl && (
                        <img
                          src={msg.imageUrl}
                          alt="Biriktirilgan rasm"
                          onClick={() => setLightboxImage(msg.imageUrl!)}
                          className="mb-2 max-h-64 max-w-xs cursor-zoom-in rounded-xl object-cover ring-1 ring-black/10 transition-opacity hover:opacity-95"
                        />
                      )}
                      {msg.text && (
                        <p className="select-text text-xs leading-relaxed">
                          {msg.text}
                        </p>
                      )}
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

      {/* Pending Image Preview */}
      {pendingImage && (
        <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50/80 px-4 py-2.5">
          <div className="relative">
            <img
              src={pendingImage}
              alt="Preview"
              className="h-16 w-16 rounded-xl object-cover ring-1 ring-emerald-300"
            />
            <button
              type="button"
              onClick={() => setPendingImage(null)}
              aria-label="Rasmni olib tashlash"
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-rose-600 text-white shadow-xs hover:bg-rose-700"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <p className="text-xs font-medium text-slate-600">
            Rasm biriktirildi — izoh yozib yoki to‘g‘ridan-to‘g‘ri yuboring
          </p>
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2.5 border-t border-slate-100 bg-white p-4"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelected}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Rasm biriktirish"
          aria-label="Rasm biriktirish"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
        >
          <ImagePlus className="h-4.5 w-4.5" />
        </button>

        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onPaste={handlePaste}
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
        </>
      )}

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Yopish"
            className="fixed top-4 right-4 cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Kattalashtirilgan rasm"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
