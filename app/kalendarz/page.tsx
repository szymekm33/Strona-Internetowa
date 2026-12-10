"use client";

import { useState } from "react";
import { useAuth } from "../components/AuthProvider";
import AddMenu from "./AddMenu";
import TypingCrumb from "../components/TypingCrumb";
import EventSearch from "./EventSearch";
import Dialog from "./Dialog";
import EventDialog from "./EventDialog";
import { Availability, Universities } from "./CalendarTools";
import { DayView, Icon, MonthView, WeekView } from "./CalendarViews";
import { calendars, displayDate, included, names, newSlot, shift, today, weekOf } from "./calendar";
import type { Calendar, Command, Entry, Slot, View } from "./calendar";
import "./day.css";
import "./calendar.css";
import "./workspace.css";
import "./v12.css";

type Panel = { type: "event"; slot: Slot; entry?: Entry } | { type: "availability" | "universities" | "account" | "search" };
export default function CalendarPage() {
    const { session, mutate: mutateSession, busy } = useAuth();
    const [notice, setNotice] = useState("");
    const [accountError, setAccountError] = useState("");
    const [view, setView] = useState<View>("day");
    const [date, setDate] = useState(today);
    const [panel, setPanel] = useState<Panel | null>(null);
    const [source, setSource] = useState<Calendar | "all">("all");
    const [highlight, setHighlight] = useState(true);
    const [planning, setPlanning] = useState<"ur" | "uken" | null>(null);
    async function mutate(command: Command) {
        setNotice("");
        await mutateSession(command);
    }
    const create = (slot: Slot) => setPanel({ type: "event", slot });
    const edit = (e: Entry) =>
        setPanel({
            type: "event",
            slot: { date: e.date, person: e.person, start: e.start, end: e.end, calendar: e.calendar },
            entry: e,
        });
    const openDay = (day: string) => {
        setDate(day);
        setView("day");
    };
    const data = session.calendar!;

    const all = data.events.filter((e) => included(data, e));
    const events = source === "all" ? all : all.filter((e) => e.calendar === source);
    const person = session.user === 2 ? "2" : "1";
    const days = weekOf(date);
    let period = displayDate(date, view === "month" ? { month: "long", year: "numeric" } : undefined);
    if (view === "week") {
        const [first, last] = [days[0], days[6]];
        period = first.slice(0, 7) === last.slice(0, 7)
            ? Number(first.slice(8)) + "–" + displayDate(last, { day: "numeric", month: "long", year: "numeric" })
            : displayDate(first, { day: "numeric", month: "short" }) + " – " +
              displayDate(last, { day: "numeric", month: "short", year: "numeric" });
    }
    return (
        <main className="calendar-app" lang="pl">
            <header className="calendar-topbar">
                <TypingCrumb page="Kalendarz" />
                <button
                    className="account-button"
                    type="button"
                    aria-label={"Konto, " + names[person]}
                    aria-haspopup="dialog"
                    onClick={() => {
                        setAccountError("");
                        setPanel({ type: "account" });
                    }}
                >
                    <span className={"avatar " + (person === "2" ? "oliwia" : "")} aria-hidden="true">
                        {names[person][0]}
                    </span>
                </button>
            </header>
            <header className="pagehead">
                <div>
                    <h1 className="headline">
                        Kalendarz <span className="title-hearts" aria-hidden="true">♡<span>♡</span></span>
                    </h1>
                    <p className="description">Nasz wspólny plan tygodnia.</p>
                </div>
            </header>
            <div className="calendar-top">
                <div className="view-tabs" aria-label="Widok kalendarza" role="group">
                    {(["month", "week", "day"] as const).map((v) => (
                        <button
                            key={v}
                            className={"view-tab " + (view === v ? "active" : "")}
                            aria-pressed={view === v}
                            onClick={() => setView(v)}
                        >
                            {{ day: "Dzień", week: "Tydzień", month: "Miesiąc" }[v]}
                        </button>
                    ))}
                </div>
                <label className="source-picker">
                    <Icon name="calendar" small />
                    <select aria-label="Kalendarz" value={source} onChange={(e) => setSource(e.target.value as Calendar | "all")}>
                        <option value="all">Wszystkie</option>
                        {Object.entries(calendars).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                </label>
                <div className="calendar-right-controls">
                <div className="date-nav">
                    <button
                        className="arrow-btn"
                        aria-label="Poprzedni okres"
                        onClick={() => setDate(shift(date, view, -1))}
                    >
                        <Icon name="chevron-left" small />
                    </button>
                    <span className="date-title" aria-live="polite">
                        {period.charAt(0).toUpperCase() + period.slice(1)}
                    </span>
                    <button
                        className="arrow-btn"
                        aria-label="Następny okres"
                        onClick={() => setDate(shift(date, view, 1))}
                    >
                        <Icon name="chevron-right" small />
                    </button>
                    <button className="btn soft small" onClick={() => setDate(today())}>
                        Dzisiaj
                    </button>
                </div>
                <button
                    className="btn soft availability-button"
                    onClick={() => setPanel({ type: "availability" })}
                >
                    <Icon name="heart" small /> Wolne razem
                </button>
                <AddMenu
                    event={() => create(planning ? { ...newSlot(date, "2", 8, planning), repeat: 7 } : newSlot(date))}
                    university={() => setPanel({ type: "universities" })}
                />
                </div>
            </div>
            {planning && (
                <p className="plan-banner">
                    Układasz plan {calendars[planning]} Oliwusi. Wybierz godzinę zajęć.{" "}
                    <button className="btn soft small" onClick={() => setPlanning(null)}>
                        Zakończ układanie
                    </button>
                </p>
            )}
            <div className="calendar-surface">
                {view !== "day" && <div className="calendar-search-row"><button type="button" className="btn soft calendar-search-button" aria-label="Szukaj wydarzenia" title="Szukaj wydarzenia" aria-haspopup="dialog" onClick={() => setPanel({ type: "search" })}><Icon name="search" small /></button></div>}
                {view === "day" && (
                    <DayView {...{ date, events, all, edit, create, planning, highlight, setHighlight }} search={() => setPanel({ type: "search" })} />
                )}
                {view === "week" && <WeekView {...{ date, events, all, edit, openDay, create, planning, highlight }} />}
                {view === "month" && <MonthView {...{ date, events, edit, openDay }} pick={setDate} />}
            </div>
            <p role="status" className="state-line">
                {notice}
            </p>
            {panel?.type === "event" && (
                <EventDialog
                    slot={panel.slot}
                    entry={panel.entry}
                    semesterEnd={data.semesterEnd}
                    mutate={mutate}
                    close={() => setPanel(null)}
                    saved={(day, calendar) => {
                        setDate(day);
                        setNotice("Zaktualizowano kalendarz.");
                        setPanel(null);
                        if (calendar && source !== "all") setSource(calendar);
                    }}
                />
            )}
            {panel?.type === "availability" && (
                <Availability events={all} date={date} create={create} close={() => setPanel(null)} />
            )}
            {panel?.type === "universities" && (
                <Universities
                    data={data}
                    mutate={mutate}
                    close={() => setPanel(null)}
                    plan={(c) => {
                        setPlanning(c);
                        setSource(c);
                        setView("week");
                        setPanel(null);
                    }}
                />
            )}
            {panel?.type === "search" && (
                <EventSearch events={all} close={() => setPanel(null)} select={(entry) => {
                    openDay(entry.date);
                    if (source !== "all" && source !== entry.calendar) setSource(entry.calendar);
                    edit(entry);
                }} />
            )}
            {panel?.type === "account" && (
                <Dialog title={names[person]} busy={busy} onClose={() => setPanel(null)}>
                    {accountError && <p role="alert">{accountError}</p>}
                    <footer>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => void mutateSession({ action: "logout" }).catch((error: Error) => setAccountError(error.message))}
                        >
                            Wyloguj
                        </button>
                    </footer>
                </Dialog>
            )}
        </main>
    );
}
