const { clerkClient, createClerkClient } = require('@clerk/clerk-sdk-node');
const config = require('../../config/env');

// Initialize Clerk client with secret key from .env
const clerk = createClerkClient({ secretKey: config.clerk?.secretKey || process.env.CLERK_SECRET_KEY });

/**
 * Express Middleware to verify Clerk JWT Token
 * Ensures that req.user is populated with the Clerk userId
 */
const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, error: 'Unauthorized: Missing or invalid token' });
        }

        const token = authHeader.split(' ')[1];

        // Verify the token using Clerk SDK
        const jwtPayload = await clerk.verifyToken(token);

        if (!jwtPayload.sub) {
            return res.status(401).json({ success: false, error: 'Unauthorized: Invalid token payload' });
        }

        // Attach userId to request
        req.user = { id: jwtPayload.sub };

        next();
    } catch (error) {
        console.error('Clerk Auth Error:', error.message);
        return res.status(401).json({ success: false, error: 'Unauthorized: Token verification failed' });
    }
};

module.exports = { requireAuth };
