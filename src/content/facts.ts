/**
 * Typed wrapper around content/facts.json: the product facts that the
 * JSON-LD, llms.txt and the docs pages share (platform, price, MCP
 * commands). One place, so the surfaces never disagree.
 */

import raw from "@content/facts.json";

export type Facts = typeof raw;

export const facts: Facts = raw;
