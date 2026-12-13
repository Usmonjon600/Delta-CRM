import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  time: string;
  isMine: boolean;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'Azizbek Karimov',
    role: 'ADMIN',
    text: 'Bugungi Buyuk Britaniya viza hujjatlarini soat 17:00 gacha tasdiqlashga tayyorlang.',
    time: '10:15',
    isMine: false,
  },
  {
    id: 'msg-2',
    sender: 'Nilufar Alimova',
    role: 'CASHIER',
    text: 'Dilshodbek Ergashev to‘lovi kassa orqali tasdiqlandi.',
    time: '11:40',
    isMine: false,
  },
];

export function OperatorMessagesTab({ operatorName }: { operatorName: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: operatorName,
        role: 'OPERATOR',
        text: draft.trim(),
        time: new Date().toLocaleTimeString('uz-UZ', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        isMine: true,
      },
    ]);
    setDraft('');
  };

  return (
    <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex items-center gap-2.5 border-b border-slate-100 px-6 py-4">
        <MessageSquare className="h-5 w-5 text-emerald-600" />
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Xabarlar / Aloqa markazi
          </h2>
          <p className="text-xs text-slate-500">
            Admin va kassa bo‘limi bilan tezkor ichki xabar almashish
          </p>
        </div>
      </div>

      <div className="max-h-96 space-y-3 overflow-y-auto bg-slate-50/50 p-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.isMine ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-md rounded-2xl px-4 py-3 text-sm ${
                msg.isMine
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-800'
              }`}
            >
              {!msg.isMine && (
                <p className="mb-1 text-[11px] font-bold text-emerald-700">
                  {msg.sender} · {msg.role}
                </p>
              )}
              <p className="text-xs leading-relaxed">{msg.text}</p>
              <p
                className={`mt-1 text-right text-[10px] ${
                  msg.isMine ? 'text-emerald-100' : 'text-slate-400'
                }`}
              >
                {msg.time}
              </p>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-slate-100 bg-white p-4"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Xabar yozing..."
          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
        />
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
        >
          <Send className="h-3.5 w-3.5" />
          Yuborish
        </button>
      </form>
    </div>
  );
}
