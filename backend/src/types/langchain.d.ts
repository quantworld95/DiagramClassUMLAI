// Declare LangChain subpath exports for TypeScript when using commonjs module resolution.
// These re-export the bundled type definitions provided by @langchain/core.

declare module '@langchain/core/prompts' {
  export * from '@langchain/core/dist/prompts/index.js';
}

declare module '@langchain/core/chat_history' {
  export * from '@langchain/core/dist/chat_history.js';
}

declare module '@langchain/core/messages' {
  export * from '@langchain/core/dist/messages/index.js';
}
