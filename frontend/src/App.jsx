import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  FileText,
  Headphones,
  Inbox,
  LifeBuoy,
  LoaderCircle,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/$/, "");
const STORAGE_KEY = "foodiees.support.email";

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

function formatDate(value) {
  if (!value) return "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay
    ? new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date)
    : new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

function conversationTitle(conversation) {
  const firstCustomerMessage = conversation?.messages?.find((message) => message.role === "USER");
  if (!firstCustomerMessage?.content) return "New conversation";
  return firstCustomerMessage.content.length > 42
    ? `${firstCustomerMessage.content.slice(0, 42).trim()}…`
    : firstCustomerMessage.content;
}

function App() {
  const [email, setEmail] = useState(() => localStorage.getItem(STORAGE_KEY) || "");
  const [emailDraft, setEmailDraft] = useState(() => localStorage.getItem(STORAGE_KEY) || "");
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [view, setView] = useState("inbox");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingConversationId, setLoadingConversationId] = useState(null);
  const [apiConnected, setApiConnected] = useState(null);
  const [sending, setSending] = useState(false);
  const [conversationError, setConversationError] = useState("");
  const [ticketIssue, setTicketIssue] = useState("");
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketResult, setTicketResult] = useState(null);
  const [ticketHistory, setTicketHistory] = useState([]);
  const [ticketHistoryLoading, setTicketHistoryLoading] = useState(false);
  const [ticketHistoryError, setTicketHistoryError] = useState("");
  const [ticketTab, setTicketTab] = useState("history");
  const [ticketError, setTicketError] = useState("");
  const [toast, setToast] = useState("");
  const endOfMessagesRef = useRef(null);
  const inputRef = useRef(null);

  const loadConversationList = async (customerEmail, selectLatest = false) => {
    setLoadingConversations(true);
    setConversationError("");
    try {
      const list = await api(`/api/conversations?email=${encodeURIComponent(customerEmail)}`);
      setApiConnected(true);
      setConversations(list);
      if (selectLatest && list.length > 0) {
        await openConversation(list[0].id, customerEmail);
      }
      return list;
    } catch (error) {
      setApiConnected(false);
      setConversationError("We couldn’t load conversations. Check that the support API is running, then try again.");
      return [];
    } finally {
      setLoadingConversations(false);
    }
  };

  const loadTicketHistory = async (customerEmail) => {
    setTicketHistoryLoading(true);
    setTicketHistoryError("");
    try {
      const tickets = await api(`/api/oldTickets?email=${encodeURIComponent(customerEmail)}`);
      setTicketHistory(tickets);
      setApiConnected(true);
    } catch (error) {
      setTicketHistoryError("We couldn’t load saved tickets. Please try again.");
      setApiConnected(false);
    } finally {
      setTicketHistoryLoading(false);
    }
  };

  const openConversation = async (conversationId, customerEmail = email) => {
    setLoadingConversationId(conversationId);
    setConversationError("");
    try {
      const conversation = await api(
        `/api/conversations/${conversationId}?email=${encodeURIComponent(customerEmail)}`,
      );
      setActiveConversation(conversation);
      setApiConnected(true);
      setActiveConversationId(conversation.id);
      setView("inbox");
    } catch (error) {
      setApiConnected(false);
      setConversationError("This conversation could not be opened. Please try again.");
    } finally {
      setLoadingConversationId(null);
    }
  };

  useEffect(() => {
    if (email) {
      loadConversationList(email, true);
      loadTicketHistory(email);
    }
  }, [email]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeConversation?.messages, sending]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredConversations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((conversation) =>
      `${conversationTitle(conversation)} ${conversation.email}`.toLowerCase().includes(term),
    );
  }, [conversations, search]);

  const totalMessages = conversations.reduce((count, conversation) => count + (conversation.messages?.length || 0), 0);
  const activeMessages = activeConversation?.messages || [];
  const initial = (email.split("@")[0] || "F").slice(0, 1).toUpperCase();

  const identifyCustomer = (event) => {
    event.preventDefault();
    const normalizedEmail = emailDraft.trim().toLowerCase();
    if (!normalizedEmail) return;
    localStorage.setItem(STORAGE_KEY, normalizedEmail);
    setEmail(normalizedEmail);
    setActiveConversation(null);
    setActiveConversationId(null);
  };

  const startNewConversation = () => {
    setActiveConversation(null);
    setActiveConversationId(null);
    setView("inbox");
    setDraft("");
    window.setTimeout(() => inputRef.current?.focus(), 50);
  };

  const sendMessage = async (event) => {
    event?.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;
    setSending(true);
    setDraft("");
    try {
      const result = await api("/api/Chat", {
        method: "POST",
        body: JSON.stringify({
          email,
          conversationId: activeConversationId,
          requestMessage: message,
        }),
      });
      setApiConnected(true);
      setActiveConversationId(result.conversationId);
      const sentAt = new Date().toISOString();
      setActiveConversation((current) => {
        const previousMessages = current?.id === result.conversationId ? current.messages || [] : [];
        return {
          id: result.conversationId,
          email,
          createdAt: current?.createdAt || sentAt,
          updatedAt: sentAt,
          messages: [
            ...previousMessages,
            { id: `local-user-${sentAt}`, role: "USER", content: message, timestamp: sentAt },
            { id: `local-assistant-${sentAt}`, role: "ASSISTANT", content: result.responseMessage, timestamp: sentAt },
          ],
        };
      });
      try {
        const loadedConversation = await api(
          `/api/conversations/${result.conversationId}?email=${encodeURIComponent(email)}`,
        );
        setActiveConversation(loadedConversation);
      } catch (error) {
        setToast("Message sent. The saved thread will reload the next time it’s opened.");
      }
      await loadConversationList(email, false);
    } catch (error) {
      setApiConnected(false);
      setDraft(message);
      setToast("Your message didn’t send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const submitTicket = async (event) => {
    event.preventDefault();
    if (!ticketIssue.trim() || ticketLoading) return;
    setTicketLoading(true);
    setTicketError("");
    setTicketResult(null);
    try {
      const result = await api("/api/summarize", {
        method: "POST",
        body: JSON.stringify({ email, issue: ticketIssue.trim() }),
      });
      setApiConnected(true);
      setTicketResult(result);
      setTicketTab("result");
      await loadTicketHistory(email);
    } catch (error) {
      setApiConnected(false);
      setTicketError("We couldn’t analyze this ticket. Check the API connection and try again.");
    } finally {
      setTicketLoading(false);
    }
  };

  const switchCustomer = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEmail("");
    setEmailDraft("");
    setConversations([]);
    setActiveConversation(null);
    setActiveConversationId(null);
    setApiConnected(null);
    setTicketResult(null);
    setTicketHistory([]);
    setTicketTab("history");
  };

  if (!email) {
    return (
      <div className="welcome-screen">
        <div className="welcome-orbit orbit-one" />
        <div className="welcome-orbit orbit-two" />
        <div className="welcome-card">
          <div className="brand-mark brand-mark-large"><Utensils size={22} strokeWidth={2.4} /></div>
          <p className="eyebrow">FOODIEES · CUSTOMER CARE</p>
          <h1>A little help,<br /><span>served fresh.</span></h1>
          <p className="welcome-copy">Pick up where your last conversation left off, or start a new one with our support team.</p>
          <form className="identity-form" onSubmit={identifyCustomer}>
            <label htmlFor="customer-email">Your email address</label>
            <div className="input-with-icon"><MessageCircle size={17} /><input id="customer-email" type="email" placeholder="you@example.com" autoComplete="email" value={emailDraft} onChange={(event) => setEmailDraft(event.target.value)} required /></div>
            <button className="button button-primary button-wide" type="submit">Open my support desk <ArrowRight size={16} /></button>
          </form>
          <div className="welcome-foot"><ShieldCheck size={15} /> Conversations are matched to your email</div>
        </div>
        <div className="welcome-side-note"><Sparkles size={15} /> Good food. Better support.</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><Utensils size={18} strokeWidth={2.4} /></div>
          <div><span className="brand-name">foodiees</span><span className="brand-sub">SUPPORT STUDIO</span></div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={`nav-item ${view === "inbox" ? "active" : ""}`} onClick={() => setView("inbox")}><Inbox size={17} /><span>Inbox</span><span className="nav-count">{conversations.length}</span></button>
          <button className={`nav-item ${view === "tickets" ? "active" : ""}`} onClick={() => setView("tickets")}><Sparkles size={17} /><span>Ticket analyzer</span><span className="nav-new">AI</span></button>
        </nav>

        <div className="sidebar-divider" />
        <div className="sidebar-section-heading"><span>YOUR INBOX</span><button title="Start a new conversation" onClick={startNewConversation}><Plus size={16} /></button></div>
        <button className={`sidebar-shortcut ${view === "inbox" ? "selected" : ""}`} onClick={() => setView("inbox")}><span className="shortcut-dot" /><span>All conversations</span><span className="shortcut-count">{conversations.length}</span></button>

        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><LifeBuoy size={16} /></div><div><strong>Need a hand?</strong><span>We’re always here for you.</span></div><ArrowUpRight size={14} /></div>
          <div className="profile-card">
            <div className="avatar avatar-small">{initial}</div>
            <div className="profile-copy"><strong>{email.split("@")[0]}</strong><span>{email}</span></div>
            <button className="icon-button profile-menu" title="Change email" onClick={switchCustomer}><MoreHorizontal size={18} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Foodiees</span><span className="crumb-slash">/</span><strong>{view === "tickets" ? "Ticket analyzer" : "Support inbox"}</strong></div>
          <div className="topbar-right"><div className={`api-status ${apiConnected === false ? "offline" : ""}`}><span className="status-pulse" /> {apiConnected === null ? "Connecting" : apiConnected ? "API connected" : "API offline"}</div><div className="topbar-divider" /><button className="topbar-profile" title="Change customer email" onClick={switchCustomer}><span className="avatar avatar-top">{initial}</span><ChevronDown size={14} /></button></div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div><p className="eyebrow">{view === "tickets" ? "SMART TICKET TRIAGE" : "CUSTOMER CARE, MADE SIMPLE"}</p><h1>{view === "tickets" ? "Ticket analyzer" : "Support inbox"}<span className="heading-period">.</span></h1><p className="page-subtitle">{view === "tickets" ? "Turn customer issues into clear, actionable support tickets." : "Every conversation, with a little more care."}</p></div>
            <div className="quick-stats"><div className="stat"><span className="stat-icon green"><MessageCircle size={15} /></span><div><strong>{conversations.length}</strong><span>Conversations</span></div></div><div className="stat"><span className="stat-icon peach"><ArrowDownLeft size={15} /></span><div><strong>{totalMessages}</strong><span>Messages</span></div></div></div>
          </section>

          {view === "inbox" ? (
            <section className="inbox-workspace">
              <div className="conversation-panel">
                <div className="panel-heading"><div><h2>Conversations</h2><span>{conversations.length ? `${conversations.length} in your inbox` : "Your support history"}</span></div><button className="square-button" title="New conversation" onClick={startNewConversation}><Plus size={17} /></button></div>
                <div className="search-field"><Search size={16} /><input aria-label="Search conversations" placeholder="Search conversations" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd><Command size={10} /> K</kbd></div>
                {conversationError && <div className="inline-error"><CircleHelp size={15} />{conversationError}<button onClick={() => loadConversationList(email, true)}>Retry</button></div>}
                <div className="conversation-list">
                  {loadingConversations && conversations.length === 0 ? <div className="list-loading"><LoaderCircle className="spin" size={19} />Loading your conversations…</div> : null}
                  {!loadingConversations && filteredConversations.length === 0 ? <div className="list-empty"><div className="empty-icon"><MessageCircle size={19} /></div><strong>{search ? "No matches found" : "A fresh start"}</strong><span>{search ? "Try another search." : "Your conversations will appear here."}</span>{!search && <button className="text-button" onClick={startNewConversation}>Start a conversation <ArrowRight size={14} /></button>}</div> : null}
                  {filteredConversations.map((conversation) => {
                    const selected = activeConversationId === conversation.id;
                    const lastMessage = conversation.messages?.at(-1);
                    return <button key={conversation.id} className={`conversation-item ${selected ? "selected" : ""}`} onClick={() => openConversation(conversation.id)}>
                      <div className={`conversation-avatar ${selected ? "avatar-active" : ""}`}><MessageCircle size={16} /></div>
                      <div className="conversation-copy"><div className="conversation-title-row"><strong>{conversationTitle(conversation)}</strong><time>{formatDate(conversation.updatedAt)}</time></div><span className="conversation-preview">{lastMessage?.content || "No messages yet"}</span><div className="conversation-meta"><span className="mini-status"><span /> Support conversation</span><span>{conversation.messages?.length || 0} msgs</span></div></div>
                      {loadingConversationId === conversation.id && <LoaderCircle className="spin loading-indicator" size={15} />}
                    </button>;
                  })}
                </div>
                <button className="new-conversation-button" onClick={startNewConversation}><Plus size={16} /> New conversation</button>
              </div>

              <div className="chat-panel">
                <div className="chat-header">
                  <div className="chat-person"><div className="support-avatar"><Headphones size={18} /></div><div><div className="chat-person-title">{activeConversation ? conversationTitle(activeConversation) : "Foodiees support"}<span className="online-dot" /></div><div className="chat-person-sub">{activeConversation ? `Conversation #${activeConversation.id} · ${activeConversation.messages?.length || 0} messages` : "Here to make things right"}</div></div></div>
                  <div className="chat-header-actions"><span className="secure-label"><ShieldCheck size={14} /> Private</span><button className="icon-button" title="More options"><MoreHorizontal size={19} /></button></div>
                </div>

                <div className="message-area">
                  {loadingConversationId ? <div className="message-loading"><LoaderCircle className="spin" size={22} /><span>Opening conversation…</span></div> : null}
                  {!loadingConversationId && activeMessages.length === 0 ? <div className="chat-empty-state">
                    <div className="welcome-bowl"><div className="bowl-spark spark-a">✦</div><div className="bowl-spark spark-b">✦</div><div className="bowl-dish"><Utensils size={25} /></div></div>
                    <p className="eyebrow">A WARM WELCOME</p><h2>{activeConversation ? "This conversation is ready." : "What can we help with?"}</h2><p className="empty-description">Tell us what’s on your mind. Our support assistant is here for orders, delivery, refunds and more.</p>
                    <div className="suggestion-grid"><button onClick={() => setDraft("I’d like to check the status of my order.")}><span className="suggestion-icon">🥡</span><span>Track an order</span><ArrowRight size={14} /></button><button onClick={() => setDraft("I need help with a refund for my recent order.")}><span className="suggestion-icon">💳</span><span>Ask about a refund</span><ArrowRight size={14} /></button><button onClick={() => setDraft("There’s an issue with an item in my order.")}><span className="suggestion-icon">🍽️</span><span>Report an issue</span><ArrowRight size={14} /></button></div>
                  </div> : null}
                  {!loadingConversationId && activeMessages.length > 0 ? <div className="message-thread">
                    <div className="day-divider"><span>{formatDate(activeConversation?.createdAt)}</span></div>
                    {activeMessages.map((message) => <div key={message.id} className={`message-row ${message.role === "USER" ? "from-customer" : "from-support"}`}>
                      {message.role !== "USER" && <div className="message-avatar"><Bot size={14} /></div>}
                      <div className="message-content"><div className={`message-bubble ${message.role === "USER" ? "customer-bubble" : "support-bubble"}`}>{message.content}</div><div className="message-time">{message.role === "USER" ? "You" : "Foodiees support"}<span>·</span>{formatDate(message.timestamp)}</div></div>
                      {message.role === "USER" && <div className="avatar message-customer-avatar">{initial}</div>}
                    </div>)}
                    {sending && <div className="message-row from-support"><div className="message-avatar"><Bot size={14} /></div><div className="typing-bubble"><i /><i /><i /></div></div>}
                    <div ref={endOfMessagesRef} />
                  </div> : null}
                </div>

                <form className="composer" onSubmit={sendMessage}>
                  <div className="composer-inner"><textarea ref={inputRef} rows="1" placeholder="Write a message…" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) sendMessage(event); }} disabled={sending} aria-label="Message" /><button className="send-button" type="submit" disabled={!draft.trim() || sending} title="Send message"><Send size={16} /></button></div>
                  <div className="composer-footer"><span><span className="composer-spark"><Sparkles size={12} /></span> Replies are powered by Foodiees AI</span><span><kbd>↵</kbd> to send <span className="footer-dot">·</span> <kbd>⇧ ↵</kbd> for new line</span></div>
                </form>
              </div>

              <aside className="details-panel">
                <div className="details-heading"><div><p className="eyebrow">CUSTOMER DETAILS</p><h2>Good to know</h2></div><button className="icon-button" title="Customer details"><Settings2 size={17} /></button></div>
                <div className="customer-card"><div className="customer-avatar">{initial}</div><strong>{email.split("@")[0]}</strong><span>{email}</span><div className="customer-badge"><BadgeCheck size={13} /> Email linked</div></div>
                <div className="details-divider" />
                <div className="detail-block"><div className="detail-label"><span className="detail-icon"><MessageCircle size={14} /></span>CONVERSATION</div><div className="detail-value">{activeConversation ? `#${activeConversation.id}` : "Not started yet"}</div><div className="detail-caption">{activeConversation ? `${activeMessages.length} messages in this thread` : "Send a message to begin"}</div></div>
                <div className="detail-block"><div className="detail-label"><span className="detail-icon peach-detail"><Clock3 size={14} /></span>STARTED</div><div className="detail-value">{activeConversation ? formatDate(activeConversation.createdAt) : "—"}</div><div className="detail-caption">{activeConversation ? "Conversation created" : "No active conversation"}</div></div>
                <div className="details-divider" />
                <div className="care-note"><div className="care-note-icon"><Sparkles size={15} /></div><div><strong>Made with care</strong><p>Our AI assistant focuses on food orders, delivery, refunds and company policies.</p></div></div>
                <div className="privacy-note"><ShieldCheck size={14} /><span>Your support history is linked to your email.</span></div>
              </aside>
            </section>
          ) : (
            <section className="ticket-workspace">
              <div className="ticket-form-panel">
                <div className="ticket-panel-intro"><div className="ticket-spark-icon"><Sparkles size={20} /></div><div><span className="eyebrow">AI-POWERED TRIAGE</span><h2>Give every issue<br />a clear next step.</h2><p>Share the customer’s complaint and we’ll prepare a concise summary for your team.</p></div></div>
                <form className="ticket-form" onSubmit={submitTicket}>
                  <label htmlFor="ticket-email">Customer email</label><div className="input-with-icon"><MessageCircle size={16} /><input id="ticket-email" type="email" value={email} readOnly /></div>
                  <label htmlFor="ticket-issue">What happened?</label><textarea id="ticket-issue" className="ticket-textarea" placeholder="For example: My order arrived late and one item was missing…" value={ticketIssue} onChange={(event) => setTicketIssue(event.target.value)} required rows="6" />
                  <div className="ticket-form-hint"><ShieldCheck size={14} /> Food safety issues are flagged for human review.</div>
                  <button type="submit" className="button button-primary button-wide" disabled={ticketLoading || !ticketIssue.trim()}>{ticketLoading ? <><LoaderCircle size={16} className="spin" /> Analyzing issue…</> : <>Analyze ticket <ArrowRight size={16} /></>}</button>
                  {ticketError && <div className="inline-error ticket-error"><CircleHelp size={15} />{ticketError}</div>}
                </form>
              </div>
              <div className="ticket-result-panel">
                <div className="ticket-tabs" role="tablist" aria-label="Ticket views">
                  <button className={ticketTab === "history" ? "active" : ""} onClick={() => setTicketTab("history")} role="tab" aria-selected={ticketTab === "history"}>Saved tickets <span>{ticketHistory.length}</span></button>
                  <button className={ticketTab === "result" ? "active" : ""} onClick={() => setTicketTab("result")} role="tab" aria-selected={ticketTab === "result"}>Latest analysis</button>
                </div>
                {ticketTab === "history" ? <div className="ticket-history-list">
                  {ticketHistoryLoading ? <div className="ticket-history-state"><LoaderCircle size={19} className="spin" /><span>Loading saved tickets…</span></div> : null}
                  {!ticketHistoryLoading && ticketHistoryError ? <div className="ticket-history-state ticket-history-error"><CircleHelp size={18} /><span>{ticketHistoryError}</span><button className="text-button" onClick={() => loadTicketHistory(email)}>Retry</button></div> : null}
                  {!ticketHistoryLoading && !ticketHistoryError && ticketHistory.length === 0 ? <div className="ticket-history-state"><div className="empty-icon"><FileText size={19} /></div><strong>No saved tickets yet</strong><span>Analyze an issue and it will appear here.</span></div> : null}
                  {!ticketHistoryLoading && !ticketHistoryError && ticketHistory.map((ticket, index) => <article className="history-ticket" key={`${ticket.originalIssue}-${index}`}>
                    <div className="history-ticket-top"><span className="history-ticket-number">TICKET {String(index + 1).padStart(2, "0")}</span><span className={`history-priority priority-${String(ticket.priority).toLowerCase()}`}>{prettyEnum(ticket.priority)}</span></div>
                    <h3>{ticket.originalIssue}</h3>
                    <p className="history-summary">{ticket.summary}</p>
                    <div className="history-ticket-tags"><span>{prettyEnum(ticket.category)}</span><span>{prettyEnum(ticket.sentiment)}</span></div>
                    <details className="history-action"><summary>Suggested action</summary><p>{ticket.suggestedAction}</p></details>
                  </article>)}
                </div> : ticketResult ? <div className="ticket-result"><div className="result-topline"><span className="result-check"><Check size={15} /></span><span>ANALYSIS COMPLETE</span><span className="result-ticket-id"><FileText size={13} /> Saved to tickets</span></div><h2>Ticket summary</h2><p className="result-summary">{ticketResult.summary}</p><div className="result-tags"><span className="result-tag"><span>Category</span><strong>{prettyEnum(ticketResult.ticketCategory)}</strong></span><span className={`result-tag priority-${String(ticketResult.ticketPriority).toLowerCase()}`}><span>Priority</span><strong>{prettyEnum(ticketResult.ticketPriority)}</strong></span><span className="result-tag"><span>Sentiment</span><strong>{prettyEnum(ticketResult.ticketSentiment)}</strong></span></div><div className="suggested-action"><div className="action-icon"><ArrowUpRight size={15} /></div><div><span>SUGGESTED ACTION</span><p>{ticketResult.suggestedAction}</p></div></div><button className="button button-secondary" onClick={() => { setTicketIssue(""); setTicketResult(null); }}>Analyze another issue <Plus size={15} /></button></div> : <div className="result-placeholder"><div className="placeholder-illustration"><div className="paper-card"><div className="paper-top"><span /><span /><span /></div><div className="paper-line long" /><div className="paper-line" /><div className="paper-highlight"><Sparkles size={13} /></div><div className="paper-line short" /></div><div className="placeholder-check"><Check size={16} /></div><div className="placeholder-orbit" /></div><span className="eyebrow">YOUR TICKET, AT A GLANCE</span><h2>Clarity for every<br />customer concern.</h2><p>We’ll organize the issue into a two-sentence summary, category, priority, sentiment and a suggested action.</p><div className="result-steps"><div><span>01</span><p>Understand the issue</p><Check size={14} /></div><div><span>02</span><p>Find the right category</p><Check size={14} /></div><div><span>03</span><p>Recommend next steps</p><Check size={14} /></div></div></div>}
              </div>
            </section>
          )}

          <footer className="page-footer"><span>FOODIEES SUPPORT STUDIO</span><span>Thoughtful support, one conversation at a time <span className="footer-heart">♥</span></span></footer>
        </div>
      </main>
      {toast && <div className="toast"><CircleHelp size={16} />{toast}<button onClick={() => setToast("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </div>
  );
}

function prettyEnum(value) {
  if (!value) return "Not applicable";
  return String(value).toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default App;
