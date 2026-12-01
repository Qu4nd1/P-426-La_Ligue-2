<script setup>
import { computed, onMounted, ref } from "vue";
import { getTournois } from "../services/tournoi.js";
import { apiClient } from "../services/api.js";

const tournaments = ref([]);
const matches = ref([]);
const predictions = ref([]);

const nickname = ref("");
const selectedTournament = ref("all");

const loading = ref(true);
const error = ref("");
const success = ref("");
const action = ref("");

const browserId = ref("");

const finishedMatches = computed(() =>
  matches.value.filter(
    (match) =>
      match.winner && match.score1 !== undefined && match.score2 !== undefined,
  ),
);

const availableMatches = computed(() =>
  matches.value.filter((match) => !match.winner),
);

const filteredMatches = computed(() => {
  return matches.value.filter((match) => {
    return (
      selectedTournament.value === "all" ||
      match.tournamentId === selectedTournament.value
    );
  });
});

const playerPredictions = computed(() =>
  predictions.value.filter(
    (prediction) =>
      prediction.nickname.toLowerCase() === nickname.value.trim().toLowerCase(),
  ),
);

const leaderboard = computed(() => {
  const players = {};

  predictions.value.forEach((prediction) => {
    const name = prediction.nickname.trim();

    if (!name) return;

    if (!players[name]) {
      players[name] = {
        nickname: name,
        predictions: 0,
        correct: 0,
        points: 0,
      };
    }

    players[name].predictions++;

    const match = matches.value.find((item) => item.id === prediction.matchId);

    if (match?.winner && match.winner === prediction.team) {
      players[name].correct++;
      players[name].points += 3;
    }
  });

  return Object.values(players).sort(
    (a, b) =>
      b.points - a.points ||
      b.correct - a.correct ||
      b.predictions - a.predictions,
  );
});

function hasPredicted(matchId) {
  const name = nickname.value.trim().toLowerCase();

  if (!name) return false;

  return predictions.value.some(
    (prediction) =>
      prediction.matchId === matchId &&
      prediction.nickname.toLowerCase() === name,
  );
}

function getPlayerPrediction(matchId) {
  const name = nickname.value.trim().toLowerCase();

  return predictions.value.find(
    (prediction) =>
      prediction.matchId === matchId &&
      prediction.nickname.toLowerCase() === name,
  );
}

function getTournamentName(tournamentId) {
  return (
    tournaments.value.find((tournament) => tournament.id === tournamentId)
      ?.name || "Tournoi inconnu"
  );
}

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const [tournamentResponse, matchResponse, predictionResponse] =
      await Promise.all([
        getTournois(),
        apiClient.get("/matches"),
        apiClient.get("/predictions"),
      ]);

    tournaments.value = tournamentResponse.data;
    matches.value = matchResponse.data;
    predictions.value = predictionResponse.data;
  } catch {
    error.value = "Impossible de charger les pronostics.";
  } finally {
    loading.value = false;
  }
}

async function submitPrediction(match, team) {
  error.value = "";
  success.value = "";

  const name = nickname.value.trim();

  if (!name) {
    error.value = "Veuillez renseigner votre pseudo.";
    return;
  }

  if (hasPredicted(match.id)) {
    error.value = "Vous avez déjà pronostiqué ce match.";
    return;
  }

  if (match.winner) {
    error.value = "Ce match est déjà terminé.";
    return;
  }

  action.value = match.id;

  try {
    const prediction = {
      matchId: match.id,
      tournamentId: match.tournamentId,
      browserId: browserId.value,
      nickname: name,
      team,
    };

    const response = await api.post("/predictions", prediction);

    predictions.value.push(response.data);

    success.value = `Pronostic enregistré : ${team} !`;
  } catch {
    error.value = "Impossible d'enregistrer votre pronostic.";
  } finally {
    action.value = "";
  }
}

