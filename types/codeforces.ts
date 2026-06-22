export type CodeforcesStatus = "OK" | "FAILED";

export interface CodeforcesApiResponse<T> {
  status: CodeforcesStatus;
  result?: T;
  comment?: string;
}

export interface CodeforcesUser {
  handle: string;
  rating?: number;
  maxRating?: number;
  rank?: string;
  maxRank?: string;
  contribution: number;
  friendOfCount: number;
  avatar?: string;
  titlePhoto?: string;
  lastOnlineTimeSeconds?: number;
  registrationTimeSeconds?: number;
}

export interface CodeforcesRatingChange {
  contestId: number;
  contestName: string;
  handle: string;
  rank: number;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
}

export interface CodeforcesProblem {
  contestId?: number;
  problemsetName?: string;
  index: string;
  name: string;
  type: string;
  points?: number;
  rating?: number;
  tags: string[];
}

export interface CodeforcesProblemStatistics {
  contestId?: number;
  index: string;
  solvedCount: number;
}

export interface CodeforcesSubmission {
  id: number;
  contestId?: number;
  creationTimeSeconds: number;
  relativeTimeSeconds: number;
  problem: CodeforcesProblem;
  author: {
    contestId?: number;
    members: Array<{ handle: string }>;
    participantType: string;
    ghost: boolean;
    startTimeSeconds?: number;
  };
  programmingLanguage: string;
  verdict?: string;
  testset: string;
  passedTestCount: number;
  timeConsumedMillis: number;
  memoryConsumedBytes: number;
}

export interface CodeforcesProblemset {
  problems: CodeforcesProblem[];
  problemStatistics: CodeforcesProblemStatistics[];
}

export interface CodeforcesBundle {
  user: CodeforcesUser;
  rating: CodeforcesRatingChange[];
  submissions: CodeforcesSubmission[];
  problemset: CodeforcesProblemset;
}

export interface NormalizedProfile {
  handle: string;
  rating: number | null;
  maxRating: number | null;
  rank: string;
  maxRank: string;
  avatar?: string;
  titlePhoto?: string;
  totalSolved: number;
  recentSubmissions: CodeforcesSubmission[];
  ratingHistory: CodeforcesRatingChange[];
}
