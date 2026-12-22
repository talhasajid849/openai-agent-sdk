import { Agent, run } from "@openai/agents";
import "dotenv/config";


const agent = new Agent({
    name: 'Stroyteller',
    instructions: 
    `You are a storyteller. You will be given a topic and you will tell a story about it.`
})

async function* streamOutput(q:string) {
    const result = await run(agent, q, {stream: true})
    const stream = result.toTextStream()

    for await (const val of stream) {
        yield {isCompleted: false, value: val}
    }

    yield {isCompleted: true, value: result.finalOutput}
}


async function main(query:string) {
    for await (const o  of streamOutput(query)) {
        console.log(o)
    }
    // const result = await run(agent, query, {stream: true})
    // result.toTextStream({compatibleWithNodeStreams: true}).pipe(process.stdout)

    // const stream= result.toTextStream()

    // for await (const val of stream){
    //     console.log(val)
    // }
}

main('In 300 words tell me story about the ghost')