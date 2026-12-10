"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import TypingCrumb from "./TypingCrumb";
import LoginHearts from "./LoginHearts";
import { names } from "../kalendarz/calendar";
import type { Command, Session } from "../kalendarz/calendar";
import { requestSession, safeReturnPath } from "../lib/session";
import "./auth.css";

type Auth = { session: Session; mutate: (command: Command) => Promise<void>; busy: boolean };
const AuthContext = createContext<Auth | null>(null);
const logoutKey = "razem:logout";

export function useAuth() {
    const auth = useContext(AuthContext);
    if (!auth) throw Error("Brak wspólnej sesji strony.");
    return auth;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session>();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const sessionRef = useRef<Session>(undefined);
    const epoch = useRef(0);
    const commandInProgress = useRef(false);
    const pathname = usePathname().replace(/\/+$/, "") || "/";
    const router = useRouter();
    const accept = useCallback((state: Session | undefined) => {
        sessionRef.current = state;
        setSession(state);
        setError("");
    }, []);

    const refresh = useCallback((signal?: AbortSignal) => {
        if (commandInProgress.current) return Promise.resolve();
        const version = ++epoch.current;
        return requestSession(undefined, undefined, signal).then((state) => {
            if (!signal?.aborted && version === epoch.current) accept(state);
        }).catch((err: Error) => {
            if (!signal?.aborted && version === epoch.current) {
                accept(undefined);
                setError((err as Error).message);
            }
        });
    }, [accept]);

    useEffect(() => {
        const controller = new AbortController();
        void refresh(controller.signal);
        const recheck = () => {
            if (document.visibilityState === "visible") void refresh(controller.signal);
        };
        const storage = (event: StorageEvent) => {
            if (event.key === logoutKey) {
                ++epoch.current;
                accept(undefined);
                void refresh(controller.signal);
            }
        };
        window.addEventListener("focus", recheck);
        window.addEventListener("pageshow", recheck);
        document.addEventListener("visibilitychange", recheck);
        window.addEventListener("storage", storage);
        return () => {
            controller.abort();
            window.removeEventListener("focus", recheck);
            window.removeEventListener("pageshow", recheck);
            document.removeEventListener("visibilitychange", recheck);
            window.removeEventListener("storage", storage);
        };
    }, [pathname, refresh, accept]);

    useEffect(() => {
        if (session?.user && pathname === "/logowanie") {
            router.replace(safeReturnPath(new URLSearchParams(location.search).get("return")));
        }
    }, [session?.user, pathname, router]);

    const mutate = async (command: Command) => {
        if (commandInProgress.current) throw Error("Trwa już zapisywanie.");
        commandInProgress.current = true;
        const version = ++epoch.current;
        setBusy(true);
        try {
            const state = await requestSession(sessionRef.current, command);
            if (version === epoch.current) accept(state);
            if (command.action === "logout") {
                try { localStorage.setItem(logoutKey, String(Date.now())); } catch { /* Inne karty sprawdzą sesję po powrocie. */ }
            }
        } catch (err) {
            if ([401, 403, 409].includes((err as { status?: number }).status ?? 0)) {
                try {
                    const state = await requestSession();
                    if (version === epoch.current) accept(state);
                } catch {
                    if (version === epoch.current) accept(undefined);
                }
            }
            throw err;
        } finally {
            commandInProgress.current = false;
            setBusy(false);
            if (version !== epoch.current) void refresh();
        }
    };

    async function login(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        try {
            await mutate({ action: "login", login: form.get("login"), password: form.get("password") });
        } catch (err) {
            setError((err as Error).message);
        }
    }

    if (!session || !session.user || pathname === "/logowanie") {
        return (
            <main className="site-login">
                <LoginHearts />
                <section className="site-login-card" aria-labelledby="login-title">
                    <p className="site-brand">razem.</p>
                    <h1 id="login-title">Zaloguj się</h1>
                    <p>Ściśle zastrzeżona, prywatna przestrzeń Oliwci i Szymka! Wejście osobom nieupoważnionym surowo wzbronione!</p>
                    {session && !session.user ? (
                        <form onSubmit={login}>
                            <label>Login<input name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} required disabled={busy} /></label>
                            <label>Hasło<input name="password" type="password" autoComplete="current-password" required disabled={busy} /></label>
                            <button type="submit" disabled={busy}>{busy ? "Logowanie…" : "Zaloguj"}</button>
                        </form>
                    ) : !error ? <p role="status">{session?.user ? "Otwieranie strony…" : "Sprawdzanie logowania…"}</p> : null}
                    {error && <p role="alert">{error}</p>}
                    {!session && error && <button type="button" onClick={() => void refresh()}>Spróbuj ponownie</button>}
                </section>
            </main>
        );
    }

    const currentPage = ({ "/": "Start", "/kalendarz": "Kalendarz", "/wspomnienia": "Wspomnienia", "/cele": "Cele i marzenia", "/wyjazdy": "Wyjazdy", "/poczta": "Nasza poczta", "/powiadomienia": "Powiadomienia", "/ustawienia": "Ustawienia" } as Record<string, string>)[pathname];
    return (
        <AuthContext.Provider value={{ session, mutate, busy }}>
            {pathname === "/kalendarz" ? (
                <div className="calendar-navigation"><Sidebar /></div>
            ) : <Sidebar />}
            <div className="page-content ml-[76px] flex flex-1 flex-col">
                {pathname !== "/kalendarz" && <header className="site-account">
                    <TypingCrumb key={pathname} page={currentPage ?? "Nasza strona"} />
                    <div>
                        <span>{names[String(session.user) as "1" | "2"]}</span>
                        <button type="button" disabled={busy} onClick={() => void mutate({ action: "logout" }).catch((err: Error) => setError(err.message))}>Wyloguj</button>
                    </div>
                </header>}
                {error && <p className="site-error" role="alert">{error}</p>}
                {children}
            </div>
        </AuthContext.Provider>
    );
}
