import { useCallback, useEffect, useMemo, useState } from 'react';

const CACHE_TTL_MS = 10 * 60 * 1000;

function parseCalendar(raw) {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? raw : {};
}

function computeCalendarMetrics(calendar) {
  const dayCounts = new Map();
  let totalSubmissions90d = 0;

  for (const [tsStr, countVal] of Object.entries(calendar || {})) {
    const ts = Number(tsStr);
    const count = Number(countVal) || 0;
    if (!Number.isFinite(ts) || count <= 0) continue;
    const d = new Date(ts * 1000);
    const key = d.toISOString().slice(0, 10);
    dayCounts.set(key, (dayCounts.get(key) || 0) + count);
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Build 26 weeks (182 days) ending today for a compact wide strip
  const cells = [];
  let maxDay = 1;
  for (let i = 181; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const count = dayCounts.get(key) || 0;
    if (i < 91) totalSubmissions90d += count;
    if (count > maxDay) maxDay = count;
    cells.push({ date: key, count });
  }

  // Compute current streak ending today or yesterday
  let streak = 0;
  for (let i = 0; i <= 365; i++) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const count = dayCounts.get(key) || 0;
    if (count > 0) {
      streak += 1;
    } else if (i === 0) {
      // Allow today to have 0 submissions yet while keeping yesterday's streak
      continue;
    } else {
      break;
    }
  }

  return {
    cells,
    maxDay,
    totalActiveDays: dayCounts.size,
    totalSubmissions90d,
    streak,
  };
}

function normalizePayload(data, sourceName) {
  if (!data || data.status === 'error' || data.errors) {
    throw new Error(data?.message || 'Invalid LeetCode payload');
  }

  const totalSolved = Number(data.totalSolved ?? data.solvedProblem ?? 0);
  if (!Number.isFinite(totalSolved) && !data.easySolved) {
    throw new Error('Missing solved stats');
  }

  let acceptanceRate = data.acceptanceRate ?? null;
  if (acceptanceRate == null && Array.isArray(data.totalSubmissions)) {
    const allRow = data.totalSubmissions.find((r) => r.difficulty === 'All');
    if (allRow && allRow.submissions > 0) {
      acceptanceRate = Number(((allRow.count / allRow.submissions) * 100).toFixed(1));
    }
  }

  const submissionCalendar = parseCalendar(data.submissionCalendar);

  return {
    source: data.source || sourceName,
    totalSolved: Number(data.totalSolved ?? data.solvedProblem ?? 0),
    totalQuestions: Number(data.totalQuestions ?? 3400),
    easySolved: Number(data.easySolved ?? 0),
    totalEasy: Number(data.totalEasy ?? 850),
    mediumSolved: Number(data.mediumSolved ?? 0),
    totalMedium: Number(data.totalMedium ?? 1800),
    hardSolved: Number(data.hardSolved ?? 0),
    totalHard: Number(data.totalHard ?? 750),
    ranking: data.ranking ? Number(data.ranking) : null,
    contributionPoint: Number(data.contributionPoint ?? data.contributionPoints ?? 0),
    acceptanceRate: acceptanceRate != null ? Number(acceptanceRate) : null,
    streak: data.streak != null ? Number(data.streak) : null,
    totalActiveDays: data.totalActiveDays != null ? Number(data.totalActiveDays) : null,
    submissionCalendar,
    recentSubmissions: Array.isArray(data.recentSubmissions) ? data.recentSubmissions : [],
    fetchedAt: data.fetchedAt || new Date().toISOString(),
  };
}

