import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../stores/AppContext';
import { sendMessage } from '../../services/api';
import { Message } from '../../types';
import './ChatPanel.css';

export function ChatPanel() {
  const { state, dispatch } = useApp();
  const [input, setInput] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chat.messages, streamingContent]);

  const handleSend = async () => {
    if (!input.trim() || state.chat.isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    dispatch({ type: 'ADD_MESSAGE', message: userMessage });
    setInput('');
    dispatch({ type: 'SET_LOADING', isLoading: true });
    setStreamingContent('');

    try {
      const messagesToSend = [...state.chat.messages, userMessage];
      let fullResponse = '';

      await sendMessage(messagesToSend, (chunk) => {
        fullResponse += chunk;
        setStreamingContent(fullResponse);
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fullResponse,
        timestamp: Date.now(),
      };

      dispatch({ type: 'ADD_MESSAGE', message: assistantMessage });
    } catch (err) {
      console.error('发送失败:', err);
    } finally {
      dispatch({ type: 'SET_LOADING', isLoading: false });
      setStreamingContent('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="claudio-avatar">C</div>
        <div className="claudio-info">
          <span className="claudio-name">Claudio</span>
          <span className="claudio-status">AI 主播</span>
        </div>
      </div>

      <div className="chat-messages">
        {state.chat.messages.map((msg) => (
          <div key={msg.id} className={`message ${msg.role}`}>
            {msg.role === 'assistant' && <div className="msg-avatar">C</div>}
            <div className="msg-content">{msg.content}</div>
          </div>
        ))}

        {streamingContent && (
          <div className="message assistant">
            <div className="msg-avatar">C</div>
            <div className="msg-content">{streamingContent}</div>
          </div>
        )}

        {state.chat.isLoading && !streamingContent && (
          <div className="message assistant">
            <div className="msg-avatar">C</div>
            <div className="msg-content typing">思考中...</div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="和 Claudio 聊聊..."
          rows={1}
        />
        <button onClick={handleSend} disabled={state.chat.isLoading || !input.trim()}>
          发送
        </button>
      </div>
    </div>
  );
}