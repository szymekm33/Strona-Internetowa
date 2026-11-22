import type { Command, Session } from "../kalendarz/calendar";

export async function requestSession(session?: Session, command?: Command, signal?: AbortSignal): Promise<Session> {
    const dev = process.env.NODE_ENV === "development" && ["localhost", "127.0.0.1"].includes(location.hostname);
    const endpoint = (dev ? `${location.protocol}//${location.hostname}:8088` : "") + "/api/calendar.php";
    let response: Response;
    try {
        response = await fetch(endpoint, {
            method: command ? "POST" : "GET",
            credentials: "include",
            cache: "no-store",
            signal,
            headers: command ? { "Content-Type": "application/json", "X-Calendar-CSRF": session?.csrf ?? "" } : undefined,
            body: command ? JSON.stringify({ ...command, revision: session?.calendar?.revision }) : undefined,
        });
    } catch (error) {
        if (signal?.aborted) throw error;
        throw Error(dev ? "Uruchom lokalny serwer poleceniem npm run calendar:local." : "Brak połączenia ze stroną. Spróbuj ponownie.");
    }
    const result = await response.json().catch(() => ({ error: "Serwer jest niedostępny." }));
    if (!response.ok || typeof result.csrf !== "string") {
        throw Object.assign(Error(result.error ?? "Nie udało się połączyć ze stroną."), { status: response.status });
    }
    return result;
}

export function safeReturnPath(value: string | null): string {
    if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
    try {
        const url = new URL(value, "https://razem.invalid");
        const path = decodeURIComponent(url.pathname);
        if (url.origin !== "https://razem.invalid" || path.startsWith("//") || /[\\\x00-\x20\x7f]/.test(path) || /^\/logowanie(?:\/|$)/.test(path)) return "/";
        return url.pathname + url.search + url.hash;
    } catch {
        return "/";
    }
}
