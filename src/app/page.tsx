"use client";

import React, { useState, useEffect, useRef } from "react";

// Types definition
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface Complaint {
  id: string;
  type: string;
  description: string;
  location: string;
  status: "Submitted";
  date: string;
}

interface Scheme {
  name: string;
  eligibility: string;
}

export default function Home() {
  // State for AI Chat Assistant
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Namaste! Welcome to **Smart Bharat** — your AI civic companion. You can ask me about Indian government services, state and central schemes, eligibility criteria, or document requirements. How can I assist you today?",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<
    "English" | "Hindi" | "Tamil" | "Bengali" | "Marathi"
  >("English");

  // State for Report an Issue
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [issueType, setIssueType] = useState("Broken streetlight");
  const [issueDescription, setIssueDescription] = useState("");
  const [issueLocation, setIssueLocation] = useState("");
  const [issueSuccess, setIssueSuccess] = useState(false);

  // State for Personalized Scheme Recommendations
  const [age, setAge] = useState("");
  const [occupation, setOccupation] = useState("Student");
  const [stateName, setStateName] = useState("");
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [isSchemesLoading, setIsSchemesLoading] = useState(false);
  const [schemesRawText, setSchemesRawText] = useState("");

  // Active Tab for Sidebar (Desktop side-panel / Mobile tabs)
  const [activeTab, setActiveTab] = useState<"schemes" | "report" | "complaints">("schemes");

  // Scroll ref for chat
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load complaints from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("sb_complaints");
    if (saved) {
      try {
        setComplaints(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved complaints", e);
      }
    }
  }, []);

  // Save complaints when they change
  const saveComplaints = (newComplaints: Complaint[]) => {
    setComplaints(newComplaints);
    localStorage.setItem("sb_complaints", JSON.stringify(newComplaints));
  };

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isChatLoading]);

  // Language display map
  const languages = [
    { name: "English", nativeName: "English" },
    { name: "Hindi", nativeName: "हिंदी" },
    { name: "Tamil", nativeName: "தமிழ்" },
    { name: "Bengali", nativeName: "বাংলা" },
    { name: "Marathi", nativeName: "मराठी" },
  ] as const;

  // System prompt config
  const baseSystemPrompt =
    "You are Smart Bharat, an AI civic assistant for Indian citizens. Explain government services, schemes, and document requirements in simple, clear language. Be helpful, accurate, and concise. If asked in a specific language, respond fully in that language.";

  const getSystemInstruction = () => {
    if (selectedLanguage === "English") {
      return baseSystemPrompt;
    }
    return `${baseSystemPrompt} Respond in ${selectedLanguage}.`;
  };

  // Popular services items
  const popularServices = [
    {
      title: "Birth Certificate",
      query: "How do I apply for a Birth Certificate, and what documents are required?",
      icon: (
        <svg
          className="w-5 h-5 text-amber-600"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
    },
    {
      title: "PM Awas Yojana",
      query: "What is PM Awas Yojana, and who is eligible to apply?",
      icon: (
        <svg
          className="w-5 h-5 text-indigo-600"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      ),
    },
    {
      title: "Report Public Issue",
      query: "How do I report a public issue like road damage or a broken streetlight?",
      icon: (
        <svg
          className="w-5 h-5 text-rose-600"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ),
    },
    {
      title: "Track Complaint",
      query: "How can I track the status of my civic complaint or grievance?",
      icon: (
        <svg
          className="w-5 h-5 text-emerald-600"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      ),
    },
  ];

  // Send message to Gemini chat API
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isChatLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          systemInstruction: getSystemInstruction(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch response");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.response,
        },
      ]);
    } catch (error: any) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `⚠️ **Error**: ${error.message || "Failed to connect to the Gemini backend. Please check your API key configurations."}`,
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Pre-fill chat message from Popular Service cards
  const handlePreFill = (query: string) => {
    setChatInput(query);
    // Autofocus chat input
    const inputEl = document.getElementById("chat-input");
    if (inputEl) {
      inputEl.focus();
    }
  };

  // Submit issue complaint form
  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDescription.trim() || !issueLocation.trim()) return;

    // Generate unique complaint ID
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const complaintId = `SB-CIVIC-${randomNum}`;

    const newComplaint: Complaint = {
      id: complaintId,
      type: issueType,
      description: issueDescription,
      location: issueLocation,
      status: "Submitted",
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    saveComplaints([newComplaint, ...complaints]);
    setIssueDescription("");
    setIssueLocation("");
    setIssueSuccess(true);
    setActiveTab("complaints");

    setTimeout(() => {
      setIssueSuccess(false);
    }, 4000);
  };

  // Request Scheme Recommendations
  const handleSchemesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!age || !stateName.trim()) return;

    setIsSchemesLoading(true);
    setSchemes([]);
    setSchemesRawText("");

    const profilePrompt = `Recommend 3-4 relevant Indian government schemes based on the following citizen profile: Age: ${age}, Occupation: ${occupation}, State: ${stateName}. For each scheme, provide its name and a one-line explanation of eligibility. Respond in ${selectedLanguage}.`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: profilePrompt }],
          systemInstruction: getSystemInstruction(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to retrieve scheme recommendations.");
      }

      const responseText = data.response;
      setSchemesRawText(responseText);

      // Parse the schemes response into a structured list if possible, or fallback to displaying raw formatting
      const parsedSchemes: Scheme[] = parseSchemesResponse(responseText);
      setSchemes(parsedSchemes);
    } catch (error: any) {
      console.error("Schemes error:", error);
      setSchemesRawText(`⚠️ **Error**: ${error.message || "Failed to fetch recommendation list. Check your configuration."}`);
    } finally {
      setIsSchemesLoading(false);
    }
  };

  // Helper function to parse schemes list returned from Gemini
  const parseSchemesResponse = (text: string): Scheme[] => {
    // Attempt to split schemes based on common markdown list items or numbered list items
    const lines = text.split("\n");
    const result: Scheme[] = [];
    let currentSchemeName = "";
    let currentEligibility = "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // Match pattern like: 1. Scheme Name: Eligibility or * **Scheme Name**: Eligibility
      const boldTitleMatch = trimmed.match(/^(\d+\.|\*|-)\s+\*\*(.*?)\*\*\s*[:-]\s*(.*)/);
      const regularTitleMatch = trimmed.match(/^(\d+\.|\*|-)\s+(.*?)\s*[:-]\s*(.*)/);

      if (boldTitleMatch) {
        result.push({
          name: boldTitleMatch[2].replace(/\*\*/g, "").trim(),
          eligibility: boldTitleMatch[3].trim(),
        });
      } else if (regularTitleMatch) {
        // Skip adding if it looks like a generic summary sentence
        const namePart = regularTitleMatch[2].trim();
        if (namePart.length < 50 && namePart.split(" ").length < 8) {
          result.push({
            name: namePart,
            eligibility: regularTitleMatch[3].trim(),
          });
        }
      }
    }

    return result;
  };

  // Formatter for markdown display in chat
  const formatMarkdown = (text: string) => {
    return text.split("\n").map((line, i) => {
      let content: React.ReactNode = line;

      // Handle bold styling **text**
      if (line.includes("**")) {
        const parts = line.split("**");
        content = parts.map((part, index) =>
          index % 2 === 1 ? (
            <strong key={index} className="font-semibold text-slate-900 dark:text-slate-100">
              {part}
            </strong>
          ) : (
            part
          )
        );
      }

      // Handle bullet lists
      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        const cleaned = line.trim().replace(/^(\*|-)\s+/, "");
        return (
          <li key={i} className="ml-5 list-disc my-1.5 text-slate-700 dark:text-slate-300">
            {formatInlineBold(cleaned)}
          </li>
        );
      }

      // Handle numbered lists
      const numberMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numberMatch) {
        return (
          <li key={i} className="ml-5 list-decimal my-1.5 text-slate-700 dark:text-slate-300">
            {formatInlineBold(numberMatch[2])}
          </li>
        );
      }

      // Standard line formatting
      return (
        <p key={i} className="my-1.5 text-slate-700 dark:text-slate-300 leading-relaxed min-h-[1rem]">
          {content}
        </p>
      );
    });
  };

  // Helper for parsing inline bold text inside list items
  const formatInlineBold = (text: string): React.ReactNode => {
    if (!text.includes("**")) return text;
    const parts = text.split("**");
    return parts.map((part, index) =>
      index % 2 === 1 ? (
        <strong key={index} className="font-semibold text-slate-900 dark:text-slate-100">
          {part}
        </strong>
      ) : (
        part
      )
    );
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Chat reset successfully. How can I assist you with government services or schemes today?",
      },
    ]);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Tricolor top border accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-white to-emerald-600"></div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Spinning Ashoka Chakra SVG motif */}
            <div className="relative flex items-center justify-center bg-blue-50 dark:bg-blue-950/40 p-2 rounded-full border border-blue-200 dark:border-blue-800">
              <svg
                className="w-8 h-8 text-blue-700 dark:text-blue-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              >
                {/* 24-spoke Ashoka Chakra styling */}
                <circle cx="12" cy="12" r="9" className="opacity-90" />
                <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                <path d="M12 3v18M3 12h18M5.64 5.64l12.72 12.72M5.64 18.36L18.36 5.64" />
                <path d="M12 3l1 2.5-1.5-.5H12.5L12 3zM12 21l-1-2.5 1.5.5h-1l.5 2z" className="opacity-50" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white flex items-center gap-2">
                Smart Bharat
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  AI Civic Portal
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                AI-powered companion for schemes, documentation, and complaints
              </p>
            </div>
          </div>

          {/* Language selector bar */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 w-full sm:w-auto overflow-x-auto">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 pl-2 hidden md:inline">
              Language:
            </span>
            <div className="flex gap-1">
              {languages.map((lang) => (
                <button
                  key={lang.name}
                  onClick={() => setSelectedLanguage(lang.name)}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-all duration-150 ${
                    selectedLanguage === lang.name
                      ? "bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-700/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-800/30"
                  }`}
                >
                  {lang.nativeName}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: AI Chat Assistant (8 cols) */}
        <section className="lg:col-span-8 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden h-[600px] lg:h-[700px]">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <div>
                <h2 className="font-semibold text-slate-950 dark:text-white text-sm sm:text-base">
                  Ask Bharat Assistant
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tuned for services, certificates, eligibility, and rules
                </p>
              </div>
            </div>
            <button
              onClick={clearChat}
              className="text-xs flex items-center gap-1 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-2 py-1 rounded-md transition-colors"
              title="Clear all messages"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Clear Chat
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/30 dark:bg-slate-900/30">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                }`}
              >
                {/* Avatar Icon */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                    msg.role === "user"
                      ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {msg.role === "user" ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  )}
                </div>

                {/* Message Bubble */}
                <div
                  className={`p-3.5 rounded-2xl text-sm border shadow-sm ${
                    msg.role === "user"
                      ? "bg-indigo-600 dark:bg-indigo-700 text-white border-indigo-700 rounded-tr-none"
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800 rounded-tl-none"
                  }`}
                >
                  <div className="prose prose-sm dark:prose-invert">
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      formatMarkdown(msg.content)
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 text-slate-500">
                  <svg className="w-4 h-4 animate-pulse" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-1">
                  <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce"></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Bottom helper: Popular services pre-fills */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-1">
              Popular Civic Services Queries:
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {popularServices.map((service, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePreFill(service.query)}
                  className="flex items-center gap-2 p-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/20 transition-all shadow-sm group"
                >
                  <div className="shrink-0 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40">
                    {service.icon}
                  </div>
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">
                    {service.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Input form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(chatInput);
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2 items-center bg-white dark:bg-slate-900"
          >
            <input
              id="chat-input"
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Ask in ${selectedLanguage}... e.g., 'What is PM Kisan Yojana eligibility?'`}
              className="flex-1 bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-indigo-600 rounded-xl px-4 py-3 text-sm focus:outline-none text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={isChatLoading || !chatInput.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white font-medium p-3 rounded-xl transition-all shadow-sm flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </form>
        </section>

        {/* RIGHT COLUMN: Tabbed Sidebar Features (4 cols) */}
        <section className="lg:col-span-4 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden h-[600px] lg:h-[700px]">
          
          {/* Tab Selection */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <button
              onClick={() => setActiveTab("schemes")}
              className={`flex-1 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap text-center ${
                activeTab === "schemes"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/50 dark:hover:bg-slate-800"
              }`}
            >
              Schemes Finder
            </button>
            <button
              onClick={() => setActiveTab("report")}
              className={`flex-1 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap text-center ${
                activeTab === "report"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/50 dark:hover:bg-slate-855"
              }`}
            >
              Report Issue
            </button>
            <button
              onClick={() => setActiveTab("complaints")}
              className={`flex-1 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap text-center relative ${
                activeTab === "complaints"
                  ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/50 dark:hover:bg-slate-800"
              }`}
            >
              Complaints ({complaints.length})
              {complaints.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full"></span>
              )}
            </button>
          </div>

          {/* Tab Content Panel */}
          <div className="flex-1 p-4 overflow-y-auto">
            
            {/* TAB 1: Personalized Scheme recommendations */}
            {activeTab === "schemes" && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-base">
                    Schemes for You
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Get custom recommendation cards for Indian government benefits
                  </p>
                </div>

                <form onSubmit={handleSchemesSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 28"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 rounded-xl px-3.5 py-2 text-sm focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Occupation
                    </label>
                    <select
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 rounded-xl px-3 py-2 text-sm focus:outline-none text-slate-900 dark:text-white"
                    >
                      <option value="Student">Student</option>
                      <option value="Farmer">Farmer</option>
                      <option value="Salaried">Salaried</option>
                      <option value="Unemployed">Unemployed</option>
                      <option value="Senior Citizen">Senior Citizen</option>
                      <option value="Business Owner">Business Owner</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      State / UT
                    </label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="e.g. Maharashtra"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 rounded-xl px-3.5 py-2 text-sm focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSchemesLoading}
                    className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 text-sm border-0 focus:outline-none"
                  >
                    {isSchemesLoading ? (
                      <>
                        <svg
                          className="animate-spin h-4 w-4 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Searching Schemes...
                      </>
                    ) : (
                      "Generate Scheme Recommendations"
                    )}
                  </button>
                </form>

                {/* Recommendations Result Display */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  {isSchemesLoading && (
                    <div className="space-y-2">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-3/4"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-5/6"></div>
                    </div>
                  )}

                  {!isSchemesLoading && schemes.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                        Recommended for Profile:
                      </h4>
                      {schemes.map((scheme, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 rounded-xl"
                        >
                          <h5 className="font-semibold text-emerald-900 dark:text-emerald-350 text-sm">
                            {idx + 1}. {scheme.name}
                          </h5>
                          <p className="text-xs text-slate-700 dark:text-slate-350 mt-1 pl-1">
                            {scheme.eligibility}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isSchemesLoading && !schemes.length && schemesRawText && (
                    <div className="p-3 bg-amber-50/30 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs whitespace-pre-wrap text-slate-700 dark:text-slate-300 prose prose-sm dark:prose-invert">
                      {formatMarkdown(schemesRawText)}
                    </div>
                  )}

                  {!isSchemesLoading && !schemes.length && !schemesRawText && (
                    <div className="text-center py-6 text-slate-400 text-xs">
                      Submit the profile form to get tailor-made schemes suggestions
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: Report an Issue */}
            {activeTab === "report" && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-base">
                    Report a Civic Issue
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    File a complaint directly in your browser. Stored locally in state
                  </p>
                </div>

                {issueSuccess && (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-350">
                      Grievance submitted successfully! Redirecting to tracker...
                    </div>
                  </div>
                )}

                <form onSubmit={handleIssueSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Issue Type
                    </label>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 rounded-xl px-3 py-2 text-sm focus:outline-none text-slate-900 dark:text-white"
                    >
                      <option value="Broken streetlight">Broken streetlight</option>
                      <option value="Water supply">Water supply</option>
                      <option value="Road damage">Road damage</option>
                      <option value="Garbage collection">Garbage collection</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Description
                    </label>
                    <textarea
                      required
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      rows={3}
                      placeholder="Explain the issue in detail (e.g. Streetlight not working for the last 3 days)..."
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none resize-none"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      required
                      value={issueLocation}
                      onChange={(e) => setIssueLocation(e.target.value)}
                      placeholder="e.g. Ward No. 4, MG Road, Pune"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center text-sm border-0 focus:outline-none"
                  >
                    Submit Civic Complaint
                  </button>
                </form>
              </div>
            )}

            {/* TAB 3: My Complaints List */}
            {activeTab === "complaints" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-base">
                      My Complaints
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Civic issues submitted during this browser session
                    </p>
                  </div>
                  {complaints.length > 0 && (
                    <button
                      onClick={() => saveComplaints([])}
                      className="text-[10px] font-bold text-rose-600 hover:underline"
                    >
                      Clear History
                    </button>
                  )}
                </div>

                {complaints.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    <svg className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-2" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    No complaints registered yet. Use the 'Report Issue' tab to submit.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {complaints.map((c) => (
                      <div
                        key={c.id}
                        className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 shadow-sm"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800 px-2 py-0.5 rounded">
                            {c.id}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/45 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                            {c.status}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            Type: {c.type}
                          </span>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            {c.description}
                          </p>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                          <span className="truncate max-w-[70%]">📍 {c.location}</span>
                          <span>📅 {c.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-4 px-4 sm:px-6 mt-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 font-medium">
            <span>🇮🇳</span>
            <span>Smart Bharat — Secure Digital Platform for Empowering Citizens</span>
          </div>
          <div>Powered by Google Gemini-2.5-Flash AI Companion</div>
        </div>
      </footer>
    </div>
  );
}
