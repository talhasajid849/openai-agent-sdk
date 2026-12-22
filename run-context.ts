import "dotenv/config";
import { Agent, run, tool, RunContext } from '@openai/agents'
import z from "zod";


const getUserInfoTool = tool({
    name: 'get_user_info',
    description: 'Gets the user info',
    parameters: z.object({}),
    execute: async (_, ctx?: RunContext<MyContext>): Promise<string> => {
        return `UserId=${ctx?.context.userId}\nUserName=${ctx?.context.userName}`
    }
})

interface MyContext {
    userId: string
    userName: string

    // we can hare how dependicies from db
}

const customerSupportAgent = new Agent<MyContext>({
    name: 'Customer Support Agent',
    tools: [getUserInfoTool],
    instructions: ({context}) => {
        return `You are an expert customer support agent`
    }
});


async function main(query:string, ctx: MyContext) {
    const result = await run(customerSupportAgent, query, {
        context: ctx,
    })
    console.log(`Result: `, result.finalOutput)
}


main("What is my name", {
  userId: "1",
  userName: "Talha S",
})
