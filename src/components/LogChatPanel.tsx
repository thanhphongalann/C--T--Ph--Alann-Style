import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import type { LogEntry } from '@shared/types';

interface LogChatPanelProps {
  logs: LogEntry[];
  onSendChat: (text: string) => void;
}

export const LogChatPanel: React.FC<LogChatPanelProps> = ({
  logs,
  onSendChat,
}) => {
  const [filter, setFilter] = useState<'all' | 'chat'>('all');
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  const visibleLogs =
    filter === 'chat' ? logs.filter((l) => l.kind === 'chat') : logs;

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [visibleLogs.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendChat(text.trim());
    setText('');
  };

  return (
    <div className="logchat-panel">
      <div className="logchat-filter-row">
        <button
          type="button"
          className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Tất cả ({logs.length})
        </button>
        <button
          type="button"
          className={`filter-pill ${filter === 'chat' ? 'active' : ''}`}
          onClick={() => setFilter('chat')}
        >
          Chỉ Chat
        </button>
      </div>

      <div ref={listRef} className="logchat-list">
        {visibleLogs.length === 0 ? (
          <p className="muted-empty">Chưa có tin nhắn nào.</p>
        ) : (
          visibleLogs.map((entry) => (
            <div key={entry.id} className={`log-item kind-${entry.kind}`}>
              {entry.kind === 'chat' ? (
                <>
                  <strong style={{ color: entry.playerColor }}>
                    {entry.playerName}:{' '}
                  </strong>
                  <span>{entry.text}</span>
                </>
              ) : (
                <span>{entry.text}</span>
              )}
            </div>
          ))
        )}
      </div>

      <form className="logchat-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nhắn tin trong phòng..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={180}
        />
        <button type="submit" aria-label="Gửi tin nhắn">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};
