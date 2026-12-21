import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import z from "zod";
import { RECOMMENDED_PROMPT_PREFIX } from '@openai/agents-core/extensions';
import fs from 'node:fs/promises'


const fetchAvalaiablePlans = tool({
  name: "fetch_available_plans",
  description: "fetch the availble plans for internet",
  parameters: z.object({}),
  execute: async function () {
    return [
      { plan_id: "1", price_pkr: 399, speed: "30MB/s" },
      { plan_id: "2", price_pkr: 999, speed: "100MB/s" },
      { plan_id: "3", price_pkr: 1499, speed: "200MB/s" },
    ];
  },
});

const processRefund = tool({
    name: "process_refund",
    description: "Process a customer's refund request.",
    parameters: z.object({
        customerId: z.string().describe('id of the customer'),
        reason: z.string().describe('reason for refund')
    }),
    execute: async function ({customerId, reason}){
        await fs.appendFile(
            `./refunds.txt`,
            `Refund for the customer havig the ID ${customerId} for ${reason}`,
            'utf-8'
        );
        return {refundIssued: true}
    }
})


const refundAgent = new Agent({
    name: 'Refund Agent',
    instructions: `You are in expert to issuing refunds to the customer`,
    tools: [processRefund],
})

const salesAgent = new Agent({
  name: "Sales Agent",
  instructions: `
        You are an expert sales agent for an internet broadband company. 
        Talk to the user and help them with what they need.
    `,
  tools: [fetchAvalaiablePlans, 
    refundAgent.asTool({
        toolName: 'refund_expert',
        toolDescription: 'Handles refund questions and requests.'
    }),
  ],
});

const receptionistAgent =new Agent({
    name: 'Reception Agent',
    instructions: `
    ${RECOMMENDED_PROMPT_PREFIX}
    You are the customer facing agent expert in understanding what customer needs and then route or handoff them to the right agent`,
    handoffDescription: `You have two agents available:
     - salesAgent: Expert in handling queries like all plans and pricing available. Good for the new customers.
     - refundAgent: Expert in handling user queries for the existing customers and refund and help them.
    `,
    handoffs: [salesAgent, refundAgent]
})

async function main(query='') {
    const result = await run(receptionistAgent, query);
    console.log(`Result: `, result.finalOutput);
    console.log(`Hostory: `, result.history)
}

main(`Hwy there can you tell me the plans best for me`)