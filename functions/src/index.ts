/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
import {onRequest} from "firebase-functions/https";
import {onDocumentWritten} from "firebase-functions/v2/firestore";
import * as logger from "firebase-functions/logger";

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Update user stats when a timer session is completed
export const onTimerSessionCompleted = onDocumentWritten(
  "timerSessions/{sessionId}",
  async (event) => {
    const sessionData = event.data?.after?.data();
    const previousData = event.data?.before?.data();
    
    // Only process if session was just completed
    if (sessionData?.completedAt && !previousData?.completedAt) {
      const userId = sessionData.userId;
      const duration = sessionData.duration;
      
      logger.info(`Updating stats for user ${userId} after completing ${duration} minute session`);
      
      // Here you would update the user's stats in Firestore
      // This is a placeholder for the actual implementation
      // You can add the logic to update userStats collection
    }
  }
);

// API endpoint for getting user statistics
export const getUserStats = onRequest(async (request, response) => {
  try {
    const { userId } = request.query;
    
    if (!userId) {
      response.status(400).send({ error: "User ID is required" });
      return;
    }
    
    logger.info(`Getting stats for user ${userId}`);
    
    // Here you would fetch and return user stats from Firestore
    // This is a placeholder for the actual implementation
    
    response.json({ 
      message: "Stats retrieved successfully",
      userId: userId
    });
  } catch (error) {
    logger.error("Error getting user stats:", error);
    response.status(500).send({ error: "Internal server error" });
  }
});

// Health check endpoint
export const healthCheck = onRequest((request, response) => {
  response.json({ 
    status: "healthy", 
    timestamp: new Date().toISOString(),
    service: "Bible Focus App Functions"
  });
});
