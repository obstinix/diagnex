import React, { useEffect, useRef, useState } from 'react';
import { IonIcon } from '@ionic/react';
import { chatbubbleEllipses, close, send } from 'ionicons/icons';
import { useHistory } from 'react-router';
import { reply, type Reply } from '../guide';
import { useSession } from '../session';
import { COUNTRIES } from '../store';

interface Message { id: number; sender: 'guide' | 'user'; text: string; reply?: Reply }
const HELLO: Message = { id: 0, sender: 'guide', text: 'Hi! 👋 I’m the Diagnex guide. I can show you around the app, or take your symptoms to the check. What would you like help with?' };
const QUICK_CHIPS = ['🔬 Analyze', '📊 My Results', '🏥 Find Hospital', '❓ Help'];

const ChatBot: React.FC = () => {
  const { profile, now, tell } = useSession(), history = useHistory(), country = COUNTRIES[profile.country]!;
  const [isOpen, setIsOpen] = useState(false), [unread, setUnread] = useState(true);
  const [messages, setMessages] = useState([HELLO]), [inputValue, setInputValue] = useState(''), [isTyping, setIsTyping] = useState(false);
  const button = useRef<HTMLButtonElement>(null), popup = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null), timer = useRef(0);

  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [isOpen, messages, isTyping]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const shut = (refocus = true) => { setIsOpen(false); if (refocus) button.current?.focus(); };
  useEffect(() => {
    if (!isOpen) return;
    input.current?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => { const t = e.target as Node; if (!popup.current?.contains(t) && !button.current?.contains(t)) setIsOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') shut(); };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [isOpen]);

  const add = (m: Omit<Message, 'id'>) => setMessages((all) => [...all, { ...m, id: (all.at(-1)?.id ?? 0) + 1 }].slice(-50));
  const handleSend = (text: string) => {
    if (!text.trim()) return;
    clearTimeout(timer.current); setInputValue(''); add({ sender: 'user', text });
    const r = reply(text, now.person), answer = () => { setIsTyping(false); add({ sender: 'guide', text: r.text, reply: r }); };
    if (r.kind === 'danger' || r.kind === 'crisis') return answer(); // a warning never waits for the typing dots
    setIsTyping(true); timer.current = window.setTimeout(answer, 450);
  };
  const follow = (r: Reply) => { if (r.answers) tell(r.answers); setIsOpen(false); history.push(r.go!.to); };

  return (
    <aside aria-label="Diagnex guide">
      <button type="button" ref={button} className={`chatbot-btn ${unread ? 'pulse' : ''}`} aria-label={isOpen ? 'Close the guide' : 'Open the guide'} aria-expanded={isOpen} onClick={() => { setUnread(false); setIsOpen(!isOpen); }}>
        <IonIcon icon={isOpen ? close : chatbubbleEllipses} aria-hidden="true" />{unread && <span className="chatbot-dot" />}
      </button>
      <div className={`chatbot-popup ${isOpen ? 'open' : ''}`} ref={popup} role="dialog" aria-label="Diagnex guide" inert={!isOpen}>
        <div className="chat-head"><div><h2>🏥 Diagnex Guide</h2><p>Helps you use the app. Not an AI, not a doctor.</p></div><button type="button" aria-label="Close" onClick={() => shut()}><IonIcon icon={close} aria-hidden="true" /></button></div>
        <div className="chat-list" ref={list} role="log" aria-label="Conversation" tabIndex={0}>
          {messages.map((m) => {
            const urgent = m.reply?.kind === 'danger' || m.reply?.kind === 'crisis';
            return (
              <div key={m.id} className={`bubble ${m.sender} ${urgent ? 'urgent' : ''}`} role={urgent ? 'alert' : undefined}>
                {urgent && <b>{m.reply!.kind === 'crisis' ? 'Please talk to someone now' : 'This may be an emergency'}</b>}{m.text}
                {m.reply?.kind === 'crisis' && country.crisis && <a href={`tel:${country.crisis.number.replace(/ /g, '')}`}>Call {country.crisis.name}, {country.crisis.number}</a>}
                {urgent && (country.emergency ? <a href={`tel:${country.emergency}`}>Call {country.emergency}</a> : <b>Call your local emergency number.</b>)}
                {m.reply?.go && <button type="button" onClick={() => follow(m.reply!)}>{m.reply.go.label}</button>}
              </div>
            );
          })}
          {isTyping && <div className="bubble guide" aria-hidden="true"><div className="chat-typing"><span /><span /><span /></div></div>}
        </div>
        <div className="chat-chips">{QUICK_CHIPS.map((c) => <button type="button" key={c} onClick={() => handleSend(c)}>{c}</button>)}</div>
        <form className="chat-form" onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }}>
          <input ref={input} aria-label="Message" value={inputValue} maxLength={500} autoComplete="off" onChange={(e) => setInputValue(e.target.value)} placeholder="Type a message…" />
          <button aria-label="Send"><IonIcon icon={send} aria-hidden="true" /></button>
        </form>
      </div>
    </aside>
  );
};

export default ChatBot;
