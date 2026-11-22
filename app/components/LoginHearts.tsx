"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from "react";

const heartPath = "M20.8 4.6a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 7.9l.9.9L12 21l7.9-7.6.9-.9a5.6 5.6 0 0 0 0-7.9Z";
const variants = ["outline", "solid", "gloss", "dots", "inset", "stripes"] as const;
type Variant = (typeof variants)[number];
type Palette = "pink" | "violet";
type Burst = { id: number; x: number; y: number; palette: Palette };

// Wygląd jest stały podczas hydratacji; pozycje i fazy losujemy po zamontowaniu.
const hearts = Array.from({ length: 24 }, (_, index) => ({
    size: [26, 38, 46, 33, 52, 36][index % 6],
    variant: variants[index % variants.length],
    palette: (index % 4 < 2 ? "pink" : "violet") as Palette,
}));

function randomBetween(min: number, max: number) {
    return min + Math.random() * (max - min);
}

function randomizeLane(node: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    node.style.setProperty("--heart-x", `${randomBetween(3, 97).toFixed(5)}%`);
}

function HeartArtwork({ variant, palette, prefix }: { variant: Variant; palette: Palette; prefix: string }) {
    const fill = variant === "outline" ? "none" : variant === "solid" ? "currentColor" : `url(#${prefix}-${palette}-${variant})`;
    return (
        <svg className="login-heart-shape" viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={variant === "outline" ? 1.7 : 0.8} strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d={heartPath} />
            {variant === "gloss" && (
                <>
                    <path className="login-heart-glint" d="M5.3 9.6c-1.1-2 .5-4.1 2.5-3.9" fill="none" stroke="white" strokeWidth={1.25} opacity={0.8} />
                    <ellipse className="login-heart-glint" cx="16.6" cy="6.5" rx="1.5" ry="0.65" transform="rotate(28 16.6 6.5)" fill="white" stroke="none" opacity={0.55} />
                </>
            )}
            {variant === "inset" && (
                <g clipPath={`url(#${prefix}-clip)`} fill="none" strokeWidth={2}>
                    <path d={heartPath} transform="translate(.65 .9)" stroke="#7133C7" opacity={0.35} />
                    <path d={heartPath} transform="translate(-.65 -.8)" stroke="white" opacity={0.8} />
                </g>
            )}
        </svg>
    );
}

