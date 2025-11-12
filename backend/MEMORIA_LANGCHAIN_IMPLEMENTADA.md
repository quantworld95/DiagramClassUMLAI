

alcance edicio del diagrma clase uml de forma progresiva por comandos expresado e n lenguaje natural

1.input desde el controller :projectoid , diagrmacontext, usercomand
1.1 out put lista de acciones en formato json cada objeto
2.input del service  prject id diagrmmacontext,usercomand
3. input y mensajes en agente 
   input diagream context, y mensajes systemprompt, usercomand
4. adegente :su modelo zure oepn ai definido en modelo.file, tool definidido en toolfactory,
5. shortmemory and trim de langchain

6.el agente sera credo e invocado en un agentefile 
7. aquie te muestro un flujo :

es posible obteber  la lista de mensajes de los tools que se ejecuron en en  invocacion, como lista de tool messages , ya q eso utilizare para editar el diagrma 

import {
    createAgent,
    trimMessages,
    type AgentState,
} from "langchain";
import { MemorySaver } from "@langchain/langgraph";

// This function will be called every time before the node  aqui denbo solo incluir los
//ultimos 3 mensajes
const stateModifier = async (state: AgentState) => {
    return {
        messages: await trimMessages(state.messages, {
        strategy: "last",
        maxTokens: 384,
        startOn: "human",
        endOn: ["human", "tool"],
        tokenCounter: (msgs) => msgs.length,
        }),
    };
};

const checkpointer = new MemorySaver();
const agent = createAgent({
    model//ya esta defiinido
    tools//ya esta definido
    preModelHook: stateModifier,
    checkpointer,
});

await agent.invoke(
    { messages },
    { configurable: { thread_id: "1" } }
)

