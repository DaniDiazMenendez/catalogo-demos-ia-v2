import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'dist';
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

async function writeVersioned(name, content, directory = output) {
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const filename = name.replace(/(\.[^.]+)$/, `.${hash}$1`);
  await writeFile(join(directory, filename), content);
  return filename;
}

const dataName = await writeVersioned('data.js', await readFile('data.js', 'utf8'));
const voiceName = await writeVersioned('voice.js', await readFile('voice.js', 'utf8'));
const app = (await readFile('app.js', 'utf8'))
  .replace("'./data.js'", `'./${dataName}'`)
  .replace("'./voice.js'", `'./${voiceName}'`);
const appName = await writeVersioned('app.js', app);
const styleName = await writeVersioned('style.css', await readFile('style.css', 'utf8'));
const html = (await readFile('index.html', 'utf8'))
  .replace('src="app.js"', `src="${appName}"`)
  .replace('href="style.css"', `href="${styleName}"`);
await writeFile(join(output, 'index.html'), html);
await cp('previews', join(output, 'previews'), { recursive: true });

const demoDirectory = join(output, 'orbita');
await mkdir(demoDirectory, { recursive: true });
const modelName = await writeVersioned('model.js', await readFile('orbita/model.js', 'utf8'), demoDirectory);
const demoApp = (await readFile('orbita/app.js', 'utf8')).replace("'./model.js'", `'./${modelName}'`);
const demoAppName = await writeVersioned('app.js', demoApp, demoDirectory);
const demoStyleName = await writeVersioned('style.css', await readFile('orbita/style.css', 'utf8'), demoDirectory);
const demoHtml = (await readFile('orbita/index.html', 'utf8'))
  .replace('src="app.js"', `src="${demoAppName}"`)
  .replace('href="style.css"', `href="${demoStyleName}"`);
await writeFile(join(demoDirectory, 'index.html'), demoHtml);
await cp('orbita/icon.svg', join(demoDirectory, 'icon.svg'));

const serviceDirectory = join(output, 'servicios');
await mkdir(serviceDirectory, { recursive: true });
const serviceModelName = await writeVersioned('model.js', await readFile('servicios/model.js', 'utf8'), serviceDirectory);
const serviceApp = (await readFile('servicios/app.js', 'utf8'))
  .replace("'./model.js'", `'./${serviceModelName}'`);
const serviceAppName = await writeVersioned('app.js', serviceApp, serviceDirectory);
const serviceStyleName = await writeVersioned('style.css', await readFile('servicios/style.css', 'utf8'), serviceDirectory);
const serviceHtml = (await readFile('servicios/index.html', 'utf8'))
  .replace('src="app.js"', `src="${serviceAppName}"`)
  .replace('href="style.css"', `href="${serviceStyleName}"`);
await writeFile(join(serviceDirectory, 'index.html'), serviceHtml);
await cp('servicios/error-equipo.svg', join(serviceDirectory, 'error-equipo.svg'));
