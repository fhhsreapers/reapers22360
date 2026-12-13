# Reapers 22360 website

Live site: https://fhhsreapers.github.io/reapers22360/ (once GitHub Pages is on)

## How to update the site (no coding needed)

Everything you see on the site comes from simple files in the `data` folder. To change something:

1. On GitHub, open the `data` folder and click the file you want (list below).
2. Click the pencil icon (Edit), change the text between the quotes, then click **Commit changes**.
3. Wait about a minute and refresh the site.

| File | What it controls |
|---|---|
| `data/site.json` | Team name, tagline, mission text, email, social links, newsletter/comics/podcast links, GoFundMe and sponsorship package links, hero video, team photo, and the Sponsors on/off switch |
| `data/team.json` | Team members on the About page |
| `data/highlights.json` | "Recent achievements" on the Home page |
| `data/robot.json` | The Robot page (Lil' Grim, CAD, iterations, features) |
| `data/outreach.json` | Outreach stats and events |
| `data/awards.json` | Awards and competition results |
| `data/gallery.json` | Gallery photos and their categories |
| `data/seasons.json` | Current season info, plus `legacy`: the stats row and award history (one block per season, medal is "1", "2", "3" or "trophy") |
| `data/sponsors.json` | Sponsor list |

### Adding photos
1. Open the `images` folder, click **Add file → Upload files**, and upload the photo (JPG or PNG, ideally under 500 KB, with no spaces in the name, e.g. `team-2026.jpg`).
2. In the data file, change the photo path to `images/team-2026.jpg`.

### Rules so nothing breaks
- Keep the quotes `" "` around text and the commas between items.
- To add a team member, copy one whole `{ ... }` block, paste it after a comma, and edit it.
- If the site goes blank after an edit, there's probably a missing comma or quote. Paste the file into https://jsonlint.com to find it.

### Turning on the Sponsors page
In `data/site.json`, change `"sponsorsEnabled": false` to `"sponsorsEnabled": true`.

### Contact form
By default the form opens the visitor's email app addressed to the team email. To have messages arrive without that, create a free form at https://formspree.io using the team email and put its ID (the part after `/f/`) into `"formspreeId"` in `data/site.json`.

### Hero video
Upload a short, muted MP4 (under ~10 MB) to `images`, then set `"heroVideo": "images/your-video.mp4"` in `data/site.json`.
Until there is a video, the home hero cycles the photos listed in `"heroReel"` in `data/site.json`. Add or remove paths there to change which photos show.

### Season "Now" rows
In `data/seasons.json`, each line in `"status"` is written as `"Label: value"` (for example `"Next event: League Meet 2, Jan 10"`). The part before the colon becomes the label.

### Version number
The footer shows the site version. Click it to see what changed in each update. The list lives in `data/changelog.json`.

## GoFundMe
Set `"gofundme"` in `data/site.json` to the full https link. Update `"gofundmeRaised"` and `"gofundmeGoal"` (plain numbers, no $ or commas) whenever the total changes, and the meter on Home and Sponsors follows. Leave the goal at 0 to show the card without a meter.