export default function LoginHearts() {
    const prefix = useId().replace(/:/g, "");
    const layerRef = useRef<HTMLDivElement>(null);
    const [bursts, setBursts] = useState<Burst[]>([]);
    const [popped, setPopped] = useState<Set<number>>(new Set());
    const poppedRef = useRef(new Set<number>());
    const nextId = useRef(0);
    const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

    useEffect(() => {
        const layer = layerRef.current;
        if (!layer) return;
        const { width, height } = layer.getBoundingClientRect();
        const placed: { x: number; y: number }[] = [];
        layer.querySelectorAll<HTMLElement>(".login-heart").forEach((node) => {
            let point = { x: 0, y: 0 };
            // Unikamy ciasnych skupisk, ale nie dzielimy ekranu na rzędy ani kolumny.
            for (let attempt = 0; attempt < 30; attempt++) {
                point = { x: randomBetween(3, 97), y: randomBetween(5, 95) };
                if (placed.every((other) => Math.hypot((point.x - other.x) * width / 100, (point.y - other.y) * height / 100) > 70)) break;
            }
            placed.push(point);
            const duration = randomBetween(28, 46);
            const progress = (1 - point.y / 100) * height / (height + 80);
            node.style.setProperty("--heart-x", `${point.x.toFixed(5)}%`);
            node.style.setProperty("--heart-rest-y", `${point.y.toFixed(5)}%`);
            node.style.setProperty("--heart-duration", `${duration.toFixed(5)}s`);
            node.style.setProperty("--heart-delay", `${(-progress * duration).toFixed(5)}s`);
        });
        layer.dataset.positioned = "true";
    }, []);

    useEffect(() => {
        const pending = timers.current;
        return () => pending.forEach(clearTimeout);
    }, []);

    useEffect(() => {
        const layer = layerRef.current;
        if (!layer) return;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const mouseInput = window.matchMedia("(hover: hover) and (pointer: fine)");
        const floating = Array.from(layer.querySelectorAll<HTMLElement>(".login-heart")).map((node, index) => ({
            node,
            repel: node.querySelector<HTMLElement>(".login-heart-repel")!,
            shape: node.querySelector<SVGSVGElement>(".login-heart-shape")!,
            x: 0,
            y: 0,
            directionX: index % 2 ? 1 : -1,
            directionY: 0,
        }));
        let pointer: { x: number; y: number } | null = null;
        let frame = 0;
        let previousTime = 0;

        function enabled() {
            return mouseInput.matches && !reducedMotion.matches && !document.hidden;
        }

        function reset() {
            cancelAnimationFrame(frame);
            frame = 0;
            previousTime = 0;
            pointer = null;
            floating.forEach((heart) => {
                heart.x = heart.y = 0;
                heart.repel.style.removeProperty("transform");
            });
        }

        function animate(time: number) {
            frame = 0;
            if (!enabled()) { reset(); return; }
            const elapsed = Math.min(previousTime ? time - previousTime : 16, 50);
            previousTime = time;
            const easing = 1 - Math.exp(-elapsed / 160);
            // Najpierw odczytujemy wszystkie pozycje, potem zmieniamy transformacje.
            const boxes = floating.map((heart) => heart.shape.getBoundingClientRect());
            let returning = false;
            floating.forEach((heart, index) => {
                const box = boxes[index];
                let targetX = 0, targetY = 0;
                if (pointer && box.width && heart.node.dataset.popped !== "true") {
                    const dx = box.left + box.width / 2 - pointer.x;
                    const dy = box.top + box.height / 2 - pointer.y;
                    const distance = Math.hypot(dx, dy);
                    if (distance < 170) {
                        if (distance > 1) {
                            heart.directionX = dx / distance;
                            heart.directionY = dy / distance;
                        }
                        const push = 96 * (1 - distance / 170) ** 2;
                        targetX = heart.directionX * push;
                        targetY = heart.directionY * push;
                    }
                }
                heart.x += (targetX - heart.x) * easing;
                heart.y += (targetY - heart.y) * easing;
                if (Math.hypot(heart.x, heart.y) < 0.1 && !targetX && !targetY) heart.x = heart.y = 0;
                else returning = true;
                heart.repel.style.transform = `translate3d(${heart.x.toFixed(2)}px, ${heart.y.toFixed(2)}px, 0)`;
            });
            if (pointer || returning) frame = requestAnimationFrame(animate);
            else previousTime = 0;
        }

        function start() {
            if (!frame && enabled()) frame = requestAnimationFrame(animate);
        }

        function release() {
            pointer = null;
            start();
        }

        function move(event: PointerEvent) {
            if (event.pointerType !== "mouse" || !enabled()) { release(); return; }
            pointer = { x: event.clientX, y: event.clientY };
            start();
        }

        function visibility() {
            if (document.hidden) reset();
        }

        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("blur", release);
        document.documentElement.addEventListener("pointerleave", release);
        document.addEventListener("visibilitychange", visibility);
        reducedMotion.addEventListener("change", reset);
        mouseInput.addEventListener("change", reset);
        return () => {
            reset();
            window.removeEventListener("pointermove", move);
            window.removeEventListener("blur", release);
            document.documentElement.removeEventListener("pointerleave", release);
            document.removeEventListener("visibilitychange", visibility);
            reducedMotion.removeEventListener("change", reset);
            mouseInput.removeEventListener("change", reset);
        };
    }, []);

    function later(callback: () => void, delay: number) {
        const timer = setTimeout(() => {
            timers.current.delete(timer);
            callback();
        }, delay);
        timers.current.add(timer);
    }

    function removeBurst(id: number) {
        setBursts((current) => current.some((burst) => burst.id === id) ? current.filter((burst) => burst.id !== id) : current);
    }

    function popHeart(index: number, event: MouseEvent<HTMLSpanElement>) {
        if (poppedRef.current.has(index) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        event.stopPropagation();
        const id = ++nextId.current;
        poppedRef.current.add(index);
        setPopped(new Set(poppedRef.current));
        setBursts((current) => [...current.slice(-5), { id, x: event.clientX, y: event.clientY, palette: hearts[index].palette }]);
        later(() => removeBurst(id), 1250);
        later(() => {
            const node = layerRef.current?.querySelectorAll<HTMLElement>(".login-heart")[index];
            if (node) randomizeLane(node);
            poppedRef.current.delete(index);
            setPopped(new Set(poppedRef.current));
        }, 1600);
    }

    return (
        <div className="login-hearts" aria-hidden="true" ref={layerRef}>
            <svg className="login-heart-defs" width="0" height="0" focusable="false">
                <defs>
                    <clipPath id={`${prefix}-clip`}><path d={heartPath} /></clipPath>
                    {(["pink", "violet"] as const).map((palette) => {
                        const light = palette === "pink" ? "#FFE4F3" : "#E9D5FF";
                        const mid = palette === "pink" ? "#FF8AC2" : "#A977F2";
                        const dark = palette === "pink" ? "#D33B8F" : "#7133C7";
                        return (
                            <g key={palette}>
                                <linearGradient id={`${prefix}-${palette}-gloss`} x1="15%" y1="0%" x2="80%" y2="100%">
                                    <stop offset="0%" stopColor="white" />
                                    <stop offset="28%" stopColor={light} />
                                    <stop offset="58%" stopColor={mid} />
                                    <stop offset="100%" stopColor={dark} />
                                </linearGradient>
                                <linearGradient id={`${prefix}-${palette}-inset`} x1="10%" y1="0%" x2="90%" y2="100%">
                                    <stop offset="0%" stopColor={mid} />
                                    <stop offset="70%" stopColor={light} />
                                    <stop offset="100%" stopColor="#F9EDFF" />
                                </linearGradient>
                                <pattern id={`${prefix}-${palette}-dots`} width="4" height="4" patternUnits="userSpaceOnUse">
                                    <rect width="4" height="4" fill={light} />
                                    <circle cx="1" cy="1" r="0.65" fill={dark} opacity={0.6} />
                                </pattern>
                                <pattern id={`${prefix}-${palette}-stripes`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
                                    <rect width="5" height="5" fill={light} />
                                    <rect width="2" height="5" fill={mid} />
                                </pattern>
                            </g>
                        );
                    })}
                </defs>
            </svg>
            {hearts.map((heart, index) => (
                <span
                    className="login-heart"
                    data-variant={heart.variant}
                    data-palette={heart.palette}
                    data-popped={popped.has(index)}
                    key={index}
                    title="Kliknij, aby rozsypać serduszka"
                    onClick={(event) => popHeart(index, event)}
                    onAnimationIteration={(event) => {
                        if (event.animationName === "login-heart-rise") randomizeLane(event.currentTarget);
                    }}
                    style={{
                        "--heart-x": "50%",
                        "--heart-size": `${heart.size}px`,
                        "--heart-duration": "36s",
                        "--heart-delay": "0s",
                        "--heart-sway": `${[4.4, 5.7, 6][index % 3]}s`,
                        "--heart-rest-y": "50%",
                    } as CSSProperties}
                >
                    <span className="login-heart-repel">
                        <span className="login-heart-sway">
                            <HeartArtwork variant={heart.variant} palette={heart.palette} prefix={prefix} />
                        </span>
                    </span>
                </span>
            ))}
            {bursts.map((burst) => (
                <span className="login-heart-burst" key={burst.id} style={{ left: burst.x, top: burst.y }} onAnimationEnd={() => removeBurst(burst.id)}>
                    {Array.from({ length: 12 }, (_, index) => (
                        <svg
                            className="login-heart-particle"
                            key={index}
                            data-palette={index % 2 ? "violet" : burst.palette}
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            focusable="false"
                            style={{
                                "--particle-x": `${(index - 5.5) * 22}px`,
                                "--particle-y": `${-65 - index % 4 * 24}px`,
                                "--particle-rotation": `${(index - 5.5) * 18}deg`,
                                "--particle-size": `${10 + index % 3 * 3}px`,
                            } as CSSProperties}
                        >
                            <path d={heartPath} />
                        </svg>
                    ))}
                </span>
            ))}
        </div>
    );
}
