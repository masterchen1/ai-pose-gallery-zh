// Cloudflare Pages Function: /mcp
// Re-exports the Streamable HTTP MCP handler so the root /mcp route works on Cloudflare Pages
// (Pages maps functions/api/mcp.ts to /api/mcp only; this file maps functions -> /mcp).

export {
  handleMcp as onRequestPost,
  handleMcp as onRequestGet,
  handleMcp as onRequestOptions,
  handleMcp as onRequestDelete,
} from './api/mcp.ts'
