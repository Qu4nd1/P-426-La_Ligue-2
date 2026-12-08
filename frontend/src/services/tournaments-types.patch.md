Dans `src/services/tournaments.ts`, ajoute ces propriétés optionnelles à `TournamentMatch` :

```ts
nextMatchId?: number | null
nextMatchSlot?: 'home' | 'away' | null
```

Et expose-les depuis le transformer backend des matchs si tu souhaites que les traits utilisent les liaisons enregistrées. Sans ces propriétés, le composant garde son placement visuel par ordre, mais peut colorer les liens grâce à la présence du vainqueur dans le match suivant.
