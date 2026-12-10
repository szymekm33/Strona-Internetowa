import { useState, type CSSProperties } from "react";
import {
    addDays,
    clock,
    displayDate,
    forDate,
    freeTimes,
    hourRange,
    names,
    newSlot,
    positions,
    today,
    tones,
    weekOf,
} from "./calendar";
import type { Calendar, Entry, Slot } from "./calendar";

export function Icon({ name, small = false }: { name: string; small?: boolean }) {
    return (
        <svg className={"icon" + (small ? " sm" : "")} viewBox="0 0 24 24" aria-hidden="true">
            <use href={"/calendar-icons.svg?v=13#i-" + name} />
        </svg>
    );
}
type ViewProps = { date: string; events: Entry[]; edit: (e: Entry) => void };
const hourHeight = 64;
const weekdays = ["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Nd"];

function freeSlot(date: string, start: number, end: number): Slot {
    return { ...newSlot(date), start: clock(start), end: clock(Math.min(end, 1439)) };
}

function FreeDecorations() {
    return (
        <>
            <svg className="free-bear" viewBox="45 35 225 225" aria-hidden="true">
                <image width="310" height="304" href="/calendar-free-bear.png" />
            </svg>
            <svg className="free-crown" viewBox="48 30 178 154" aria-hidden="true">
                <image width="281" height="202" href="/calendar-free-crown.png" />
            </svg>
        </>
    );
}

