import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTION_BANK } from './dist/question-bank.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(root, '..');
const source = path.join(root, 'content/team-content-catalog.json');
const template = path.join(root, 'team-preview-template.html');
const output = path.join(project, 'output/One_Character_Many_Sounds_Team_Preview.html');
const data = JSON.stringify(JSON.parse(await fs.readFile(source, 'utf8'))).replaceAll('<', '\\u003c');
const check = JSON.stringify(QUESTION_BANK.startingCheck).replaceAll('<', '\\u003c');
const html = (await fs.readFile(template, 'utf8')).replace('__CATALOG__', data).replace('__CHECK__', check);
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, html);
console.log(`${output}\n${Buffer.byteLength(html)} bytes · ${JSON.parse(data).counts.characters} candidate characters embedded`);
