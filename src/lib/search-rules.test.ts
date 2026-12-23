import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { compareNonCommercialFirst, isCommercial } from "./commercial";
import { isForeignVideo } from "./foreign-videos";
import { DEFAULT_MAX_DURATION, DURATION_OPTIONS, durationLabel, isWithinDuration } from "./video-duration";

describe("Durée des vidéos", () => {
  it("propose les quatre durées, « Moins de 4 minutes » par défaut", () => {
    assert.deepEqual(DURATION_OPTIONS.map((o) => o.seconds), [120, 240, 360, 480]);
    assert.equal(DEFAULT_MAX_DURATION, 240);
    assert.equal(durationLabel(DEFAULT_MAX_DURATION), "Moins de 4 minutes");
  });

  it("retient les vidéos d'une minute au moins, jusqu'à la limite choisie", () => {
    for (const { seconds } of DURATION_OPTIONS) {
      assert.equal(isWithinDuration(59, seconds), false);
      assert.equal(isWithinDuration(60, seconds), true);
      assert.equal(isWithinDuration(seconds, seconds), true);
      assert.equal(isWithinDuration(seconds + 1, seconds), false);
    }
    assert.equal(isWithinDuration(0, 480), false);
  });
});

describe("Vidéos françaises uniquement", () => {
  it("écarte les vidéos belges et québécoises", () => {
    assert.equal(isForeignVideo({ title: "Mon métier c'est : Comptable", channelTitle: "Le Forem" }), true);
    assert.equal(isForeignVideo({ title: "Devenir soudeur au Québec", channelTitle: "X" }), true);
  });

  it("garde la métropole et l'outre-mer", () => {
    assert.equal(isForeignVideo({ title: "COMPTABLE : tout savoir", channelTitle: "Hellowork" }), false);
    assert.equal(isForeignVideo({ title: "Formatrice à La Réunion", channelTitle: "Réunion la 1ère" }), false);
  });
});

describe("Vidéos non commerciales d'abord", () => {
  it("repère une vidéo promotionnelle", () => {
    assert.equal(isCommercial({ title: "Code promo -20% boutique" }), true);
    assert.equal(isCommercial({ title: "Le métier de soudeur", description: "Témoignage" }), false);
  });

  it("place les non commerciales avant, même plus longues", () => {
    const list = [
      { title: "Promo soudure", durationSeconds: 30 },
      { title: "Métier soudeur", durationSeconds: 200 },
    ].sort(compareNonCommercialFirst);
    assert.equal(list[0]?.title, "Métier soudeur");
  });
});
