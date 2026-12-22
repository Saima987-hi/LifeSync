import { useEffect } from "react";
import api from "../services/api";

// photo, module switches aur namaz times ko MongoDB ke saath sync rakhta hai
export default function PrefsSync({ id, setPhoto }) {
  useEffect(() => {
    let timer, last, stopped = false;
    const keys = [`photo-${id}`, `hidden-${id}`, ...["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].map((p) => `ptime-${p}`)];
    const snapshot = () => JSON.stringify(Object.fromEntries(keys.filter((k) => localStorage.getItem(k)).map((k) => [k, localStorage.getItem(k)])));
    api.get("/profile").then(({ data }) => {
      if (stopped) return;
      const saved = data.user.prefs;
      if (saved) {
        keys.forEach((k) => (saved[k] ? localStorage.setItem(k, saved[k]) : localStorage.removeItem(k)));
        setPhoto(saved[`photo-${id}`] || "");
        window.dispatchEvent(new Event("modules-changed"));
        last = snapshot();
      }
      timer = setInterval(() => {
        const now = snapshot();
        if (now === last) return;
        last = now;
        api.put("/profile/prefs", JSON.parse(now)).catch(() => { last = undefined; });
      }, 2000);
    }).catch(() => {});
    return () => { stopped = true; clearInterval(timer); };
  }, [id]);
  return null;
}
