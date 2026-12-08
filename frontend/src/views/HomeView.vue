<script setup lang="ts">
import { RouterLink } from 'vue-router'

// Contenu de présentation : à remplacer par les données de l'API AdonisJS.
const highlights = [
  { number: '01', title: 'Trouve ta compétition', description: 'Explore les tournois par jeu et découvre ceux qui accueillent encore des équipes.', icon: 'trophy' },
  { number: '02', title: 'Fais équipe', description: 'Crée ton roster, rejoins d’autres joueurs et entre dans la compétition.', icon: 'users' },
  { number: '03', title: 'Prédit les résultats', description: 'Pronostique les scores des matchs et grimpe dans le classement.', icon: 'target' },
]

const games = [
  { name: 'VALORANT', label: 'Tir tactique', initials: 'V', style: 'from-rose-500/25 via-rose-950/20 to-transparent', tint: 'text-rose-300' },
  { name: 'Counter-Strike 2', label: 'FPS compétitif', initials: 'CS', style: 'from-amber-500/25 via-amber-950/20 to-transparent', tint: 'text-amber-300' },
  { name: 'Rocket League', label: 'Sport automobile', initials: 'RL', style: 'from-sky-500/25 via-sky-950/20 to-transparent', tint: 'text-sky-300' },
]
</script>

