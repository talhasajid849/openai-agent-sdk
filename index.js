import 'dotenv/config'
import { Agent, run } from '@openai/agents'


const helloAgent = new Agent({
    name: 'Hello Agent',
    instructions: 'You are agent that always says hello world!'
})

run(helloAgent, 'Hey There, My name is Talha').then((result) => {
    console.log(result.finalOutput)
})