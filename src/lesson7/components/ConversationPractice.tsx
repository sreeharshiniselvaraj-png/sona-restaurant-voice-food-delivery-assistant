import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';

export interface ConversationMessage {
  id: string;
  role: 'customer' | 'assistant' | 'system_tool';
  text: string;
  timestamp: string;
  toolName?: string;
}

interface ConversationPracticeProps {
  messages: ConversationMessage[];
  onSendMessage: (message: string) => Promise<void>;
  busy: boolean;
}

const SAMPLE_PROMPTS = [
  '2 Masala Dosa, 1 Vada, and 2 Filter Coffee',
  'Deliver to Mylapore 600004 — check slots',
  'Calculate my order total',
  'Yes, I approve — place the order',
];

export function ConversationPractice({
  messages,
  onSendMessage,
  busy,
}: ConversationPracticeProps) {
  const [draft, setDraft] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || busy) {
      return;
    }
    setDraft('');
    await onSendMessage(trimmed);
  }

  return (
    <section
      aria-labelledby="conversation-practice-heading"
      className="rounded-xl border border-stone-200 bg-white overflow-hidden"
    >
      <div className="flex flex-col gap-1 border-b border-stone-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="conversation-practice-heading"
            className="font-display text-lg font-semibold text-stone-900"
          >
            Conversation Practice
          </h2>
          <p className="text-xs text-stone-600">
            Simulated customer turn parser · Delegates real backend tool calls in local simulation mode
          </p>
        </div>
        <span className="text-xs font-medium text-amber-800 whitespace-nowrap shrink-0">
          Simulated dialogue · No live voice API
        </span>
      </div>

      <div className="max-h-72 overflow-y-auto space-y-3 px-5 py-4 bg-stone-50/60">
        {messages.map((msg) => {
          if (msg.role === 'system_tool') {
            return (
              <div
                key={msg.id}
                className="flex items-start justify-between gap-3 border-y border-stone-200/80 py-2 text-xs text-stone-600"
              >
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-emerald-900">
                    {msg.toolName ?? 'backend_tool'}
                  </span>
                  <span className="mx-1.5 text-stone-400">·</span>
                  <span>{msg.text}</span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-stone-400 shrink-0">
                  {msg.timestamp}
                </span>
              </div>
            );
          }

          const isCustomer = msg.role === 'customer';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
            >
              <div className="mb-1 flex items-center gap-1.5 text-[11px] text-stone-500">
                <span className="font-medium">
                  {isCustomer ? 'Customer' : 'Sona Assistant (Simulated)'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{msg.timestamp}</span>
              </div>
              <div
                className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  isCustomer
                    ? 'bg-emerald-900 text-white'
                    : 'border border-stone-200 bg-white text-stone-800'
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-stone-200 px-5 py-3.5 space-y-3 bg-white">
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={busy}
              onClick={() => onSendMessage(prompt)}
              className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <label htmlFor="lesson7-utterance-input" className="sr-only">
            Practice customer message
          </label>
          <input
            id="lesson7-utterance-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={busy}
            placeholder='Try: "2 Idli and 1 Filter Coffee, deliver to Adyar 600020"'
            className="min-h-[42px] flex-1 rounded-lg border border-stone-300 bg-white px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
          />
          <button
            type="submit"
            disabled={busy || !draft.trim()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Send
          </button>
        </form>
      </div>
    </section>
  );
}
