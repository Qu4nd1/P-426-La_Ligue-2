import { apiClient, findRecords } from "./api.js";
import { getTeams } from "./teams.js";

const dateFormat = new Intl.DateTimeFormat("fr-CH", {
  dateStyle: "medium",
});

export async function creerTournoi(tournoi, creationId) {
  const { data } = await findRecords("/tournois", { creationId });

  if (data.length) return data[0];

  const response = await apiClient.post("/tournois", {
    ...tournoi,
    creationId,
  });

  return response.data;
}

export const getTournois = () => apiClient.get("/tournois");

export const getTournoi = (id) =>
  apiClient.get(`/tournois/${encodeURIComponent(id)}`);

export function isTournamentDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const day = new Date(`${date}T00:00:00Z`);

  return Number.isFinite(day.getTime()) && day.toISOString().startsWith(date);
}

export function isRegistrationOpen(tournament) {
  return (
    isTournamentDate(tournament.date) &&
    Date.now() <= new Date(`${tournament.date}T23:59:59.999`).getTime()
  );
}

export function formatTournamentDate(date) {
  return isTournamentDate(date)
    ? dateFormat.format(new Date(`${date}T00:00:00`))
    : "À confirmer";
}

export function isTournamentFull(tournament, acceptedCount) {
  const capacity = Number(tournament.nbTeam);

  return (
    Number.isInteger(capacity) && capacity > 0 && acceptedCount >= capacity
  );
}

export async function creerMatchs(tournoi) {
  const { data: existants } = await findRecords("/matches", {
    tournamentId: tournoi.id,
  });

  if (existants.length) return;

  const { data: teams } = await getTeams({
    tournamentId: tournoi.id,
    status: "accepted",
  });

  const noms = teams.map((team) => team.name).sort(() => Math.random() - 0.5);

  for (let i = 0; i + 1 < noms.length; i += 2) {
    await apiClient.post("/matches", {
      tournamentId: tournoi.id,
      game: tournoi.game,
      round: 1,
      teams: [noms[i], noms[i + 1]],
      winner: null,
    });
  }
}

export const getMatchs = (tournamentId) =>
  findRecords("/matches", { tournamentId });

// Regroupe les matchs par tour
export function decouperTours(matchs, nbEquipes) {
  if (!Array.isArray(matchs) || !matchs.length) return [];

  const rounds = {};

  for (const match of matchs) {
    const round = match.round ?? 1;

    if (!rounds[round]) {
      rounds[round] = [];
    }

    rounds[round].push(match);
  }

  return Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b)
    .map((round) => rounds[round]);
}

export function determinerGagnant(match, score1, score2) {
  if (
    !Number.isInteger(score1) ||
    !Number.isInteger(score2) ||
    score1 < 0 ||
    score2 < 0
  ) {
    throw new Error("Les scores doivent être des entiers positifs.");
  }

  if (score1 === score2) {
    throw new Error("Un match ne peut pas se terminer par une égalité.");
  }

  return score1 > score2 ? match.teams[0] : match.teams[1];
}

// Enregistre le résultat d'un match
export async function enregistrerScoreMatch(
  tournoi,
  match,
  score1,
  score2,
  nbEquipes,
) {
  const winner = determinerGagnant(match, score1, score2);

  await apiClient.patch(`/matches/${encodeURIComponent(match.id)}`, {
    score1,
    score2,
    winner,
  });

  await createNextRound(tournoi);

  const { data } = await getMatchs(tournoi.id);

  return data;
}

export async function createNextRound(tournoi) {
  const { data: matchs } = await findRecords("/matches", {
    tournamentId: tournoi.id,
  });

  if (!matchs.length) return;

  const currentRound = Math.max(...matchs.map((match) => match.round ?? 1));

  const lastMatches = matchs.filter(
    (match) => (match.round ?? 1) === currentRound,
  );

  if (lastMatches.length < 2 || lastMatches.some((match) => !match.winner)) {
    return;
  }

  // Évite de créer plusieurs fois le même tour
  const nextRound = currentRound + 1;

  if (matchs.some((match) => (match.round ?? 1) === nextRound)) {
    return;
  }

  for (let i = 0; i + 1 < lastMatches.length; i += 2) {
    await apiClient.post("/matches", {
      tournamentId: tournoi.id,
      game: tournoi.game,
      round: nextRound,
      teams: [lastMatches[i].winner, lastMatches[i + 1].winner],
      winner: null,
    });
  }
}

export function calculerClassement(matchs) {
  const classement = {};

  for (const match of matchs) {
    const [team1, team2] = match.teams;

    for (const name of [team1, team2]) {
      if (!classement[name]) {
        classement[name] = {
          name,
          victoires: 0,
          defaites: 0,
          points: 0,
          plus: 0,
          moins: 0,
          diff: 0,
        };
      }
    }

    // Ignore les matchs non terminés
    if (!match.winner) continue;

    const a = classement[team1];
    const b = classement[team2];

    a.plus += match.score1;
    a.moins += match.score2;

    b.plus += match.score2;
    b.moins += match.score1;

    if (match.winner === team1) {
      a.victoires++;
      a.points += 3;
      b.defaites++;
    } else if (match.winner === team2) {
      b.victoires++;
      b.points += 3;
      a.defaites++;
    }
  }

  return Object.values(classement)
    .map((team) => ({
      ...team,
      diff: team.plus - team.moins,
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.diff - a.diff ||
        b.plus - a.plus ||
        a.name.localeCompare(b.name),
    );
}
export const deleteTournament = (id) =>
  apiClient.delete(`/tournois/${encodeURIComponent(id)}`);
