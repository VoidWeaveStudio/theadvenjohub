import { useCallback, useState } from "react";
import type { TournamentEntryView, TournamentSummary } from "../../network/NetworkManager";

export function useTournamentState() {
    const [isTournamentBoardOpen, setIsTournamentBoardOpen] = useState(false);
    const [tournaments, setTournaments] = useState<TournamentSummary[]>([]);

    const [entriesById, setEntriesById] = useState<Record<string, TournamentEntryView[]>>({});

    const [pendingBuildShot, setPendingBuildShot] = useState<string | null>(null);

    const handleTournamentListResult = useCallback((list: TournamentSummary[]) => {
        setTournaments(list);
    }, []);

    const handleTournamentEntriesResult = useCallback(
        (data: { tournamentId: string; entries: TournamentEntryView[] }) => {
            setEntriesById((prev) => ({ ...prev, [data.tournamentId]: data.entries }));
        },
        []
    );

    return {
        isTournamentBoardOpen,
        setIsTournamentBoardOpen,
        tournaments,
        entriesById,
        pendingBuildShot,
        setPendingBuildShot,
        handleTournamentListResult,
        handleTournamentEntriesResult,
    };
}
