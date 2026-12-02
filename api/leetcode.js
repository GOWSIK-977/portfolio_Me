const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql';

const QUERY = `
  query getUserTelemetry($username: String!, $year: Int) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
        realName
      }
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      userCalendar(year: $year) {
        streak
        totalActiveDays
        submissionCalendar
      }
    }
    recentAcSubmissionList(username: $username, limit: 5) {
      id
      title
      titleSlug
      timestamp
      lang
    }
  }
`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const rawUsername = req.query?.username || 'Gowsik_977';
  const username = String(rawUsername).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!username) {
    return res.status(400).json({ error: 'Invalid LeetCode username' });
  }

  try {
    const response = await fetch(LEETCODE_GRAPHQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: `https://leetcode.com/u/${username}/`,
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioTelemetry/1.0)',
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { username, year: new Date().getUTCFullYear() },
      }),
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: `Upstream HTTP ${response.status}` });
    }

    const json = await response.json();
    const user = json?.data?.matchedUser;
    if (!user) {
      return res.status(404).json({ error: 'LeetCode user not found' });
    }

    const totals = Object.fromEntries(
      (json?.data?.allQuestionsCount || []).map((q) => [q.difficulty, q.count])
    );
    const acList = user.submitStats?.acSubmissionNum || [];
    const totalSubList = user.submitStats?.totalSubmissionNum || [];
    const acMap = Object.fromEntries(acList.map((s) => [s.difficulty, s]));
    const subMap = Object.fromEntries(totalSubList.map((s) => [s.difficulty, s]));

    let submissionCalendar = {};
    try {
      submissionCalendar = JSON.parse(user.userCalendar?.submissionCalendar || '{}');
    } catch {
      submissionCalendar = {};
    }

    const totalSubmissions = subMap.All?.submissions || 0;
    const acceptedSubmissions = acMap.All?.submissions || 0;
    const acceptanceRate =
      totalSubmissions > 0 ? Number(((acceptedSubmissions / totalSubmissions) * 100).toFixed(1)) : null;

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({
      source: 'leetcode-graphql',
      username: user.username,
      totalSolved: acMap.All?.count ?? 0,
      totalQuestions: totals.All ?? 0,
      easySolved: acMap.Easy?.count ?? 0,
      totalEasy: totals.Easy ?? 0,
      mediumSolved: acMap.Medium?.count ?? 0,
      totalMedium: totals.Medium ?? 0,
      hardSolved: acMap.Hard?.count ?? 0,
      totalHard: totals.Hard ?? 0,
      ranking: user.profile?.ranking ?? null,
      reputation: user.profile?.reputation ?? 0,
      acceptanceRate,
      streak: user.userCalendar?.streak ?? null,
      totalActiveDays: user.userCalendar?.totalActiveDays ?? null,
      submissionCalendar,
      recentSubmissions: json?.data?.recentAcSubmissionList || [],
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(502).json({ error: err?.message || 'Failed to fetch LeetCode data' });
  }
}
