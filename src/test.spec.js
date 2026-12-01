import { describe, it, expect } from "vitest";
import { determinerGagnant } from "./services/tournoi.js";

describe("Vérification des résultats des matchs", () => {
  const match = {
    teams: ["Team A", "Team B"],
  };

  it("Exemple valide : Team A gagne avec 3-1", () => {
    const resultat = determinerGagnant(match, 3, 1);

    expect(resultat).toBe("Team A");
  });

  it("Exemple invalide : égalité 2-2", () => {
    expect(() => determinerGagnant(match, 2, 2)).toThrow(
      "Un match ne peut pas se terminer par une égalité.",
    );
  });
});
