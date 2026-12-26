import type { ShowcaseActor } from "../actors/ShowcaseActor";
import type { SceneTimeline } from "./SceneTimeline";

export interface DirectedActor {
    id: string;
    actor: ShowcaseActor;
}

export interface DirectedScene {
    timeline: SceneTimeline;
    actors(): DirectedActor[];
}

export function asDirectedScene(location: unknown): DirectedScene | null {
    const candidate = location as { getDirectedScene?: () => DirectedScene | null } | null;
    if (!candidate || typeof candidate.getDirectedScene !== "function") return null;
    return candidate.getDirectedScene();
}
