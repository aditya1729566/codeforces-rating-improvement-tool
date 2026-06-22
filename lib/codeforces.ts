import type {
  CodeforcesApiResponse,
  CodeforcesBundle,
  CodeforcesProblemset,
  CodeforcesRatingChange,
  CodeforcesSubmission,
  CodeforcesUser,
} from "@/types/codeforces";

const BASE_URL = "https://codeforces.com/api";

export class CodeforcesError extends Error {
  constructor(
    message: string,
    public readonly kind: "not_found" | "api_failure",
  ) {
    super(message);
  }
}

export async function fetchCodeforcesBundle(handle: string): Promise<CodeforcesBundle> {
  const safeHandle = encodeURIComponent(handle.trim());

  const users = await fetchCodeforces<CodeforcesUser[]>(`user.info?handles=${safeHandle}`);
  const user = users[0];
  if (!user) {
    throw new CodeforcesError("Codeforces handle not found.", "not_found");
  }

  const [rating, submissions, problemset] = await Promise.all([
    fetchCodeforces<CodeforcesRatingChange[]>(`user.rating?handle=${safeHandle}`, true),
    fetchCodeforces<CodeforcesSubmission[]>(`user.status?handle=${safeHandle}&from=1&count=1000`),
    fetchCodeforces<CodeforcesProblemset>("problemset.problems"),
  ]);

  return {
    user,
    rating,
    submissions,
    problemset,
  };
}

async function fetchCodeforces<T>(path: string, tolerateFailure = false): Promise<T> {
  const response = await fetch(`${BASE_URL}/${path}`, {
    cache: "no-store",
  });

  let payload: CodeforcesApiResponse<T> | null = null;

  try {
    payload = (await response.json()) as CodeforcesApiResponse<T>;
  } catch {
    payload = null;
  }

  if (!response.ok && payload === null) {
    if (tolerateFailure) {
      return [] as T;
    }

    throw new CodeforcesError("Could not fetch Codeforces data. Try again later.", "api_failure");
  }

  if (payload === null || payload.status !== "OK" || payload.result === undefined) {
    if (tolerateFailure) {
      return [] as T;
    }

    const kind = payload?.comment?.toLowerCase().includes("not found") ? "not_found" : "api_failure";
    throw new CodeforcesError(
      kind === "not_found"
        ? "Codeforces handle not found."
        : "Could not fetch Codeforces data. Try again later.",
      kind,
    );
  }

  return payload.result;
}
