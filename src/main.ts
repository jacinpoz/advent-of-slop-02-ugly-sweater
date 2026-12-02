// The page: a freshly knitted ugly sweater and a button to knit another one.
import { drawSweater } from './sweater';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const canvas = document.createElement('canvas');
canvas.width = 1000;
canvas.height = 1000;
canvas.className = 'sweater';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'A knitted Lord of the Rings sweater: the Balrog facing Gandalf in the Mines of Moria');

const button = document.createElement('button');
button.type = 'button';
button.className = 'knit';
button.textContent = 'Knit another';

const hint = document.createElement('p');
hint.className = 'hint';
hint.textContent = 'Every knit is different. The Balrog is always there.';

app.append(canvas, button, hint);

const knit = (): void => {
  drawSweater(canvas);
  canvas.setAttribute('aria-label',
    'A knitted Lord of the Rings sweater: the Balrog facing Gandalf in the Mines of Moria, freshly knitted');
};

button.addEventListener('click', knit);
knit();
