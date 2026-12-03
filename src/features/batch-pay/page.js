// What batch pay reads from Torn's controls page: the "give to user" section
// it sits above, and the list of members with a balance under it (names, and
// whether each is still in the faction). Class names are build-hashed, so
// they are matched by prefix.

export const HOST_SELECTOR = "#faction-give-to-user-root";

export function moneySection() {
  return document.querySelector(HOST_SELECTOR);
}

// Map of player id -> { name, inFaction } from the balance list.
export function readDepositors(root = document) {
  const people = new Map();
  const list = root.querySelector(`${HOST_SELECTOR} [class*="userListWrap___"]`);
  if (!list) return people;
  for (const row of list.querySelectorAll("li")) {
    const link = row.querySelector('a[href*="profiles.php?XID="]');
    const id = Number(link?.getAttribute("href")?.match(/XID=(\d+)/)?.[1]);
    if (!id) continue;
    const name = (link.textContent || "").trim() || (link.getAttribute("aria-label") || "").replace(/^View profile of /, "").trim() || null;
    const inactive = !!row.querySelector('[class*="inactive___"]');
    people.set(id, { name, inFaction: !inactive });
  }
  return people;
}
