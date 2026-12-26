import type { SceneSubtitle } from "./SceneTimeline";

let current: SceneSubtitle | null = null;
const listeners = new Set<(subtitle: SceneSubtitle | null) => void>();

export function setSceneSubtitle(next: SceneSubtitle | null): void {
    const same = current === next
        || (current !== null && next !== null && current.speaker === next.speaker && current.text === next.text);
    if (same) return;

    current = next;
    for (const listener of listeners) listener(current);
}

export function getSceneSubtitle(): SceneSubtitle | null {
    return current;
}

export function onSceneSubtitle(listener: (subtitle: SceneSubtitle | null) => void): () => void {
    listeners.add(listener);
    listener(current);
    return () => {
        listeners.delete(listener);
    };
}

export function clearSceneSubtitle(): void {
    setSceneSubtitle(null);
}
