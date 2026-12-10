import { useState } from "react";
import Dialog from "./Dialog";
import { calendars, displayDate, names } from "./calendar";
import type { Entry } from "./calendar";

const normalize = (value: string) => value.toLocaleLowerCase("pl-PL").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");

export default function EventSearch({ events, close, select }: {
    events: Entry[];
    close: () => void;
    select: (event: Entry) => void;
}) {
    const [query, setQuery] = useState("");
    const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
    const matches = words.length ? events.filter((event) => {
        const haystack = normalize([event.title, event.place, event.note, event.course, event.courseType, calendars[event.calendar], names[event.person], event.date].join(" "));
        return words.every((word) => haystack.includes(word));
    }).sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)) : [];
    return (
        <Dialog title="Szukaj wydarzenia" onClose={close}>
            <div className="calendar-search-content">
                <input data-initial-focus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nazwa, miejsce, osoba..." aria-label="Szukaj w kalendarzu" />
                <p className="search-status" role="status">{!words.length ? "Wpisz nazwę lub fragment wydarzenia." : matches.length ? "Wyniki: " + matches.length : "Nie znaleziono wydarzeń."}</p>
                <div className="calendar-search-results">
                    {matches.slice(0, 100).map((event) => (
                        <button key={event.id} type="button" onClick={() => select(event)}>
                            <strong>{event.title}</strong>
                            <small>{displayDate(event.date)} · {event.allDay ? "Cały dzień" : event.start + "–" + event.end} · {names[event.person]}</small>
                        </button>
                    ))}
                </div>
                {matches.length > 100 && <p className="search-status">Zawęź wyszukiwanie, aby zobaczyć pozostałe wyniki.</p>}
            </div>
        </Dialog>
    );
}
