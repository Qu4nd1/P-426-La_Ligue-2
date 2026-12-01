<script setup>
import { computed, onMounted, ref } from "vue";
import {
  calculerClassement,
  getMatchs,
  getTournois,
} from "../services/tournoi.js";

const tournois = ref([]);
const matchs = ref([]);
const tournoiSelectionne = ref("all");

const loading = ref(true);
const erreur = ref("");

const matchsFiltres = computed(() => {
  if (tournoiSelectionne.value === "all") {
    return matchs.value;
  }

  return matchs.value.filter(
    (match) => String(match.tournamentId) === tournoiSelectionne.value,
  );
});

const classement = computed(() => calculerClassement(matchsFiltres.value));

async function chargerClassement() {
  loading.value = true;
  erreur.value = "";

  try {
    const { data: events } = await getTournois();
    tournois.value = events;

    const resultats = await Promise.all(
      events.map(async (tournoi) => {
        const { data } = await getMatchs(tournoi.id);

        return data.map((match) => ({
          ...match,
          tournamentId: String(tournoi.id),
        }));
      }),
    );

    matchs.value = resultats.flat();
  } catch {
    erreur.value = "Impossible de charger le classement.";
  } finally {
    loading.value = false;
  }
}

onMounted(chargerClassement);
</script>

<template>
  <section class="league-form">
    <h1>Classement général</h1>

    <p class="info">Retrouvez les performances des équipes de La Ligue.</p>

    <p v-if="loading" class="info" role="status">Chargement du classement…</p>

    <div v-else-if="erreur" class="error" role="alert">
      {{ erreur }}
      <button class="action" type="button" @click="chargerClassement">
        Réessayer
      </button>
    </div>

    <template v-else>
      <div class="filters">
        <label for="tournament-select"> Choisir un classement </label>

        <select id="tournament-select" v-model="tournoiSelectionne">
          <option value="all">Classement général</option>

          <option
            v-for="tournoi in tournois"
            :key="tournoi.id"
            :value="String(tournoi.id)"
          >
            {{ tournoi.name }}
          </option>
        </select>
      </div>

      <h2>
        {{
          tournoiSelectionne === "all"
            ? "Classement général"
            : tournois.find((t) => String(t.id) === tournoiSelectionne)?.name
        }}
      </h2>

      <div v-if="classement.length" class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Rang</th>
              <th>Équipe</th>
              <th>V</th>
              <th>D</th>
              <th>Pts</th>
              <th>+</th>
              <th>-</th>
              <th>Diff</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(team, index) in classement"
              :key="team.name"
              :class="{ first: index === 0 }"
            >
              <td>{{ index + 1 }}</td>
              <th scope="row">{{ team.name }}</th>
              <td>{{ team.victoires }}</td>
              <td>{{ team.defaites }}</td>
              <td class="points">{{ team.points }}</td>
              <td>{{ team.plus }}</td>
              <td>{{ team.moins }}</td>
              <td :class="team.diff >= 0 ? 'positive' : 'negative'">
                {{ team.diff > 0 ? "+" : "" }}{{ team.diff }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-else class="info">Aucun résultat disponible pour ce classement.</p>

      <div class="legend">
        <span>V : Victoires</span>
        <span>D : Défaites</span>
        <span>Pts : Points</span>
        <span>+ : Scores marqués</span>
        <span>- : Scores encaissés</span>
        <span>Diff : Différence</span>
      </div>
    </template>

    <RouterLink class="text-link" :to="{ name: 'home' }">
      Retour à l'accueil
    </RouterLink>
  </section>
</template>

<style scoped>
.league-form {
  width: min(100% - 2rem, 1000px);
  margin: 0 auto;
}

h1 {
  margin: 0 0 12px;
  font-size: clamp(26px, 5vw, 36px);
}

h2 {
  margin: 28px 0 16px;
  font-size: 22px;
}

.info {
  color: var(--muted);
  line-height: 1.7;
}

.filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 28px;
}

.filters label {
  color: var(--accent);
  font-weight: 600;
}

.filters select {
  width: 100%;
  max-width: 400px;
  padding: 12px;
  border: 1px solid #334155;
  border-radius: 9px;
  background: #0d1422;
  color: white;
  font: inherit;
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid #1e293b;
  border-radius: 15px;
  background: #0d1422;
}

table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
  font-size: 14px;
}

thead {
  background: rgba(34, 211, 238, 0.05);
}

th,
td {
  padding: 13px 12px;
  border-bottom: 1px solid #1e293b;
  text-align: center;
}

thead th {
  color: var(--accent);
  font-size: 12px;
}

tbody th {
  text-align: left;
}

tbody tr:last-child > * {
  border-bottom: 0;
}

.first {
  background: rgba(34, 211, 238, 0.06);
}

.points {
  color: var(--accent);
  font-weight: 700;
}

.positive {
  color: #4ade80;
  font-weight: 600;
}

.negative {
  color: #f87171;
  font-weight: 600;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  margin: 20px 0;
  color: var(--muted);
  font-size: 12px;
}

.text-link {
  display: inline-block;
  margin-top: 20px;
  color: var(--accent);
  text-decoration: none;
}

.text-link:hover {
  text-decoration: underline;
}

.error {
  color: #f87171;
}
</style>
