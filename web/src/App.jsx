import React, { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import EntityTable from "./components/EntityTable";
import {
  createEntity,
  createUser,
  deleteEntity,
  deleteUser,
  fetchMe,
  fetchEntity,
  getToken,
  login,
  register,
  setToken,
  updateEntity,
  updateUser
} from "./api";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", path: "/" },
  { key: "drivers", label: "Pilóták", path: "/drivers" },
  { key: "teams", label: "Csapatok", path: "/teams" },
  { key: "races", label: "Versenyek", path: "/races" },
  { key: "tracks", label: "Pályák", path: "/tracks" },
  { key: "trainingLogs", label: "Edzésnaplók", path: "/training-logs" },
  { key: "users", label: "Felhasználók", path: "/users", adminOnly: true }
];

const COLUMNS = {
  drivers: [
    { key: "fullName", label: "Név" },
    { key: "nationality", label: "Nemzetiség" },
    { key: "carNumber", label: "Rajtszám" },
    { key: "teamName", label: "Csapat" }
  ],
  teams: [
    { key: "name", label: "Csapatnév" },
    { key: "manufacturer", label: "Gyártó" },
    { key: "baseCountry", label: "Ország" }
  ],
  races: [
    { key: "name", label: "Név" },
    { key: "date", label: "Dátum" },
    { key: "trackName", label: "Pálya" },
    { key: "status", label: "Státusz" }
  ],
  tracks: [
    { key: "name", label: "Pálya" },
    { key: "location", label: "Helyszín" },
    { key: "lengthKm", label: "Hossz (km)" }
  ],
  trainingLogs: [
    { key: "driverName", label: "Pilóta" },
    { key: "trackName", label: "Pálya" },
    { key: "sessionDate", label: "Dátum" },
    { key: "lapsCompleted", label: "Körök" },
    { key: "bestLapTime", label: "Legjobb kör" }
  ],
  users: [
    { key: "displayName", label: "Név" },
    { key: "username", label: "Felhasználónév" },
    { key: "role", label: "Szerepkör" }
  ]
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState("dark");
  const [authUser, setAuthUser] = useState(null);
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [registerMode, setRegisterMode] = useState(false);
  const [registration, setRegistration] = useState({
    username: "",
    displayName: "",
    password: "",
    confirmPassword: ""
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [data, setData] = useState({
    drivers: [],
    teams: [],
    races: [],
    tracks: [],
    trainingLogs: [],
    users: []
  });

  const teamMap = useMemo(() => new Map(data.teams.map((team) => [team.id, team.name])), [data.teams]);
  const trackMap = useMemo(() => new Map(data.tracks.map((track) => [track.id, track.name])), [data.tracks]);
  const driverMap = useMemo(
    () => new Map(data.drivers.map((driver) => [driver.id, driver.fullName])),
    [data.drivers]
  );

  const role = authUser?.role || "guest";
  const canCreate = role === "admin" || role === "user";
  const canEdit = role === "admin";
  const canDelete = role === "admin";

  const loadAllData = async (roleOverride = role) => {
    const [drivers, teams, races, tracks, trainingLogs] = await Promise.all([
      fetchEntity("drivers"),
      fetchEntity("teams"),
      fetchEntity("races"),
      fetchEntity("tracks"),
      fetchEntity("trainingLogs")
    ]);

    let users = [];
    if (roleOverride === "admin") {
      try {
        users = await fetchEntity("users");
      } catch {
        users = [];
      }
    }

    setData({ drivers, teams, races, tracks, trainingLogs, users });
  };

  useEffect(() => {
    const bootstrap = async () => {
      const existingToken = getToken();
      if (existingToken) {
        try {
          const { user } = await fetchMe();
          setAuthUser(user);
        } catch {
          setToken("");
          setAuthUser(null);
        }
      }
      await loadAllData(existingToken ? authUser?.role || "guest" : "guest");
    };

    bootstrap().catch((error) => setErrorMessage(error.message));
  }, []);

  useEffect(() => {
    loadAllData().catch((error) => setErrorMessage(error.message));
  }, [role]);

  const resolvedData = useMemo(
    () => ({
      drivers: data.drivers.map((driver) => ({ ...driver, teamName: teamMap.get(driver.teamId) })),
      teams: data.teams,
      races: data.races.map((race) => ({ ...race, trackName: trackMap.get(race.trackId) })),
      tracks: data.tracks,
      trainingLogs: data.trainingLogs.map((log) => ({
        ...log,
        driverName: driverMap.get(log.driverId),
        trackName: trackMap.get(log.trackId)
      })),
      users: data.users
    }),
    [data, teamMap, trackMap, driverMap]
  );

  const dashboardStats = [
    { label: "Pilóták", value: resolvedData.drivers.length },
    { label: "Csapatok", value: resolvedData.teams.length },
    { label: "Versenyek", value: resolvedData.races.length },
    { label: "Pályák", value: resolvedData.tracks.length },
    { label: "Edzésnaplók", value: resolvedData.trainingLogs.length }
  ];

  const totalLaps = resolvedData.trainingLogs.reduce((sum, log) => sum + (log.lapsCompleted || 0), 0);

  const topUpcomingRaces = resolvedData.races
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3);

  const topRecentTraining = resolvedData.trainingLogs
    .slice()
    .sort((a, b) => new Date(b.sessionDate) - new Date(a.sessionDate))
    .slice(0, 3);

  const formatDashboardDate = (isoDate) =>
    new Date(isoDate).toLocaleDateString("hu-HU", { month: "short", day: "numeric" });

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || role === "admin");

  const handleLogin = async () => {
    try {
      setErrorMessage("");
      const payload = await login(credentials);
      setToken(payload.token);
      setAuthUser(payload.user);
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const handleRegister = async () => {
    if (registration.password !== registration.confirmPassword) {
      setErrorMessage("A két jelszó nem egyezik.");
      return;
    }
    try {
      setErrorMessage("");
      await register({
        username: registration.username,
        displayName: registration.displayName,
        password: registration.password
      });
      const payload = await login({ username: registration.username, password: registration.password });
      setToken(payload.token);
      setAuthUser(payload.user);
      setRegisterMode(false);
      setRegistration({ username: "", displayName: "", password: "", confirmPassword: "" });
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const loginAsGuest = () => {
    setToken("");
    setAuthUser({ role: "guest", displayName: "Vendég" });
    setErrorMessage("");
  };

  const logout = () => {
    setToken("");
    setAuthUser(null);
    setCredentials({ username: "", password: "" });
  };

  const withCrudRefresh = async (operation) => {
    try {
      setErrorMessage("");
      await operation();
      await loadAllData();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const resolveCreate = (entity, row) =>
    withCrudRefresh(async () => {
      if (entity === "users") {
        await createUser({
          username: row.username,
          password: row.password || "change-me-123",
          displayName: row.displayName,
          role: row.role || "user"
        });
        return;
      }
      await createEntity(entity, row);
    });

  const resolveUpdate = (entity, id, row) =>
    withCrudRefresh(async () => {
      if (entity === "users") {
        await updateUser(id, row);
        return;
      }
      await updateEntity(entity, id, row);
    });

  const resolveDelete = (entity, id) =>
    withCrudRefresh(async () => {
      if (entity === "users") {
        await deleteUser(id);
        return;
      }
      await deleteEntity(entity, id);
    });

  const activePath = location.pathname;
  const renderEntityTable = (entityKey) => (
    <EntityTable
      title={NAV_ITEMS.find((item) => item.key === entityKey)?.label || "Entitás"}
      columns={COLUMNS[entityKey]}
      rows={resolvedData[entityKey]}
      canCreate={entityKey === "users" ? role === "admin" : canCreate}
      canEdit={entityKey === "users" ? role === "admin" : canEdit}
      canDelete={entityKey === "users" ? role === "admin" : canDelete}
      onCreate={(row) => resolveCreate(entityKey, row)}
      onUpdate={(id, row) => resolveUpdate(entityKey, id, row)}
      onDelete={(id) => resolveDelete(entityKey, id)}
    />
  );

  return (
    <div className={`app-shell ${theme}`}>
      <div className="content-shell">
        <aside className="sidebar">
          <div className="brand-card">
            <div className="brand-logo">GT</div>
            <div>
              <div className="brand-title">GT Racing</div>
              <div className="brand-subtitle">Companion</div>
            </div>
          </div>

          {visibleNavItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-btn ${activePath === item.path ? "active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}

          <div className="auth-box">
            {authUser ? (
              <>
                <div className="auth-user">
                  <strong>{authUser.displayName || authUser.username}</strong>
                  <span>Szerepkör: {authUser.role}</span>
                </div>
                <button className="btn" type="button" onClick={logout}>
                  Kilépés
                </button>
              </>
            ) : (
              <>
                {registerMode ? (
                  <>
                    <input
                      className="input"
                      placeholder="Megjelenített név"
                      value={registration.displayName}
                      onChange={(e) => setRegistration((prev) => ({ ...prev, displayName: e.target.value }))}
                    />
                    <input
                      className="input"
                      placeholder="Felhasználónév"
                      value={registration.username}
                      onChange={(e) => setRegistration((prev) => ({ ...prev, username: e.target.value }))}
                    />
                    <input
                      className="input"
                      type="password"
                      placeholder="Jelszó (min. 8 karakter)"
                      value={registration.password}
                      onChange={(e) => setRegistration((prev) => ({ ...prev, password: e.target.value }))}
                    />
                    <input
                      className="input"
                      type="password"
                      placeholder="Jelszó megerősítése"
                      value={registration.confirmPassword}
                      onChange={(e) => setRegistration((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    />
                    <button className="btn btn-primary" type="button" onClick={handleRegister}>
                      Regisztráció
                    </button>
                    <button className="btn" type="button" onClick={() => setRegisterMode(false)}>
                      Vissza a bejelentkezéshez
                    </button>
                  </>
                ) : (
                  <>
                    <input
                      className="input"
                      placeholder="Felhasználónév"
                      value={credentials.username}
                      onChange={(e) => setCredentials((prev) => ({ ...prev, username: e.target.value }))}
                    />
                    <input
                      className="input"
                      type="password"
                      placeholder="Jelszó"
                      value={credentials.password}
                      onChange={(e) => setCredentials((prev) => ({ ...prev, password: e.target.value }))}
                    />
                    <button className="btn btn-primary" type="button" onClick={handleLogin}>
                      Bejelentkezés
                    </button>
                    <button className="btn" type="button" onClick={loginAsGuest}>
                      Vendég mód
                    </button>
                    <button className="btn" type="button" onClick={() => setRegisterMode(true)}>
                      Regisztráció
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          <button
            className="btn theme-switch"
            type="button"
            onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          >
            Téma: {theme === "dark" ? "Sötét" : "Világos"}
          </button>

          <div className="sidebar-footer">GT Racing Companion v1.0</div>
        </aside>

        <main className="main-content">
          {errorMessage ? <p className="error-box">{errorMessage}</p> : null}
          <Routes>
            <Route
              path="/"
              element={
            <section className="dashboard">
              <article className="card hero-banner">
                <p className="hero-kicker">GT RACING COMPANION</p>
                <h2>Race Day Dashboard</h2>
                <p className="hero-sub">
                  Kövesd a pilótákat, csapatokat, versenyeket és az edzésnaplókat egy helyen.
                </p>
              </article>

              <div className="stats-grid">
                {dashboardStats.map((stat, index) => (
                  <article className="stat-card" key={stat.label}>
                    <div className={`stat-icon stat-icon-${index + 1}`}>
                      {index === 0
                        ? "🏁"
                        : index === 1
                        ? "👥"
                        : index === 2
                        ? "🚗"
                        : index === 3
                        ? "🛣️"
                        : "📘"}
                    </div>
                    <div className="stat-value">{stat.value}</div>
                    <div className="stat-label">{stat.label}</div>
                  </article>
                ))}
              </div>

              <div className="dashboard-grid">
                <article className="card panel-card">
                  <div className="panel-head">
                    <h3>Közelgő versenyek</h3>
                    <span>Összes: {resolvedData.races.length}</span>
                  </div>
                  {topUpcomingRaces.length === 0 ? (
                    <p className="muted">Nincs rögzített verseny.</p>
                  ) : (
                    <div className="panel-list">
                      {topUpcomingRaces.map((race) => (
                        <div className="panel-list-item" key={race.id}>
                          <div>
                            <div className="panel-item-title">{race.name}</div>
                            <div className="panel-item-sub">{race.trackName}</div>
                          </div>
                          <div className="panel-date">{formatDashboardDate(race.date)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>

                <article className="card panel-card">
                  <div className="panel-head">
                    <h3>Legutóbbi edzések</h3>
                    <span>Összes kör: {totalLaps}</span>
                  </div>
                  {topRecentTraining.length === 0 ? (
                    <p className="muted">Még nincs edzésnapló rögzítve.</p>
                  ) : (
                    <div className="panel-list">
                      {topRecentTraining.map((log) => (
                        <div className="panel-list-item" key={log.id}>
                          <div>
                            <div className="panel-item-title">{log.driverName}</div>
                            <div className="panel-item-sub">{log.trackName}</div>
                          </div>
                          <div className="panel-date">{log.bestLapTime}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </div>
            </section>
              }
            />
            <Route path="/drivers" element={renderEntityTable("drivers")} />
            <Route path="/teams" element={renderEntityTable("teams")} />
            <Route path="/races" element={renderEntityTable("races")} />
            <Route path="/tracks" element={renderEntityTable("tracks")} />
            <Route path="/training-logs" element={renderEntityTable("trainingLogs")} />
            <Route
              path="/users"
              element={role === "admin" ? renderEntityTable("users") : <Navigate to="/" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
