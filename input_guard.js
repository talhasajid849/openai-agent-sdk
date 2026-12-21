import "dotenv/config";
import {
  Agent,
  InputGuardrailTripwireTriggered,
  run,
  tool,
} from "@openai/agents";
import z from "zod";

const mathInputAgent = new Agent({
  name: "Math query checker",
  instructions: `You are an input guardrials agent that checks if the user is a math related query or not
    Rules:
    - The question has to be strictly a maths equation only.
    - Reject any other kind of the request even if related to math.
    `,
  outputType: z.object({
    isvalidateMathsQuestion: z
      .boolean()
      .describe("If the question is a maths question"),
    reason: z.string().describe("Reason to reject"),
  }),
});

const mathInputGuardrial = {
  name: "Math Homework Guardrail",
  execute: async ({ input }) => {
    const result = await run(mathInputAgent, input);
    return {
      outputInfo: result.finalOutput.reason,
      tripwireTriggered: !result.finalOutput.isvalidateMathsQuestion,
    };
  },
};

const mathAgent = new Agent({
  name: "Maths Agent",
  instructions: "You are an expert math ai agent",
  inputGuardrails: [mathInputGuardrial],
});

async function main(query = "") {
  try {
    const result = await run(mathAgent, query);
    console.log(`Result: `, result.finalOutput);
  } catch (e) {
    if (e instanceof InputGuardrailTripwireTriggered) {
      console.log(`invalid input: REjected because ${e.message}`);
    }
  }
}

main("What is 2 + 2 * 8 = ");
