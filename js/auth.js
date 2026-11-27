/* ==========================================================================
   Maison Sillage — Demo Account Module (Client-Side Simulation Only)
   --------------------------------------------------------------------------
   Isolated authentication demo file so it can be replaced with a real
   backend auth provider later without touching UI or catalogue code.

   SECURITY NOTE:
   - Never accept or verify real user passwords here.
   - Never store passwords in localStorage or sessionStorage.
   - Browser storage holds ONLY a non-sensitive demo session flag.
   ========================================================================== */

window.MaisonAuth = (function () {
  const SESSION_KEY = "maison_sillage_demo_session";

  // Single public fictional demo account displayed on signin.html
  const DEMO_ACCOUNT = {
    username: "claire.atelier",
    password: "sillage-demo-2026",
    profile: {
      fullName: "Claire Beaumont",
      handle: "claire.atelier",
      memberTier: "Demo Collector Profile",
      memberSince: "October 2024",
      preferredFamilies: "Woody · Amber · Iris",
      homeAtelier: "Paris — Rue des Francs-Bourgeois"
    }
  };

  function isSignedIn() {
    try {
      return window.localStorage.getItem(SESSION_KEY) === "active";
    } catch (err) {
      return false;
    }
  }

  function signIn(username, password) {
    const cleanUser = String(username || "").trim();
    const cleanPass = String(password || "");

    if (cleanUser === DEMO_ACCOUNT.username && cleanPass === DEMO_ACCOUNT.password) {
      try {
        window.localStorage.setItem(SESSION_KEY, "active");
      } catch (err) {
        // Ignore storage restrictions
      }
      return { ok: true };
    }

    return {
      ok: false,
      error: "Please enter the public demo username and password shown below."
    };
  }

  function signOut() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch (err) {
      // Ignore storage restrictions
    }
    // Relative redirect works at root and under /maison-sillage/
    window.location.href = "index.html";
  }

  function getDemoCredentials() {
    return {
      username: DEMO_ACCOUNT.username,
      password: DEMO_ACCOUNT.password
    };
  }

  function getDemoProfile() {
    if (!isSignedIn()) {
      return null;
    }
    return Object.assign({}, DEMO_ACCOUNT.profile);
  }

  return {
    isSignedIn: isSignedIn,
    signIn: signIn,
    signOut: signOut,
    getDemoCredentials: getDemoCredentials,
    getDemoProfile: getDemoProfile
  };
})();
