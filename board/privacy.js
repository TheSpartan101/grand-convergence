// The page that says what the world's board keeps, for how long, and who looks after it. The name and the address come from the host's settings, so neither is in this public project.
import { KEEP, TOP } from './board.js';
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const privacy = ({ OWNER, CONTACT }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The world’s board: what is kept</title>
<style>body{margin:0;background:#1c121e;color:#f3e6cf;font:18px/1.55 system-ui,sans-serif}main{max-width:40em;margin:auto;padding:28px 20px 60px}h1{font-size:30px;line-height:1.2;color:#ffdf8c}h2{font-size:21px;margin:30px 0 6px;color:#ffdf8c}a{color:#ffd873}li{margin:5px 0}</style></head><body><main>
<h1>The world’s board: what is kept, and by whom</h1>
<p>You do not have to use the world’s board. The game plays the same without it, and nothing is sent until you press the button that says so.</p>
<h2>What is kept</h2>
<ul><li>The day, and your points.</li><li>The ready-made name you picked, such as “Patient Crab of Lanternquay”. Please do not use the board if you would mind somebody guessing that name is you.</li><li>A scrambled copy of a key. The key itself stays in your own browser, and its only use is to take your score down.</li></ul>
<p>Only the best ${TOP} scores of a day are listed. Any other is added to a count and nothing else about it is kept. Your moves are checked, then forgotten.</p>
<p>There are no accounts, no adverts and no tracking. Nothing joins one day’s score to another’s, and your own name, your age and where you are are never asked for.</p>
<h2>How long</h2>
<p>${KEEP} days. Then it is deleted by itself. Letters are deleted within a year of being answered.</p>
<h2>Who sees it</h2>
<p>Everybody who opens the board sees the names and the points. Cloudflare runs the computers it lives on, and stores the scores in the European Union. Like the host of any website, it sees the internet address you call from, and may answer you from a computer near you. The board itself uses that address for a minute at most, to stop floods, and does not write it down. Letters to the address below are carried by AgentMail.</p>
<h2>Who looks after it</h2>
<p>${esc(OWNER)} is responsible for the board. Write to <a href="mailto:${esc(CONTACT)}">${esc(CONTACT)}</a>.</p>
<h2>Why, in the law’s words</h2>
<p>The lawful basis is “legitimate interests”: running a board of scores for the players who ask to be on it, with as little about them as will do.</p>
<h2>What you can ask for</h2>
<p>To take a score down, press “Take it down” on the page of the Day’s Table, in the browser you sent it from. You can also write, and ask to see what is kept, to have it put right or deleted, or to object to it being kept. Say which day and which name. You will have an answer within a month.</p>
<p>If you are not happy with the answer, you can complain to the Information Commissioner’s Office, at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.</p>
<h2>If you are young</h2>
<p>The board shows a made-up name and a number, and that is all anybody can learn from it. If you change your mind, press “Take it down”, or ask a grown-up to write to us.</p>
</main></body></html>`;
