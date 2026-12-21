import { Agent, run, tool } from "@openai/agents";
import { z } from 'zod';
import 'dotenv/config'
import axios from "axios";


const getWeaatherResultSchema = z.object({
    city: z.string().describe('name of the city'),
    degree_c: z.number().describe('the degree celcius of the temp'),
    condition: z.string().optional().describe('the condition of the weather'),
})


const getWeatherTool = tool({
    name: 'get_weather',
    description: 'return the current weather information of the given city',
    parameters: z.object({
        city: z.string().describe('name of the city')
    }),
    execute: async function ({city}) {
        const url = `https://wttr.in/${encodeURIComponent(city.trim().toLowerCase())}?format=j1`;
        const response = await axios.get(url, { responseType: 'text'})
        return `The weather of ${city} is ${response.data}`
    }
})

const sendEmailTool = tool({
    name: 'send_email',
    description: 'This tool send an email',
    parameters: z.object({
        toEmail: z.string().describe('email address to'),
        subject: z.string().describe('subject'),
        body: z.string().describe('body of the email')
    }),
    execute: async function (body, subject, toEmail) {
        
    }
})


const agent = new Agent({
    name: 'Weather Agent',
    instructions: `
        you are an expert weather agent that helps user to tell weather report
    `,
    tools: [getWeatherTool, sendEmailTool],
    outputType: getWeaatherResultSchema
})


async function main(query = '') {
    const result = await run(agent, query)
    console.log(`Result: `, result.finalOutput)
}

main('Waht is the weather of the Lahore?').catch(console.error);