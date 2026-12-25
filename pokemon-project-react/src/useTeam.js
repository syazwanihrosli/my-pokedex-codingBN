import { useEffect, useState } from "react";

const STORAGE_KEY = "pokedex.team.v1";
const OLD_STORAGE_KEY = "pokedex_team_ids";
const CAPTAIN_KEY = "pokedex_captain_id";
export const MAX_TEAM_SIZE = 6;

function normalizeTeamIds(ids) {
  if (!Array.isArray(ids)) return [];
  const unique = [];
  for (const rawId of ids) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) continue;
    if (!unique.includes(id)) {
      unique.push(id);
    }
    if (unique.length === MAX_TEAM_SIZE) break;
  }
  return unique;
}

function readSavedTeam() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(OLD_STORAGE_KEY);
    if (!raw) return [];
    return normalizeTeamIds(JSON.parse(raw));
  } catch {
    return [];
  }
}

function readSavedCaptain(validTeamIds) {
  try {
    const raw = window.localStorage.getItem(CAPTAIN_KEY);
    if (!raw) return null;
    const id = Number(raw);
    return Number.isInteger(id) && validTeamIds.includes(id) ? id : null;
  } catch {
    return null;
  }
}

export default function useTeam() {
  const [initialState] = useState(() => {
    const savedTeam = readSavedTeam();
    const savedCaptain = readSavedCaptain(savedTeam);
    return { savedTeam, savedCaptain };
  });

  const [teamIds, setTeamIds] = useState(initialState.savedTeam);
  const [captainId, setCaptainId] = useState(initialState.savedCaptain);
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(normalizeTeamIds(teamIds))
      );
    } catch {
      // Ignore storage errors
    }
  }, [teamIds]);

  useEffect(() => {
    try {
      if (captainId === null) {
        window.localStorage.removeItem(CAPTAIN_KEY);
      } else {
        window.localStorage.setItem(CAPTAIN_KEY, String(captainId));
      }
    } catch {
      // Ignore storage errors
    }
  }, [captainId]);

  useEffect(() => {
    if (captainId !== null && !teamIds.includes(captainId)) {
      setCaptainId(null);
    }
  }, [teamIds, captainId]);

  function makeCaptain(id) {
    if (pendingId !== null) return;
    const numericId = Number(id);
    if (teamIds.includes(numericId)) {
      setCaptainId(numericId);
    }
  }

  function toggleMember(id) {
    if (pendingId !== null) return;

    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return;

    if (teamIds.includes(numericId)) {
      setTeamIds((current) => current.filter((memberId) => memberId !== numericId));
      if (captainId === numericId) {
        setCaptainId(null);
      }
      return;
    }

    if (teamIds.length < MAX_TEAM_SIZE) {
      setTeamIds((current) => [...current, numericId]);
      return;
    }

    setPendingId(numericId);
  }

  function confirmReplacement(oldId) {
    if (pendingId === null) return;

    const targetOldId = Number(oldId);
    const slotIndex = teamIds.indexOf(targetOldId);
    if (slotIndex === -1) return;

    const next = teamIds.map((memberId, idx) =>
      idx === slotIndex ? pendingId : memberId
    );

    setTeamIds(normalizeTeamIds(next));
    if (captainId === targetOldId) {
      setCaptainId(null);
    }
    setPendingId(null);
  }

  function cancelReplacement() {
    setPendingId(null);
  }

  function clearTeam() {
    if (pendingId !== null) return;
    if (!window.confirm("Clear your whole team?")) return;
    setTeamIds([]);
    setCaptainId(null);
  }

  return {
    teamIds,
    captainId,
    pendingId,
    isReplacing: pendingId !== null,
    makeCaptain,
    toggleMember,
    confirmReplacement,
    cancelReplacement,
    clearTeam,
  };
}