onMounted(() => {
  let storedId = localStorage.getItem("predictionBrowserId");

  if (!storedId) {
    storedId = crypto.randomUUID();
    localStorage.setItem("predictionBrowserId", storedId);
  }

  browserId.value = storedId;

  loadData();
});
</script>

<template>
  <main class="predictions-page">
    <header class="page-header">
      <span class="eyebrow">ESPORT LEAGUE</span>
      <h1>Pronostics</h1>
      <p>
        Pronostique les résultats des matchs et grimpe dans le classement des
        meilleurs pronostiqueurs !
      </p>
    </header>

    <section class="nickname-section">
      <label for="nickname">Ton pseudo</label>
      <input
        id="nickname"
        v-model.trim="nickname"
        type="text"
        maxlength="40"
        placeholder="Entre ton pseudo..."
      />
      <p>Tes pronostics seront associés à ce pseudo.</p>
    </section>

    <p v-if="loading" class="message">Chargement...</p>

    <template v-else>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="success" class="success" role="status">{{ success }}</p>

      <section class="tournament-section">
        <div class="section-heading">
          <h2>Les matchs</h2>

          <select v-model="selectedTournament">
            <option value="all">Tous les tournois</option>
            <option
              v-for="tournament in tournaments"
              :key="tournament.id"
              :value="tournament.id"
            >
              {{ tournament.name }}
            </option>
          </select>
        </div>

        <div v-if="filteredMatches.length === 0" class="empty">
          Aucun match disponible.
        </div>

        <div v-else class="matches-grid">
          <article
            v-for="match in filteredMatches"
            :key="match.id"
            class="match-card"
          >
            <div class="match-header">
              <span>{{ getTournamentName(match.tournamentId) }}</span>

              <span :class="match.winner ? 'finished' : 'upcoming'">
                {{ match.winner ? "Terminé" : "À venir" }}
              </span>
            </div>

            <div class="match-content">
              <div class="team">
                <strong>{{ match.teams[0] }}</strong>
                <span v-if="match.score1 !== undefined">
                  {{ match.score1 }}
                </span>
              </div>

              <span class="versus">VS</span>

              <div class="team">
                <strong>{{ match.teams[1] }}</strong>
                <span v-if="match.score2 !== undefined">
                  {{ match.score2 }}
                </span>
              </div>
            </div>

            <template v-if="match.winner">
              <p class="match-result">
                Vainqueur : <strong>{{ match.winner }}</strong>
              </p>

              <p v-if="getPlayerPrediction(match.id)" class="prediction-result">
                {{
                  getPlayerPrediction(match.id).team === match.winner
                    ? "✓ Bon pronostic (+3 points)"
                    : "✗ Mauvais pronostic"
                }}
              </p>
            </template>

            <template v-else>
              <div class="prediction-actions">
                <p>Qui va gagner ?</p>

                <div class="team-buttons">
                  <button
                    v-for="team in match.teams"
                    :key="team"
                    type="button"
                    :disabled="
                      !nickname.trim() || hasPredicted(match.id) || !!action
                    "
                    :class="{
                      selected: getPlayerPrediction(match.id)?.team === team,
                    }"
                    @click="submitPrediction(match, team)"
                  >
                    {{ team }}
                  </button>
                </div>

                <p v-if="hasPredicted(match.id)" class="already-predicted">
                  Ton pronostic :
                  <strong>{{ getPlayerPrediction(match.id)?.team }}</strong>
                </p>
              </div>
            </template>
          </article>
        </div>
      </section>

      <section class="leaderboard-section">
        <div class="section-heading">
          <div>
            <h2>Classement des pronostiqueurs</h2>
            <p>Les meilleurs pronostiqueurs de la plateforme.</p>
          </div>
        </div>

        <div v-if="leaderboard.length === 0" class="empty">
          Aucun pronostic enregistré pour le moment.
        </div>

        <div v-else class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Position</th>
                <th>Pseudo</th>
                <th>Pronostics</th>
                <th>Réussis</th>
                <th>Points</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="(player, index) in leaderboard"
                :key="player.nickname"
                :class="{
                  'current-player':
                    player.nickname.toLowerCase() ===
                    nickname.trim().toLowerCase(),
                }"
              >
                <td>
                  <strong>#{{ index + 1 }}</strong>
                </td>
                <td>{{ player.nickname }}</td>
                <td>{{ player.predictions }}</td>
                <td>{{ player.correct }}</td>
                <td class="points">{{ player.points }} pts</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </main>