<template>
  <div class="overflow-hidden bg-background text-text-primary">
    <!-- Hero -->
    <section class="relative isolate border-b border-border-custom/70">
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div class="absolute -top-48 left-1/2 size-[570px] -translate-x-1/2 rounded-full bg-primary/10 blur-[110px]"></div>
        <div class="absolute right-[-160px] bottom-[-220px] size-[480px] rounded-full bg-primary-deep/10 blur-[100px]"></div>
        <div class="absolute inset-0 opacity-30 [background-image:linear-gradient(to_right,#2A2A38_1px,transparent_1px),linear-gradient(to_bottom,#2A2A38_1px,transparent_1px)] [background-size:70px_70px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"></div>
      </div>

      <div class="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-32">
        <div class="max-w-2xl">
          <div class="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-semibold tracking-[0.12em] text-primary uppercase">
            <span class="size-2 rounded-full bg-primary shadow-[0_0_12px_#9683EC]"></span>
            La compétition commence ici
          </div>
          <h1 class="text-5xl leading-[1.07] font-black tracking-tight sm:text-6xl lg:text-[76px]">
            Entre dans<br />
            <span class="bg-linear-to-r from-primary-deep via-primary to-primary-hover bg-clip-text text-transparent">la légende.</span>
          </h1>
          <p class="mt-7 max-w-xl text-base leading-8 text-text-secondary sm:text-lg">
            Tournois e-sport, équipes, brackets et pronostics. Une seule plateforme pour vivre chaque compétition à fond.
          </p>
          <div class="mt-9 flex flex-wrap items-center gap-3">
            <RouterLink to="/tournaments" class="inline-flex items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-background transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_12px_32px_#9683EC25]">
              Explorer les tournois <span aria-hidden="true">↗</span>
            </RouterLink>
            <RouterLink to="/register" class="inline-flex items-center justify-center rounded-xl border border-border-custom bg-surface/80 px-6 py-3.5 text-sm font-semibold text-text-primary transition-colors hover:border-primary/60">
              Rejoindre La Ligue
            </RouterLink>
          </div>
          <p class="mt-7 text-xs text-text-muted">Crée ton équipe · Participe aux tournois · Fais tes pronostics</p>
        </div>

        <!-- Illustration HTML/CSS, sans fausses données en direct -->
        <div class="relative mx-auto w-full max-w-xl" aria-label="Aperçu visuel des compétitions">
          <div class="absolute -inset-5 rounded-[36px] bg-primary/8 blur-3xl"></div>
          <div class="relative overflow-hidden rounded-3xl border border-primary/20 bg-[#151520] p-5 shadow-2xl shadow-black/40 sm:p-7">
            <div class="flex items-center justify-between border-b border-border-custom pb-5">
              <div class="flex items-center gap-2">
                <span class="size-2 rounded-full bg-primary"></span>
                <span class="text-xs font-bold tracking-[0.16em] text-text-secondary uppercase">Tournament preview</span>
              </div>
              <span class="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[10px] font-semibold text-primary">BRACKET</span>
            </div>
            <div class="pt-6">
              <p class="mb-4 text-xs font-medium text-text-muted">APERÇU · ÉLIMINATION DIRECTE</p>
              <div class="grid grid-cols-[1fr_28px_1fr] items-center gap-1 sm:gap-3">
                <div class="space-y-3">
                  <div class="rounded-xl border border-primary/40 bg-[#222034] p-3 sm:p-4">
                    <div class="flex items-center justify-between gap-2 text-xs font-semibold sm:text-sm"><span>PHANTOM</span><span class="text-success">2</span></div>
                    <div class="mt-3 flex items-center justify-between gap-2 text-xs text-text-muted"><span>NOVA</span><span>0</span></div>
                  </div>
                  <div class="rounded-xl border border-border-custom bg-[#1C1C2A] p-3 sm:p-4">
                    <div class="flex items-center justify-between gap-2 text-xs font-semibold sm:text-sm"><span>TITAN</span><span class="text-success">3</span></div>
                    <div class="mt-3 flex items-center justify-between gap-2 text-xs text-text-muted"><span>SHADOW</span><span>1</span></div>
                  </div>
                </div>
                <div class="relative h-36" aria-hidden="true">
                  <div class="absolute top-1/4 left-0 h-px w-3.5 bg-primary/60"></div>
                  <div class="absolute bottom-1/4 left-0 h-px w-3.5 bg-primary/60"></div>
                  <div class="absolute top-1/4 bottom-1/4 left-3.5 w-px bg-primary/60"></div>
                  <div class="absolute top-1/2 left-3.5 h-px w-3.5 bg-primary/60"></div>
                </div>
                <div class="rounded-xl border border-primary/40 bg-primary/10 p-3 sm:p-4">
                  <span class="text-[10px] font-bold tracking-widest text-primary uppercase">Finale</span>
                  <div class="mt-4 flex items-center justify-between gap-2 text-xs font-semibold sm:text-sm"><span>PHANTOM</span><span>—</span></div>
                  <div class="mt-3 flex items-center justify-between gap-2 text-xs font-semibold sm:text-sm"><span>TITAN</span><span>—</span></div>
                </div>
              </div>
            </div>
            <div class="mt-7 flex items-center justify-between border-t border-border-custom pt-4 text-xs text-text-muted">
              <span>Suivez chaque étape du tournoi</span>
              <span class="font-semibold text-primary">LA LIGUE</span>
            </div>
          </div>
          <div class="absolute -right-3 -bottom-5 rounded-2xl border border-primary/20 bg-[#242137] px-5 py-3 shadow-xl sm:-right-6">
            <p class="text-[10px] font-semibold tracking-widest text-text-muted uppercase">Victoire</p>
            <p class="mt-1 text-sm font-bold text-primary">Prochain tour →</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Fonctionnalités -->
    <section class="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div class="mb-10 max-w-2xl">
        <p class="text-xs font-bold tracking-[0.2em] text-primary uppercase">Une plateforme, toutes tes compétitions</p>
        <h2 class="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Tout l'e-sport, au même endroit.</h2>
        <p class="mt-4 leading-7 text-text-secondary">De la création de ton équipe jusqu'à la finale, La Ligue réunit chaque étape de la compétition.</p>
      </div>
      <div class="grid gap-5 md:grid-cols-3">
        <div v-for="item in highlights" :key="item.number" class="group rounded-2xl border border-border-custom bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50">
          <div class="mb-9 flex items-center justify-between">
            <span class="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-xl text-primary">
              <span v-if="item.icon === 'trophy'">◇</span>
              <span v-else-if="item.icon === 'users'">◎</span>
              <span v-else>⌖</span>
            </span>
            <span class="text-xs font-semibold text-text-muted">{{ item.number }} / 03</span>
          </div>
          <h3 class="text-lg font-bold">{{ item.title }}</h3>
          <p class="mt-3 text-sm leading-7 text-text-secondary">{{ item.description }}</p>
        </div>
      </div>
    </section>

    <!-- Jeux -->
    <section class="border-y border-border-custom bg-background-secondary/70">
      <div class="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div class="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="text-xs font-bold tracking-[0.2em] text-primary uppercase">Les univers</p>
            <h2 class="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Trouve ton jeu.</h2>
          </div>
          <RouterLink to="/games" class="text-sm font-semibold text-primary transition-colors hover:text-primary-hover">Tous les jeux ↗</RouterLink>
        </div>
        <div class="grid gap-5 md:grid-cols-3">
          <RouterLink v-for="game in games" :key="game.name" to="/games" class="group relative isolate flex min-h-56 flex-col justify-between overflow-hidden rounded-2xl border border-border-custom bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50">
            <div class="absolute inset-0 -z-10 bg-linear-to-br" :class="game.style"></div>
            <span class="text-xs font-medium text-text-secondary">{{ game.label }}</span>
            <div class="flex items-end justify-between gap-3">
              <div>
                <p class="mb-2 text-5xl font-black tracking-tighter opacity-70" :class="game.tint">{{ game.initials }}</p>
                <h3 class="text-lg font-bold">{{ game.name }}</h3>
              </div>
              <span class="flex size-9 items-center justify-center rounded-full border border-white/15 text-xl transition-colors group-hover:border-primary group-hover:text-primary" aria-hidden="true">↗</span>
            </div>
          </RouterLink>
        </div>
        <p class="mt-4 text-xs text-text-muted">Jeux présentés à titre d'exemple. Le catalogue sera chargé depuis l'API.</p>
      </div>
    </section>

    <!-- Dernier CTA -->
    <section class="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div class="relative overflow-hidden rounded-3xl border border-primary/25 bg-surface px-6 py-12 text-center sm:px-12 sm:py-16">
        <div class="pointer-events-none absolute inset-x-0 -top-40 mx-auto size-96 rounded-full bg-primary/15 blur-[100px]"></div>
        <div class="relative">
          <p class="text-xs font-bold tracking-[0.2em] text-primary uppercase">Prêt pour la suite ?</p>
          <h2 class="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Ton prochain match commence ici.</h2>
          <p class="mx-auto mt-4 max-w-xl text-sm leading-7 text-text-secondary sm:text-base">Crée ton compte, forme ton équipe et prends part aux prochaines compétitions.</p>
          <RouterLink to="/register" class="mt-8 inline-flex rounded-xl bg-primary px-7 py-3.5 text-sm font-bold text-background transition-colors hover:bg-primary-hover">Rejoindre La Ligue ↗</RouterLink>
        </div>
      </div>
    </section>

    <footer class="border-t border-border-custom">
      <div class="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <span class="font-black tracking-[0.12em] text-text-secondary">LA LIGUE</span>
        <span>Plateforme e-sport · Tournois · Équipes · Pronostics</span>
      </div>
    </footer>
  </div>
</template>
