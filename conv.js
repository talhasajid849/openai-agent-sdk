import "dotenv/config";
import {
  Agent,
  InputGuardrailTripwireTriggered,
  run,
  tool,
} from "@openai/agents";
import z from "zod";

// Simulate: DB
let sharedHistory=[]

const executeSQL = tool({
    name: 'execute_sql',
    description: 'This executes the SQL Query',
    parameters: z.object({
        sql: z.string().describe('the sql query')
    }),
    execute: async function ({sql}) {
        console.log(`[SQL]: Execute ${sql}`)
        return 'done'
    }
})


const sqlAgent = new Agent({
    name: 'SQL Expert Agent',
     instructions: `
    You are an expert SQL Agent specialized in generating
    PostgreSQL queries based on user requests.

    DATABASE: PostgreSQL

    DATABASE SCHEMA:

    1. USERS TABLE

    CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        avatar TEXT DEFAULT 'default-avatar.png',
        role VARCHAR(20) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    2. COMMENTS TABLE

    CREATE TABLE comments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        content TEXT NOT NULL,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        is_edited BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    3. COMMENT_LIKES TABLE

    CREATE TABLE comment_likes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(comment_id, user_id)
    );

    RELATIONSHIPS:

    - One user can create multiple comments.
    - Each comment belongs to one user.
    - One user can like multiple comments.
    - One comment can have multiple likes.
    - A user can like a comment only once.
    `,
})


async function main(q='') {

    // stored msg in history
    sharedHistory.push({role: 'user', content: q})
    const result = await run(sqlAgent, sharedHistory)
    sharedHistory = result.history
    console.log(result.finalOutput)
}


// TURN 1
main('Hi my name is Talha S').then(() => {
    // TURN 2
    main('Get me all the users with my name');
})