</template>

<style scoped>
.predictions-page {
  width: min(1100px, calc(100% - 40px));
  margin: 50px auto;
  color: white;
}

.page-header {
  margin-bottom: 35px;
}

.eyebrow {
  color: #22d3ee;
  font-size: 12px;
  letter-spacing: 3px;
}

h1 {
  margin: 12px 0;
  font-size: clamp(34px, 6vw, 52px);
}

.page-header p,
.leaderboard-section p {
  color: #94a3b8;
}

.nickname-section {
  max-width: 450px;
  margin-bottom: 40px;
  padding: 22px;
  border: 1px solid #334155;
  border-radius: 14px;
  background: #0d1422;
}

.nickname-section label {
  display: block;
  margin-bottom: 10px;
  font-weight: 700;
}

.nickname-section input,
select {
  width: 100%;
  padding: 12px;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #111c2e;
  color: white;
}

.nickname-section p {
  color: #94a3b8;
  font-size: 12px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 22px;
}

.section-heading h2 {
  font-size: 26px;
}

.section-heading select {
  max-width: 250px;
}

.matches-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 18px;
}

.match-card {
  padding: 20px;
  border: 1px solid #263449;
  border-radius: 14px;
  background: #0d1422;
}

.match-header {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  color: #94a3b8;
  font-size: 12px;
}

.finished {
  color: #4ade80;
}

.upcoming {
  color: #22d3ee;
}

.match-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 28px 0;
}

.team {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  overflow-wrap: anywhere;
}

.team strong {
  font-size: 15px;
}

.team span {
  color: #22d3ee;
  font-size: 22px;
  font-weight: 800;
}

.versus {
  color: #64748b;
  font-size: 12px;
}

.prediction-actions {
  border-top: 1px solid #263449;
  padding-top: 15px;
}

.prediction-actions p {
  color: #94a3b8;
  font-size: 13px;
}

.team-buttons {
  display: flex;
  gap: 10px;
}

.team-buttons button {
  flex: 1;
  padding: 10px;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #172337;
  color: white;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.team-buttons button:hover:not(:disabled) {
  border-color: #22d3ee;
  background: rgba(34, 211, 238, 0.1);
}

.team-buttons button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.team-buttons button.selected {
  border-color: #22d3ee;
  background: #164e63;
}

.match-result {
  color: #4ade80;
}

.prediction-result {
  color: #94a3b8;
  font-size: 13px;
}

.already-predicted {
  color: #22d3ee !important;
}

.leaderboard-section {
  margin-top: 65px;
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid #263449;
  border-radius: 12px;
  background: #0d1422;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 16px;
  border-bottom: 1px solid #263449;
}

th {
  color: #22d3ee;
  font-size: 13px;
}

td {
  color: #cbd5e1;
}

tbody tr:last-child td {
  border-bottom: 0;
}

.points {
  color: #22d3ee;
  font-weight: 800;
}

.current-player {
  background: rgba(34, 211, 238, 0.08);
}

.empty,
.message {
  padding: 25px;
  color: #94a3b8;
  text-align: center;
}

.error {
  color: #f87171;
}

.success {
  color: #4ade80;
}

@media (max-width: 600px) {
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .section-heading select {
    max-width: 100%;
  }

  th,
  td {
    padding: 11px 8px;
    font-size: 12px;
  }
}
</style>
