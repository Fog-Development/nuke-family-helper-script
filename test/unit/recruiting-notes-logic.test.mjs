import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { attemptParts, daysSince, noteMeta, shortDate, whenText } from "../../src/features/recruiting-notes-logic.js";

const now = Date.parse("2026-11-27T12:00:00Z");

describe("recruiting attempts and staff notes on a profile", () => {
  it("dates things in Torn's time with how long ago", () => {
    assert.equal(shortDate("2026-11-24T23:30:00Z"), "24 Nov 2026");
    assert.equal(daysSince("2026-11-24T10:00:00Z", now), 3);
    assert.equal(whenText("2026-11-24T10:00:00Z", now), "24 Nov 2026 (3d ago)");
    assert.equal(whenText("not a date", now), "");
  });

  it("says who tried, from which faction, and the score then", () => {
    const attempt = {
      id: 7,
      at: "2026-11-24T10:00:00Z",
      recruiter: { id: 1, name: "Fog" },
      faction: { id: 9, name: "Nuclear Blast" },
      composite: 61.6,
    };
    assert.deepEqual(attemptParts(attempt, now), {
      when: "24 Nov 2026 (3d ago)",
      who: "Fog",
      faction: "Nuclear Blast",
      score: "62",
    });
    assert.deepEqual(
      attemptParts(
        {
          ...attempt,
          recruiter: { id: 1, name: null },
          faction: {},
          composite: null,
        },
        now,
      ),
      {
        when: "24 Nov 2026 (3d ago)",
        who: "Player 1",
        faction: null,
        score: null,
      },
    );
  });

  it("credits a note's author and last editor, and the attempt it was written with", () => {
    const attempts = [{ id: 7, at: "2026-11-24T10:00:00Z" }];
    const note = {
      author: { name: "Fog", faction: "Nuclear Blast" },
      at: "2026-11-24T10:00:00Z",
      attempt_id: 7,
      edited: { name: "Ash", at: "2026-11-25T08:00:00Z" },
    };
    assert.equal(noteMeta(note, attempts), "Fog (Nuclear Blast) · 24 Nov 2026 · with the attempt of 24 Nov 2026 · edited by Ash, 25 Nov 2026");
    assert.equal(noteMeta({ author: { name: null }, at: null }), "Someone");
  });
});
