"use client";

import { useState } from "react";

interface Message {
    id: number;
    role: "assistant" | "user";
    text: string;
}

function getReply(input: string) {
    const value = input.toLowerCase();

    if (value.includes("admin")) {
        return "Use the demo admin account: admin@stylehub.com / admin123 to access the admin area.";
    }

    if (value.includes("offer") || value.includes("coupon")) {
        return "We regularly share offers for Men, Women, and Kids collections. Check the Offers page for current promo codes.";
    }

    if (value.includes("men") || value.includes("women") || value.includes("kids")) {
        return "You can browse curated style picks for Men, Women, and Kids from the category links in the navbar.";
    }

    if (value.includes("delivery") || value.includes("shipping")) {
        return "StyleHub is built for a smooth shopping experience, with fast checkout and order tracking support.";
    }

    if (value.includes("product") || value.includes("buy")) {
        return "Browse featured products on the homepage or explore the full catalog in the Products section.";
    }

    return "I can help with products, offers, categories, and admin access. Try asking about Men, Women, Kids, offers, or login.";
}

export default function Chatbot() {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            role: "assistant",
            text: "Hi! I’m StyleHub Assistant. Ask me about products, offers, categories, or admin access.",
        },
    ]);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const trimmed = input.trim();
        if (!trimmed) return;

        const nextMessages: Message[] = [
            ...messages,
            { id: Date.now(), role: "user", text: trimmed },
        ];
        setMessages(nextMessages);
        setInput("");

        window.setTimeout(() => {
            setMessages([
                ...nextMessages,
                {
                    id: Date.now() + 1,
                    role: "assistant",
                    text: getReply(trimmed),
                },
            ]);
        }, 250);
    }

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {open && (
                <div className="mb-3 w-[320px] rounded-2xl border border-line bg-paper shadow-xl">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                        <div>
                            <p className="text-sm font-semibold text-ink">StyleHub Assistant</p>
                            <p className="text-xs text-ink-soft">Quick help for shopping</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="rounded-full px-2 py-1 text-sm text-ink-soft hover:bg-line/70"
                            aria-label="Close chat"
                        >
                            ×
                        </button>
                    </div>

                    <div className="max-h-72 space-y-2 overflow-y-auto px-4 py-3">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${message.role === "assistant"
                                        ? "bg-line/70 text-ink"
                                        : "ml-auto bg-marigold text-ink"
                                    }`}
                            >
                                {message.text}
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="border-t border-line p-3">
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about products or offers"
                            className="w-full rounded-full border border-line bg-transparent px-3 py-2 text-sm outline-none"
                        />
                    </form>
                </div>
            )}

            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
            >
                {open ? "Close chat" : "💬 Ask StyleHub"}
            </button>
        </div>
    );
}
