import { useId, useRef } from "react";
import { Icon } from "./CalendarViews";

export default function AddMenu({ event, university }: { event: () => void; university: () => void }) {
    const id = useId();
    const trigger = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLDivElement>(null);

    function choose(action: () => void) {
        menu.current?.hidePopover();
        trigger.current?.focus({ preventScroll: true });
        action();
    }

    return (
        <div className="header-actions">
            <button
                ref={trigger}
                type="button"
                className="btn soft add-event-button"
                popoverTarget={id}
                aria-controls={id}
                aria-label="Dodaj do kalendarza"
                title="Dodaj do kalendarza"
                onClick={(e) => {
                    const bounds = e.currentTarget.getBoundingClientRect();
                    const width = Math.min(284, document.documentElement.clientWidth - 24);
                    menu.current?.style.setProperty("left", Math.max(12, bounds.right - width) + "px");
                    menu.current?.style.setProperty("top", bounds.bottom + 8 + "px");
                }}
            >
                <Icon name="plus" small />
            </button>
            <div className="add-menu" id={id} ref={menu} popover="auto">
                <button className="add-menu-choice" type="button" onClick={() => choose(event)}>
                    <span className="add-choice-icon"><Icon name="calendar" /></span>
                    <span><strong>Dodaj wydarzenie</strong><small>Spotkanie, randka lub własny plan</small></span>
                </button>
                <button className="add-menu-choice" type="button" onClick={() => choose(university)}>
                    <span className="add-choice-icon university"><Icon name="book" /></span>
                    <span><strong>Dodaj plan uczelniany</strong><small>Uczelnie · import i układanie zajęć</small></span>
                </button>
            </div>
        </div>
    );
}
