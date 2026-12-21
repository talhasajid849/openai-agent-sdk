import "dotenv/config";
import {
  Agent,
  InputGuardrailTripwireTriggered,
  run,
  tool,
} from "@openai/agents";
import z from "zod";

const sqlGuardrailsAgent = new Agent({
    name: 'SQL Guardrails',
    instructions: `
     Check if query is safe to execute. The query should be read only and do not be modified, delete or drop the table
    `,
    outputType: z.object({
        reason: z.string().optional().describe('reason if the query is unsafe.'),
        isSafe: z.boolean().describe('If the query is safe to execute')
    })
})

const sqlGuardrails = {
    name: 'SQL Guard',
    async execute ({ agentOutput }) {
        console.log('Agent Output', agentOutput)
        const result = await run(sqlGuardrailsAgent, agentOutput.sqlQuery);
        return {
            outputInfo: result.finalOutput.reason,
            tripwireTriggered: !result.finalOutput.isSafe
        }
    }
}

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
    outputType: z.object({
        sqlQuery: z.string().optional().describe('sql query')
    }),
    outputGuardrails: [sqlGuardrails]
})


async function main(q='') {
    const result = await run(sqlAgent, q)
    console.log(`Query`, result.finalOutput.sqlQuery)
}


main('delete all the users and comment')