import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import axios from "axios";
import z from "zod";
import { Resend } from "resend";
import readline from "node:readline/promises";

const resend = new Resend(process.env.RESEND_API_KEY);

const getWeatherTool = tool({
  name: "get_weather",
  description: "return the current weather information of the given city",
  parameters: z.object({
    city: z.string().describe("name of the city"),
  }),
  execute: async function ({ city }) {
    const url = `https://wttr.in/${encodeURIComponent(city.trim().toLowerCase())}?format=j1`;
    const response = await axios.get(url, { responseType: "text" });
    return `The weather of ${city} is ${response.data}`;
  },
});

const sendEmailTool = tool({
  name: "send_email",
  description: "Send an email to the user",
  parameters: z.object({
    to: z.string().email().describe("recipient email address"),
    subject: z.string().describe("email subject line"),
    html: z.string().describe("html body for the email"),
  }),
  needsApproval: true,
  execute: async ({ to, subject, html }) => {
    const { data, error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to,
      subject,
      html,
    });

    if (error) {
      return `Failed to send email: ${error.message}`;
    }

    return `Email sent successfully (id: ${data?.id})`;
  },
});

const agent = new Agent({
  name: "Wheather email agent",
  instructions: `Your are expert agent in getting the weather info and sedning to the user`,
  tools: [getWeatherTool, sendEmailTool],
});

async function askForUserConfermation(ques: string) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const answer = await rl.question(`${ques} (y/n): `);
  const normalizedAnswer = answer.toLowerCase();
  rl.close();
  return normalizedAnswer === "y" || normalizedAnswer === "yes";
}

async function main(q: string) {
  let result = await run(agent, q);
  let hasIntresption = result.interruptions.length > 0;
  while (hasIntresption) {
    const currentState = result.state;
    for (const intrupt of result.interruptions) {
      if (intrupt.type === "tool_approval_item") {
        const isAllowed = await askForUserConfermation(
          `Agent ${intrupt.agent.name} is aasking for calling tool ${intrupt.name} with args ${intrupt.arguments}`,
        );
        if(isAllowed){
            currentState.approve(intrupt)
        }else {
            currentState.reject(intrupt)
        }

        result = await run(agent, currentState)
        hasIntresption = result.interruptions?.length > 0
      }
    }
  }
}

main("Waht is the weather of the lahore and karachi and send it to the emailhjkh@gmail.com");
