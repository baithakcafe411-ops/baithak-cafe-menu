/* ------------------------------------------------------------------
   Baithak Cafe — customer ordering site configuration.

   apiBase is the ONLY value that needs to change if the backend URL
   ever changes. It must point at the FastAPI backend's /api path.
   No secrets, database credentials or private configuration belong
   in this file — it is public by design.
   ------------------------------------------------------------------ */
window.BAITHAK_CONFIG = {
  apiBase: "https://baithak-pos-wmbt.onrender.com/api",
};