async function fetchWithTimeout(url, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      throw new Error('Non-JSON response');
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLiveTelemetry(username) {
  const endpoints = [
    { name: 'vercel-proxy', url: `/api/leetcode?username=${encodeURIComponent(username)}` },
    { name: 'faisal-api', url: `https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(username)}` },
    { name: 'stats-render', url: `https://leetcode-stats-api.onrender.com/api/${encodeURIComponent(username)}` },
    { name: 'alfa-api', url: `https://alfa-leetcode-api.onrender.com/userProfile/${encodeURIComponent(username)}` },
  ];

  for (const ep of endpoints) {
    try {
      const raw = await fetchWithTimeout(ep.url, 6500);
      return normalizePayload(raw, ep.name);
    } catch {
      // try next endpoint
    }
  }
  return null;
}

export default function LiveLeetCode({ username = 'Gowsik_977' }) {
  const cacheKey = `lc_telemetry_${username}_v1`;
  const [initialCache] = useState(() => {
    try {
      const saved = localStorage.getItem(cacheKey);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const age = Date.now() - new Date(parsed.fetchedAt).getTime();
      return { data: parsed, fresh: age < CACHE_TTL_MS && parsed.totalSolved >= 0 };
    } catch {
      return null;
    }
  });

  const [stats, setStats] = useState(() => initialCache?.data ?? null);
  const [status, setStatus] = useState(() =>
    initialCache ? (initialCache.fresh ? 'live' : 'cached') : 'loading'
  ); // loading | live | cached | error
  const [errorMsg, setErrorMsg] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    setIsRefreshing(true);
    setErrorMsg('');

    const normalized = await fetchLiveTelemetry(username);
    setIsRefreshing(false);

    if (normalized) {
      setStats(normalized);
      setStatus('live');
      try {
        localStorage.setItem(cacheKey, JSON.stringify(normalized));
      } catch {
        // ignore storage quota errors
      }
      return;
    }

    setStatus((prevStatus) => {
      if (prevStatus === 'live' || prevStatus === 'cached') return 'cached';
      return 'error';
    });
    setErrorMsg('Live LeetCode telemetry endpoints are temporarily unreachable.');
  }, [cacheKey, username]);

  useEffect(() => {
    if (initialCache?.fresh) return undefined;
    let cancelled = false;

    fetchLiveTelemetry(username).then((normalized) => {
      if (cancelled) return;
      if (normalized) {
        setStats(normalized);
        setStatus('live');
        try {
          localStorage.setItem(cacheKey, JSON.stringify(normalized));
        } catch {
          // ignore storage quota errors
        }
      } else {
        setStatus((prev) => (prev === 'live' || prev === 'cached' ? 'cached' : 'error'));
        setErrorMsg('Live LeetCode telemetry endpoints are temporarily unreachable.');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, initialCache?.fresh, username]);

  const calendarInfo = useMemo(
    () => computeCalendarMetrics(stats?.submissionCalendar),
    [stats?.submissionCalendar]
  );

  const rings = useMemo(() => {
    const easyPct = stats?.totalEasy ? Math.min(1, stats.easySolved / stats.totalEasy) : 0;
    const medPct = stats?.totalMedium ? Math.min(1, stats.mediumSolved / stats.totalMedium) : 0;
    const hardPct = stats?.totalHard ? Math.min(1, stats.hardSolved / stats.totalHard) : 0;
    return [
      { key: 'Easy', r: 54, pct: easyPct, color: '#00E5A3', solved: stats?.easySolved ?? 0, total: stats?.totalEasy ?? 0 },
      { key: 'Medium', r: 42, pct: medPct, color: '#FFB84D', solved: stats?.mediumSolved ?? 0, total: stats?.totalMedium ?? 0 },
      { key: 'Hard', r: 30, pct: hardPct, color: '#FF5F7E', solved: stats?.hardSolved ?? 0, total: stats?.totalHard ?? 0 },
    ];
  }, [stats]);

  const statusLabel =
    status === 'live'
      ? 'LIVE TELEMETRY'
      : status === 'cached'
      ? 'CACHED SNAPSHOT'
      : status === 'loading'
      ? 'SYNCING ORBIT...'
      : 'SIGNAL OFFLINE';

  const displayStreak = stats?.streak ?? calendarInfo.streak;
  const displayActiveDays = stats?.totalActiveDays ?? calendarInfo.totalActiveDays;

  return (
    <div className="lc-telemetry">
      <div className="lc-header">
        <div className="lc-identity">
          <span className={`lc-pulse ${status}`} />
          <div>
            <div className="lc-kicker">{statusLabel}</div>
            <a
              href={`https://leetcode.com/u/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="lc-handle"
            >
              leetcode.com/u/{username} ↗
            </a>
          </div>
        </div>
        <button
          type="button"
          className="lc-refresh-btn"
          onClick={() => loadStats(true)}
          disabled={isRefreshing}
          title="Refresh live LeetCode stats"
        >
          {isRefreshing ? 'SYNCING…' : '↻ SYNC LIVE'}
        </button>
      </div>

      {status === 'loading' && !stats ? (
        <div className="lc-loading-state">
          <div className="lc-spinner" />
          <span>Querying LeetCode profile for @{username}…</span>
        </div>
      ) : status === 'error' && !stats ? (
        <div className="lc-error-box">
          <p>{errorMsg}</p>
          <div className="lc-error-actions">
            <button type="button" className="lc-refresh-btn" onClick={() => loadStats(true)}>
              Retry Sync
            </button>
            <a
              href={`https://leetcode.com/u/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="lc-profile-link"
            >
              View on LeetCode ↗
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="lc-main-grid">
            {/* Custom Concentric Orbital Ring Gauge */}
            <div className="lc-orbit-gauge">
              <svg viewBox="0 0 140 140" className="lc-svg">
                {rings.map((ring) => {
                  const circ = 2 * Math.PI * ring.r;
                  const dash = circ * Math.max(ring.pct, ring.solved > 0 ? 0.04 : 0);
                  return (
                    <g key={ring.key}>
                      <circle
                        cx="70"
                        cy="70"
                        r={ring.r}
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="6"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r={ring.r}
                        fill="none"
                        stroke={ring.color}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${dash} ${circ}`}
                        transform="rotate(-90 70 70)"
                        style={{ filter: `drop-shadow(0 0 6px ${ring.color}88)` }}
                      />
                    </g>
                  );
                })}
              </svg>
              <div className="lc-gauge-center">
                <span className="lc-total-num">{stats?.totalSolved ?? 0}</span>
                <span className="lc-total-sub">SOLVED</span>
              </div>
            </div>

            {/* Difficulty Bars + Rank Metrics */}
            <div className="lc-breakdown">
              {rings.map((ring) => {
                const widthPct = ring.total > 0 ? Math.min(100, (ring.solved / ring.total) * 100) : 0;
                return (
                  <div key={ring.key} className="lc-diff-row">
                    <div className="lc-diff-top">
                      <span className="lc-diff-name" style={{ color: ring.color }}>
                        {ring.key}
                      </span>
                      <span className="lc-diff-count">
                        <strong>{ring.solved}</strong> / {ring.total || '—'}
                      </span>
                    </div>
                    <div className="lc-diff-track">
                      <div
                        className="lc-diff-fill"
                        style={{
                          width: `${Math.max(widthPct, ring.solved > 0 ? 3 : 0)}%`,
                          background: ring.color,
                          boxShadow: `0 0 10px ${ring.color}66`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              <div className="lc-kpi-strip">
                <div className="lc-kpi">
                  <span className="lc-kpi-label">GLOBAL RANK</span>
                  <span className="lc-kpi-val">
                    {stats?.ranking ? `#${stats.ranking.toLocaleString()}` : '—'}
                  </span>
                </div>
                <div className="lc-kpi">
                  <span className="lc-kpi-label">ACCEPTANCE</span>
                  <span className="lc-kpi-val">
                    {stats?.acceptanceRate != null ? `${stats.acceptanceRate}%` : '—'}
                  </span>
                </div>
                <div className="lc-kpi">
                  <span className="lc-kpi-label">ACTIVE DAYS</span>
                  <span className="lc-kpi-val">{displayActiveDays || '—'}</span>
                </div>
                <div className="lc-kpi">
                  <span className="lc-kpi-label">STREAK</span>
                  <span className="lc-kpi-val">{displayStreak ? `${displayStreak}d` : '0d'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Compact 26-Week Cosmic Submission Heatmap */}
          <div className="lc-heatmap-wrap">
            <div className="lc-heatmap-head">
              <span>6-MONTH SUBMISSION STAR-MAP</span>
              <span>{calendarInfo.totalSubmissions90d} in last 90d</span>
            </div>
            <div className="lc-heatmap-grid">
              {calendarInfo.cells.map((cell) => {
                const intensity = cell.count > 0 ? Math.min(1, 0.25 + (cell.count / calendarInfo.maxDay) * 0.75) : 0;
                return (
                  <div
                    key={cell.date}
                    className="lc-heat-cell"
                    title={`${cell.date}: ${cell.count} submission${cell.count === 1 ? '' : 's'}`}
                    style={{
                      background:
                        cell.count > 0
                          ? `rgba(74, 158, 202, ${intensity.toFixed(2)})`
                          : 'rgba(255, 255, 255, 0.05)',
                      boxShadow: cell.count > 0 ? `0 0 6px rgba(126, 206, 244, ${(intensity * 0.6).toFixed(2)})` : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {stats?.recentSubmissions?.length > 0 && (
            <div className="lc-recent">
              <div className="lc-heatmap-head">
                <span>RECENT ACCEPTED</span>
              </div>
              <div className="lc-recent-list">
                {Array.from(
                  new Map(stats.recentSubmissions.map((s) => [s.titleSlug, s])).values()
                )
                  .slice(0, 2)
                  .map((sub) => (
                  <a
                    key={sub.id || sub.titleSlug}
                    href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lc-recent-item"
                  >
                    <span>{sub.title}</span>
                    <span className="lc-lang-pill">{sub.lang}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="lc-footer-meta">
            <span>
              Synced: {stats?.fetchedAt ? new Date(stats.fetchedAt).toLocaleTimeString() : 'just now'}
            </span>
            <span>Source: {stats?.source}</span>
          </div>
        </>
      )}
    </div>
  );
}
