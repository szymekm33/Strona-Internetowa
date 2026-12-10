"use client";

import { useEffect, useState } from "react";

export default function TypingCrumb({ page }: { page: string }) {
    const message = "razem. / " + page;
    const [frame, setFrame] = useState({ count: 0, phase: "typing" });
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const { count, phase } = frame;
        const delay = phase === "pause" ? 1500 : phase === "erasing" ? 55 : count === 0 ? 1800 : 85;
        const timer = window.setTimeout(() => {
            if (phase === "pause") setFrame({ count: message.length - 1, phase: "erasing" });
            else if (phase === "erasing") setFrame({ count: Math.max(0, count - 1), phase: count <= 1 ? "typing" : "erasing" });
            else setFrame({ count: count + 1, phase: count + 1 >= message.length ? "pause" : "typing" });
        }, delay);
        return () => window.clearTimeout(timer);
    }, [frame, message.length]);
    return (
        <span className="typing-crumb" aria-label={message}>
            <span className="typing-crumb-reserve" aria-hidden="true">{message}<span className="typing-crumb-spacer">|</span></span>
            <span className="typing-crumb-live" aria-hidden="true">
                {message.slice(0, frame.count)}<span className={"typing-crumb-cursor" + (frame.phase === "pause" ? " finished" : "")}>|</span>
            </span>
        </span>
    );
}