function FreeBands({ intervals, first, onChoose }: {
    intervals: ReturnType<typeof freeTimes>;
    first: number;
    onChoose?: (start: number, end: number) => void;
}) {
    return intervals.map(({ start, end }) => (
        <div
            className={"free-band" + (end - start < 45 ? " compact" : "")}
            key={start}
            style={{ top: (start / 60 - first) * hourHeight + 3, height: (end - start) / 60 * hourHeight - 6 }}
        >
            {onChoose ? (
                <button className="free-copy" type="button" onClick={() => onChoose(start, end)}>
                    Wolne razem ♡<small>{clock(start)}–{clock(end)}</small>
                </button>
            ) : (
                <span className="free-copy">Wolne razem ♡<small>{clock(start)}–{clock(end)}</small></span>
            )}
            <FreeDecorations />
        </div>
    ));
}
function accent(e: Entry): CSSProperties {
    return e.color
        ? { borderLeftColor: e.color, background: "color-mix(in srgb, " + e.color + " 24%, white)" }
        : {};
}
function name(e: Entry) {
    return (e.important ? "★ " : "") + e.title;
}
function Mini({ event, edit }: { event: Entry; edit: ViewProps["edit"] }) {
    return (
        <button
            type="button"
            className={"month-mini " + tones[event.person]}
            style={accent(event)}
            onClick={() => edit(event)}
            title={event.title}
        >
            {name(event)}
        </button>
    );
}
function Blocks({
    date,
    events,
    edit,
    first,
    week = false,
}: ViewProps & { first: number; week?: boolean }) {
    return positions(events, date).map(({ event, start, end, left, width }) => {
        const height = (end - start) / 60 * hourHeight - (week ? 1 : 3);
        const time = (
            <small className="event-time">
                {!week && <Icon name={event.calendar === "plans" ? "calendar" : event.calendar === "dates" ? "star" : "book"} small />}
                {clock(start)}
                <span className={week ? "week-end" : ""}>–{clock(end)}</span>
            </small>
        );
        return (
            <button
                key={event.id}
                type="button"
                className={
                    (week ? "week-event week-timed " : "day-event ") + tones[event.person] +
                    (width < 100 ? " in-lane" : "") + (height < 31 ? " micro" : "")
                }
                style={{
                    top: (start / 60 - first) * hourHeight + (week ? 0 : 1),
                    height: Math.max(2, height),
                    left: week ? left + "%" : `calc(${left}% + 4px)`,
                    width: week ? width + "%" : `calc(${width}% - 8px)`,
                    ...accent(event),
                }}
                aria-label={event.title + ", " + names[event.person] + ", " + event.start + "–" + event.end}
                title={event.title + " · " + event.start + "–" + event.end}
                onClick={() => edit(event)}
            >
                {week && time}
                <strong>{name(event)}</strong>
                {!week && time}
            </button>
        );
    });
}
export function DayView({
    date,
    events,
    all,
    edit,
    create,
    planning,
    highlight,
    setHighlight,
    search,
}: ViewProps & {
    all: Entry[];
    create: (slot: Slot) => void;
    planning: Calendar | null;
    highlight: boolean;
    setHighlight: (v: boolean) => void;
    search: () => void;
}) {
    const hours = hourRange(all, [date]);
    const free = freeTimes(all, date, hours[0] * 60, (hours.at(-1)! + 1) * 60, 30);
    const longest = [...free]
        .sort((a, b) => b.end - b.start - (a.end - a.start))
        .slice(0, 3)
        .sort((a, b) => a.start - b.start);
    const allDay = forDate(events, date).filter((e) => e.allDay);
    return (
        <>
            <div className="day-tools">
                <label>
                    <input
                        type="checkbox"
                        checked={highlight}
                        onChange={(e) => setHighlight(e.target.checked)}
                    />{" "}
                    Pokaż wolne razem
                </label>
                <div className="free-slot-list">
                    <button type="button" className="btn soft calendar-search-button" aria-label="Szukaj wydarzenia" title="Szukaj wydarzenia" aria-haspopup="dialog" onClick={search}><Icon name="search" small /></button>
                    {highlight && longest.map(({ start, end }) => (
                        <button
                            type="button"
                            className="free-chip"
                            key={start}
                            aria-label={`Dodaj wspólne wydarzenie, wolne od ${clock(start)} do ${clock(end)}`}
                            onClick={() => create(freeSlot(date, start, end))}
                        >
                            {clock(start)}–{clock(end)}
                        </button>
                    ))}
                    {highlight && !longest.length && <span className="state-line">Brak wspólnego wolnego od 30 min</span>}
                </div>
            </div>
            <section aria-label="Widok dnia" className="calendar-day">
                <div className="day-heading">
                    <div className="hours">Godz.</div>
                    <div className="person szymek">Szymek</div>
                    <div className="person oliwusia">Oliwusia</div>
                </div>
                {allDay.length > 0 && (
                    <div className="all-day-row">
                        <small>Cały dzień</small>
                        {(["1", "2", "1,2"] as const).map((person) => {
                            const items = allDay.filter((e) => e.person === person);
                            if (person === "1,2" && !items.length) return null;
                            return (
                                <div key={person} className={"all-day-entries " + tones[person]}>
                                    {items.map((e) => <Mini key={e.id} event={e} edit={edit} />)}
                                </div>
                            );
                        })}
                    </div>
                )}
                <div className="day-body">
                    {hours.map((hour) => (
                        <div key={hour} className="hour-row">
                            <time className="hour-label">{clock(hour * 60)}</time>
                            {(["1", "2"] as const).map((person) => (
                                <button
                                    key={person}
                                    className="hour-slot"
                                    disabled={!!planning && person === "1"}
                                    aria-label={
                                        "Dodaj wydarzenie, " + names[person] + ", " + clock(hour * 60)
                                    }
                                    aria-haspopup="dialog"
                                    onClick={() =>
                                        create({
                                            ...newSlot(date, person, hour, planning ?? "plans"),
                                            repeat: planning ? 7 : 0,
                                        })
                                    }
                                >
                                    <Icon name="plus" small />
                                </button>
                            ))}
                        </div>
                    ))}
                    <div className="day-overlay">
                        {highlight && <FreeBands intervals={free} first={hours[0]} />}
                        <Blocks date={date} events={events} edit={edit} first={hours[0]} />
                    </div>
                </div>
            </section>
            {!forDate(events, date).length && (
                <p className="day-empty-note">Brak wydarzeń w wybranych kalendarzach.</p>
            )}
        </>
    );
}
export function WeekView({
    date,
    events,
    all,
    edit,
    openDay,
    create,
    planning,
    highlight,
}: ViewProps & {
    all: Entry[];
    openDay: (s: string) => void;
    create: (s: Slot) => void;
    planning: Calendar | null;
    highlight: boolean;
}) {
    const days = weekOf(date);
    const hours = hourRange(all, days);
    const [expanded, setExpanded] = useState<string | null>(null);
    return (
        <div className="week-scroll">
            <div className="week-board timed-week">
                <div className="week-axis">
                    <div className="week-axis-head">Godz.</div>
                    {hours.map((h) => (
                        <div key={h}>{clock(h * 60)}</div>
                    ))}
                </div>
                {days.map((d, index) => (
                    <article className={"week-day" + (d === today() ? " is-today" : "") + (expanded === d ? " expanded" : "")} key={d}>
                        <div className="week-heading">
                            <button
                                type="button"
                                className="week-head"
                                onClick={() => openDay(d)}
                                aria-label={"Otwórz dzień, " + displayDate(d)}
                            >
                                <span className="week-name">{weekdays[index]}</span>
                                <strong className="week-num">{Number(d.slice(8))}</strong>
                            </button>
                            <button
                                type="button"
                                className="week-people"
                                aria-label={"Pokaż pełne imiona, " + displayDate(d)}
                                aria-expanded={expanded === d}
                                onClick={() => setExpanded(expanded === d ? null : d)}
                            >
                                <span><b>Szymek</b></span>
                                <span><b>Oliwusia</b></span>
                            </button>
                            <div className="week-all-day">
                                {forDate(events, d)
                                    .filter((e) => e.allDay)
                                    .map((e) => (
                                        <Mini key={e.id} event={e} edit={edit} />
                                    ))}
                            </div>
                        </div>
                        <div className="week-hours" style={{ height: hours.length * hourHeight }}>
                            <div className="week-slots">
                                {hours.map((h) =>
                                    (["1", "2"] as const).map((person) => (
                                        <button
                                            key={h + person}
                                            disabled={!!planning && person === "1"}
                                            aria-label={
                                                "Dodaj wydarzenie, " +
                                                d +
                                                ", " +
                                                names[person] +
                                                ", " +
                                                clock(h * 60)
                                            }
                                            onClick={() =>
                                                create({
                                                    ...newSlot(d, person, h, planning ?? "plans"),
                                                    repeat: planning ? 7 : 0,
                                                })
                                            }
                                        >
                                            <Icon name="plus" small />
                                        </button>
                                    )),
                                )}
                            </div>
                            {highlight && (
                                <FreeBands
                                    intervals={freeTimes(all, d, hours[0] * 60, (hours.at(-1)! + 1) * 60, 60)}
                                    first={hours[0]}
                                    onChoose={(start, end) => create(freeSlot(d, start, end))}
                                />
                            )}
                            <Blocks date={d} events={events} edit={edit} first={hours[0]} week />
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}
export function MonthView({
    date,
    events,
    edit,
    pick,
    openDay,
}: ViewProps & { pick: (s: string) => void; openDay: (s: string) => void }) {
    const first = date.slice(0, 7) + "-01";
    const start = weekOf(first)[0];
    const end = weekOf(addDays(addDays(first, 32).slice(0, 7) + "-01", -1))[6];
    const days: string[] = [];
    for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
    const agenda = forDate(events, date);
    return (
        <>
            <div className="month-weekdays">
                {weekdays.map((d) => (
                    <div key={d}>{d}</div>
                ))}
            </div>
            <div className="month-grid">
                {days.map((d) => {
                    const items = forDate(events, d);
                    const important = items.find((e) => e.important);
                    const special = important ?? items.find((e) => e.calendar === "dates");
                    return (
                        <button
                            className={
                                "month-cell" +
                                (d.slice(0, 7) !== date.slice(0, 7) ? " other" : "") +
                                (important ? " priority" : "") +
                                (d === today() ? " today" : "")
                            }
                            key={d}
                            aria-label={displayDate(d) + ", wydarzenia: " + items.length}
                            aria-pressed={d === date}
                            onClick={() => pick(d)}
                        >
                            <span className="month-cell-head">
                                <strong>{Number(d.slice(8))}</strong>
                                {important && <Icon name="star" small />}
                            </span>
                            <span className="month-counts">
                                {(["1", "2", "1,2"] as const).map((person) => {
                                    const n = items.filter((e) => e.person === person).length;
                                    return (
                                        n > 0 && (
                                            <span
                                                key={person}
                                                className={"month-mini " + tones[person]}
                                                title={names[person]}
                                            >
                                                {names[person][0]} {n}
                                            </span>
                                        )
                                    );
                                })}
                            </span>
                            {special && <span className="month-priority-label">{special.title}</span>}
                        </button>
                    );
                })}
            </div>
            <section className="month-agenda">
                <div className="agenda-head">
                    <h2>{displayDate(date)}</h2>
                    <button className="btn soft small" onClick={() => openDay(date)}>
                        Otwórz dzień
                    </button>
                </div>
                {agenda.length ? (
                    <div className="agenda-items">
                        {agenda.map((e) => (
                            <button
                                key={e.id}
                                className={"week-event " + tones[e.person]}
                                style={accent(e)}
                                onClick={() => edit(e)}
                            >
                                <small>
                                    {e.allDay ? "Cały dzień" : e.start + "–" + e.end} · {names[e.person]}
                                </small>
                                <strong>{name(e)}</strong>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p>Brak wydarzeń na wybraną datę.</p>
                )}
            </section>
        </>
    );
}
