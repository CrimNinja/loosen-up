# Loosen Up

A daily drawing warm-up for days when you don't know what to draw. It gives you one simple idea, gets your wrist and arm moving against a timer, and suggests what to practise later.

![The home screen: today's idea with its first shapes sketched in blue, the warm-up plan, and studies to draw later](docs/home.png)

## Get started

Download or clone this repository and open `index.html` in a browser. There is nothing to install or build, and it works offline.

## What it does

- **One idea a day.** There are 40 simple subjects, each with its first few construction shapes sketched in blue, so you never face a blank page. Ask for a different one, or stick to animals, things, plants, places or people.
- **A timed warm-up.** Choose 5, 10 or 20 minutes. It starts with your wrists, moves on to lines and ellipses, and ends with the day's idea. The longer sessions add boxes, cans and other solid forms.
- **Animated guides.** Every step shows the movement. Follow along on paper, or draw straight on the guide with a pen or mouse.
- **Something to draw later.** There are 25 longer studies, each aimed at one skill. Say what felt hardest after a warm-up and the next suggestions start there.
- **A list and a record.** Save ideas and studies for another day, and see which of the last four weeks' days you drew.

![The last step of a warm-up in dark mode: the first shapes of a frog, with a timer beside them](docs/session-dark.png)

## Keyboard shortcuts

These work during a warm-up.

| Key | Action |
| --- | --- |
| Space | Pause or resume |
| Left and right arrows | Change step |
| Ctrl+Z | Undo the last stroke |

## Your data

Your list, record and settings are saved in your browser and never leave it. Clearing the browser's site data erases them. Drawings are not kept after a session, so use **Save picture** for any you like.

## Add your own ideas

Ideas, exercises and studies are plain lists in [`js/content.js`](js/content.js). An idea looks like this:

```js
{ id: 'frog', kind: 'animal', what: 'a frog',
  start: 'A squashed oval, with two circles sitting on its top edge.',
  shapes: ['e 500 350 210 120', 'e 410 235 52', 'e 590 235 52'] },
```

`shapes` is the blue sketch, drawn on a 1000 x 600 sheet. The notation is explained at the top of the file.

## Development

It is plain HTML, CSS and JavaScript with no dependencies.

| File | Contents |
| --- | --- |
| `js/content.js` | Everything the app can suggest |
| `js/logic.js` | Daily picks, warm-up plans and dates |
| `js/guides.js` | Shape notation and the pencil animation |
| `js/pad.js` | The drawing surface |
| `js/app.js` | Screens, timer and saved state |

The tests need [Node.js](https://nodejs.org):

```sh
node --test
```

## License

[MIT](LICENSE)
