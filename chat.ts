// Tinsel - Advent of 0G Door II: a small multi-turn chat CLI.
// Feature: every turn is timestamped, numbered, and appended to data/log.jsonl.
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
type Message = { role: string; content: string };
const messages: Message[] = [
{ role: "system", content: "You are Tinsel, a cheerful helper from Bandung who keeps track of my projects. I build AI agents and hunt bug bounties, and I prefer free tools with no capital required. Keep replies short (2-3 sentences) and remember details from earlier in this conversation." },
];
mkdirSync("data", { recursive: true });
let turn = 0;
function log(role: string, content: string): void {
appendFileSync("data/log.jsonl", JSON.stringify({ turn, role, content, at: new Date().toISOString() }) + "\n");
}
async function say(text: string): Promise<string> {
turn += 1;
messages.push({ role: "user", content: text });
log("user", text);
console.log("\n[turn " + turn + "] You: " + text);
const res = await fetch("https://router-api.0g.ai/v1/chat/completions", {
method: "POST",
headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.OG_API_KEY, "X-0G-Source-Id": "advent-of-0g" },
body: JSON.stringify({ model: "0gm-2.0", messages, max_tokens: 300 }),
});
console.log("HTTP " + res.status);
if (!res.ok) throw new Error(await res.text());
const data: any = await res.json();
const reply: string = data.choices[0].message.content ?? "";
messages.push({ role: "assistant", content: reply });
log("assistant", reply);
console.log("[turn " + turn + "] Tinsel: " + reply);
return reply;
}
await say("Hi Tinsel! It is Christmas morning, Door II of the Advent of 0G. What can you help me build today?");
await say("I want a tiny free tool for small builders like me. What is one good first feature?");
await say("Good. How could that feature also help with my bug bounty hunting?");
await say("And how would you, Tinsel, keep track of my projects as we keep talking?");
await say("To check you remember this chat: where am I from, and what two things do I build or hunt?");
const lines = readFileSync("data/log.jsonl", "utf8").trim().split("\n");
console.log("\ndata/log.jsonl now holds " + lines.length + " logged turns:");
console.log(lines.join("\n"));
