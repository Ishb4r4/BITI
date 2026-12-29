import { calendar, compact, key, migrate, readProfile } from "../src/club.mjs";

// One local wallet, including in a tab where storage is disabled. UI actions
// re-read the current state before committing. Currency operations can also
// request a same-origin Web Lock for simultaneous tabs.
export function createPocket(score, refresh) {
  let persistent = true,
    last = "",
    profile = readProfile("");
  function read() {
    if (!persistent) return;
    try {
      const raw = localStorage.getItem(key) || "";
      if (last === raw) return;
      last = raw;
      profile = readProfile(raw);
    } catch {
      persistent = false;
    }
  }
  function change(mutator) {
    read();
    const cal = calendar();
    compact(profile, cal);
    const value = mutator(profile, cal);
    if (persistent)
      try {
        const raw = JSON.stringify(profile);
        if (last !== raw) {
          localStorage.setItem(key, raw);
          last = raw;
        }
      } catch {
        persistent = false;
      }
    return value;
  }
  // The quick puzzle needs the mute preference but never awards campaign
  // experience. Only reconcile old stars when someone opens the campaign.
  read();
  let entered = false;
  window.addEventListener("storage", (e) => {
    if (e.key === key && persistent) {
      read();
      refresh();
    }
  });
  return {
    get user() {
      return profile;
    },
    get saved() {
      return persistent;
    },
    enterCampaign() {
      if (entered) return;
      change((p) => migrate(p, score));
      entered = true;
    },
    change,
    exclusive(fn) {
      if (navigator.locks?.request) return navigator.locks.request(key, () => change(fn));
      return Promise.resolve(change(fn));
    },
  };
}
