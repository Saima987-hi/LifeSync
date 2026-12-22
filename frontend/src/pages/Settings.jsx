import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Settings() {
  const { user } = useAuth();
  const { theme, setTheme, photo, setPhoto, avatar } = useOutletContext();
  const [error, setError] = useState("");

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    try {
      // picture ko 128px tak chhota karte hain
      const img = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 128;
      const side = Math.min(img.width, img.height);
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 128, 128);
      const url = canvas.toDataURL("image/jpeg", 0.85);
      localStorage.setItem(`photo-${user.id}`, url);
      setPhoto(url);
    } catch {
      setError("Please choose a valid image");
    }
  };
  const remove = () => { localStorage.removeItem(`photo-${user.id}`); setPhoto(""); };

  return (
    <>
      <h3>Settings & Profile Management</h3>
      <p className="muted">Manage your account details and preferences</p>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="two">
        <div className="box">
          <h6>Personal Profile Details</h6>
          <div className="filters">
            {avatar}
            <label className="btn btn-main">Change Photo<input type="file" accept="image/*" hidden onChange={upload} /></label>
            {photo && <button className="btn btn-outline-secondary" onClick={remove}>Remove</button>}
          </div>
          <label className="d-block mb-2">Full Name<input className="form-control" value={user.name} readOnly /></label>
          <label className="d-block">Email Address<input className="form-control" value={user.email} readOnly /></label>
        </div>
        <div className="box">
          <h6>Preferences</h6>
          <div className="form-check form-switch">
            <input className="form-check-input" type="checkbox" id="dark" checked={theme === "dark"} onChange={(e) => setTheme(e.target.checked ? "dark" : "light")} />
            <label className="form-check-label" htmlFor="dark">Dark mode</label>
          </div>
        </div>
      </div>
    </>
  );
}
