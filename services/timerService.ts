import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { TimerSession, TimerStats } from "../types";

export class TimerService {
  // Test function to check Firestore connectivity
  static async testConnection(): Promise<boolean> {
    try {
      console.log("Testing Firestore read access...");
      const testQuery = query(collection(db, "timerSessions"), limit(1));
      await getDocs(testQuery);
      console.log("Firestore read access successful");
      return true;
    } catch (error) {
      console.error("Firestore read access failed:", error);
      return false;
    }
  }

  static async createSession(
    userId: string,
    duration: number,
    scripture?: string
  ): Promise<string> {
    try {
      // Test basic Firestore connection first
      console.log("Testing Firestore connection...");
      console.log("DB instance:", db);
      console.log("Collection reference:", collection(db, "timerSessions"));

      const session = {
        userId,
        duration,
        scripture: scripture || "",
        focus: "Focus Session",
        createdAt: Timestamp.now(),
        startedAt: Timestamp.now(),
        status: "active",
        tags: [],
        notes: "",
      };

      console.log("Creating session with data:", session);
      console.log("Collection path: timerSessions");

      const docRef = await addDoc(collection(db, "timerSessions"), session);
      console.log("Document created successfully with ID:", docRef.id);
      return docRef.id;
    } catch (error) {
      console.error("Firestore error details:", error);
      console.error("Error code:", (error as any).code);
      console.error("Error message:", (error as any).message);
      console.error("Full error object:", error);
      throw new Error(`Failed to create session: ${error}`);
    }
  }

  static async completeSession(sessionId: string): Promise<void> {
    try {
      const sessionRef = doc(db, "timerSessions", sessionId);
      await updateDoc(sessionRef, {
        completedAt: Timestamp.now(),
        status: "completed",
      });
    } catch (error) {
      console.error("Firestore error details:", error);
      throw new Error(`Failed to complete session: ${error}`);
    }
  }

  static async getUserSessions(
    userId: string,
    limitCount: number = 50
  ): Promise<TimerSession[]> {
    try {
      const q = query(
        collection(db, "timerSessions"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        limit(limitCount)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Convert Firestore Timestamps to Date objects for the interface
          createdAt: data.createdAt?.toDate() || new Date(),
          startedAt: data.startedAt?.toDate() || new Date(),
          pausedAt: data.pausedAt?.toDate() || undefined,
          completedAt: data.completedAt?.toDate() || undefined,
          interruptedAt: data.interruptedAt?.toDate() || undefined,
        } as TimerSession;
      });
    } catch (error) {
      throw new Error(`Failed to get user sessions: ${error}`);
    }
  }

  static async getUserStats(userId: string): Promise<TimerStats> {
    try {
      const sessions = await this.getUserSessions(userId, 1000);

      if (sessions.length === 0) {
        return {
          userId,
          totalSessions: 0,
          totalMinutes: 0,
          averageSessionLength: 0,
          longestStreak: 0,
          currentStreak: 0,
          weeklyGoal: 0,
          weeklyProgress: 0,
          monthlyGoal: 0,
          monthlyProgress: 0,
          lastUpdated: new Date(),
        };
      }

      const completedSessions = sessions.filter(
        (s) => s.status === "completed"
      );
      const totalMinutes = completedSessions.reduce(
        (sum, session) => sum + session.duration,
        0
      );
      const averageSessionLength = totalMinutes / completedSessions.length;

      // Calculate streaks
      const { longestStreak, currentStreak } =
        this.calculateStreaks(completedSessions);

      return {
        userId,
        totalSessions: completedSessions.length,
        totalMinutes,
        averageSessionLength: Math.round(averageSessionLength * 10) / 10,
        longestStreak,
        currentStreak,
        lastSessionDate: completedSessions[0]?.completedAt,
        weeklyGoal: 0, // TODO: Implement weekly goals
        weeklyProgress: 0, // TODO: Implement weekly progress
        monthlyGoal: 0, // TODO: Implement monthly goals
        monthlyProgress: 0, // TODO: Implement monthly progress
        lastUpdated: new Date(),
      };
    } catch (error) {
      throw new Error(`Failed to get user stats: ${error}`);
    }
  }

  private static calculateStreaks(sessions: TimerSession[]): {
    longestStreak: number;
    currentStreak: number;
  } {
    if (sessions.length === 0) return { longestStreak: 0, currentStreak: 0 };

    const sortedSessions = sessions.sort(
      (a, b) =>
        new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime()
    );

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let lastDate: Date | null = null;

    for (const session of sortedSessions) {
      const sessionDate = new Date(session.completedAt!);
      const sessionDay = new Date(
        sessionDate.getFullYear(),
        sessionDate.getMonth(),
        sessionDate.getDate()
      );

      if (!lastDate) {
        lastDate = sessionDay;
        tempStreak = 1;
        currentStreak = 1;
      } else {
        const lastDay = new Date(
          lastDate.getFullYear(),
          lastDate.getMonth(),
          lastDate.getDate()
        );
        const diffTime = Math.abs(sessionDay.getTime() - lastDay.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          tempStreak++;
          if (tempStreak === 1) currentStreak = tempStreak;
        } else if (diffDays > 1) {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
          if (currentStreak === 0) currentStreak = 1;
        }
      }

      lastDate = sessionDay;
    }

    longestStreak = Math.max(longestStreak, tempStreak);

    return { longestStreak, currentStreak };
  }
}
