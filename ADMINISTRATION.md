# La Ligue — Espace administration

## Intégration dans le projet existant

Copier les fichiers modifiés en conservant l'arborescence. Conserver le dossier `.git`, les fichiers `.env` et la base MySQL existants. L'archive complète ne contient ni `node_modules`, ni `.git`, ni le `.env` de développement ; les jetons Bruno ont également été vidés dans cette archive.

Depuis `backend` :

```bash
npm install
node ace migration:run
npm run dev
```

Depuis `frontend`, dans un autre terminal :

```bash
npm install
npm run dev
```

Si les dépendances sont déjà présentes, il n'est pas nécessaire de les réinstaller. Utiliser la version de Node supportée par les packages du projet (Node 24 recommandé). Ne pas exécuter `migration:fresh` sur une base à conserver.

## Fonctionnement

- `/admin` : réservé aux comptes dont `role` vaut `admin`. Le middleware du backend vérifie aussi ce rôle pour les écritures administratives.
- Tournois : création avec ouverture des inscriptions ; dates et capacité validées. Les inscriptions sont `pending`, `accepted` ou `refused`.
- Le capitaine envoie l'inscription depuis la page du jeu. Les membres voient les états dans Mes équipes ; la page du tournoi distingue aussi les demandes et les équipes acceptées. Seules ces dernières comptent dans la capacité.
- Génération du bracket à élimination directe : après traitement de toutes les demandes et avec deux équipes acceptées minimum. Les inscriptions se ferment. Si le nombre d'équipes n'est pas une puissance de deux, des exemptions sont attribuées selon l'ordre des inscriptions. Les matchs existants ne sont pas écrasés.
- Score live : enregistre le score et le statut `ongoing`, sans qualifier d'équipe. La page publique conserve sa synchronisation de deux secondes et les animations du bracket.
- Confirmer : score avec un écart obligatoire, deux participants acceptés, aucun match nul. Le vainqueur est envoyé dans le créneau du tour suivant et les pronostics sont comptabilisés selon la règle existante. Un résultat confirmé ne peut pas être modifié.
- Forfait d'une équipe : victoire administrative 1–0 pour l'adversaire (ou 0–1), aucun point de pronostic. Le résultat garde l'indication forfait.
- Match à rejouer : tant que le résultat n'a pas été validé, les deux participants restent, les scores sont remis à zéro (NULL dans MySQL), aucune équipe n'est qualifiée ; le même match est reprogrammé, avec compteur de reprises. Les pronostics restent associés au match, sans points avant un résultat valide.
- Ancien bracket non relié : le bouton « Relier le bracket existant » fonctionne pour une structure binaire complète non commencée. Il efface les participants provisoires et leurs pronostics des tours suivants, uniquement après confirmation. Les anciens brackets déjà commencés ou non standards nécessitent une vérification manuelle.
- Suppression de jeu : refusée si le jeu est référencé par un tournoi, pour conserver l'historique et l'intégrité des données.
- Quitter une équipe : un membre actif non capitaine peut quitter son équipe via `DELETE /teams/:teamId/members/me`. Le backend renseigne `left_at` et Mes équipes est actualisé. Un capitaine ne peut pas abandonner l'équipe via cette action.

## Contrôles conseillés avec Bruno et deux comptes

1. Connexion avec un joueur non admin : `/admin` inaccessible ; les requêtes d'écriture admin renvoient 403 avec un jeton valide non admin, 401 sans jeton.
2. Admin : créer un jeu, créer un tournoi dont les inscriptions sont encore ouvertes.
3. Capitaine : envoyer la demande. Vérifier `pending` dans Mes équipes. Admin : accepter une équipe, refuser une autre. Vérifier les états et les places disponibles.
4. Avec au moins deux équipes acceptées et aucune demande en attente, générer le bracket. Modifier un score en direct ; vérifier la page publique. Confirmer le vainqueur et vérifier le créneau du match suivant.
5. Sur un autre match, déclarer un forfait ; vérifier la qualification de l'adversaire. Tester également « Match à rejouer », puis reprogrammer et vérifier qu'aucun vainqueur n'a été qualifié avant la confirmation.
6. Tester le départ d'un joueur invité ; vérifier qu'il disparaît de Mes équipes et des membres actifs. Vérifier que le capitaine ne peut pas quitter de la même façon.
7. Tester un match nul, un match sans deux équipes, une capacité dépassée et une modification d'un match terminé : ces opérations doivent être refusées.

## Vérification réalisée

Les vérifications TypeScript (`tsc --noEmit` et `vue-tsc --build`) ont été réalisées sur les dépendances fournies dans l'archive. L'exécution complète avec MySQL et le build Vite natif n'ont pas été validés dans cet environnement Linux, car les dépendances natives du projet fourni sont pour Windows et aucune instance MySQL de test n'est disponible.
