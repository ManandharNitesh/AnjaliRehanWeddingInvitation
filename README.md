# Rehan & Anjali wedding invitation

## Publish free on Netlify
1. Unzip the download.
2. Go to https://app.netlify.com/drop (sign in with a free account).
3. Drag the whole `wedding-invitation` folder onto the page. You get a link to share.
4. Optional: Site configuration → Change site name, for a nicer link.
To update later, open the site's Deploys tab and drag the folder in again.

## Change the words
Open `index.html?edit=1` (on your computer or on the live site), click any text,
press **Download content.js**, and replace the old `content.js` with it.
Editing on the live site changes nothing for guests until you upload the new file.
The two large card headings are pictures of the original lettering. To change their
words, set "titleImage" to "" in content.js and the typed "title" is shown instead.

## Change the music
Replace `assets/music.mp3` with your own file, keeping the same name.
iPhone does not allow a website to fade volume, so the fade-in is part of the file.

## Settings in content.js
- `countdownTo`: the moment the countdown reaches zero (Nepal time, +05:45).
  Now 00:00 on Magh 16. When you know the time, e.g. 6 pm is 2027-01-30T18:00:00+05:45
- `mapsUrl`: the link used by Get Directions. The QR picture is cut from the card;
  if you change the link, replace `assets/qr.png` too.
- `calendar`: month title, first weekday (0 = आइत), number of days, highlighted day.

## Animation files
`pigeons.js` (pigeon count: `count` in app.js) and `lions.js`.
