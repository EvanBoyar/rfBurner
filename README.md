# rfBurner

rfBurner updates the firmware of a Yaesu FTDX1200 from a web page. It runs in Chrome on a Mac, Linux, or Windows computer, or on an Android phone, and there is nothing to install.

**Open it: https://evanboyar.github.io/rfBurner/**

> **This can destroy your radio.** rfBurner is provided as is, with absolutely no warranty of any kind. Using it could permanently damage your radio. Depending on your jurisdiction, it could also remove your ability to file a warranty claim.

So far rfBurner has been used on one real radio. Much of it has only been tested against simulated ones. It is not made or endorsed by Yaesu.

## What it does

- **Updates MAIN, DSP, and TFT.** Drop in Yaesu's zip, or a single `.SFL`, `.dat`, or `.bin` file. The app checks each part, reads which versions the radio has, and ticks what is out of date.
- **Changes the settings.** Read all 196 menus and the front panel controls into a list you can search, change as many as you like, and write them at once. Each one is read back, and you can undo them.
- **Saves and restores settings.** A MAIN update resets the radio, so the app saves the menus, memories, and keyer messages first and puts them back afterwards. You can also make and compare backups at any time.
- **Picks up after an interruption.** If an update is cut off, reopen the page and carry on.
- **Sweeps your antenna.** Plots SWR across a band. See [Antenna sweep](#antenna-sweep).
- **Practice mode.** Try every step without a radio.

## What you need

- Google Chrome or Microsoft Edge.
- Yaesu's firmware download for the FTDX1200. It is not included here.
- A USB to RS-232 adapter, preferably one with an FTDI chip and a male DB-9 plug.
- A straight-through DB-9 cable, female at both ends, for the radio's CAT jack. A null modem cable won't work. A Yaesu SCU-17 also works; choose its Enhanced port.

## Using it

Open https://evanboyar.github.io/rfBurner/ in Chrome, on a computer or an Android phone. The page makes no network requests of its own, and nothing you load into it leaves your device.

To use it offline on a computer, download `index.html` and open that in Chrome. A downloaded copy won't work on Android, because Chrome there only reaches USB adapters from an `https://` address. On a phone, the app talks to FTDI and Silicon Labs adapters directly over WebUSB.

On a phone, the app looks after itself during an update:

- It keeps the screen on, and tells you if the phone won't allow that.
- It ignores pull-to-refresh and catches the Back gesture. Chrome may still let a second Back press through, so the app warns you after the first.
- If Android pauses the page for a while, it picks up where it was when you come back.

It can't stop the power button or a switch to another app. Android may close the page if you do either, so leave the phone alone until the update finishes.

On Ubuntu, if the adapter won't open, run `sudo usermod -aG dialout $USER`, then log out and back in.

## What the radio shows in update mode

The app shows the keys to hold for each part, and what to look for afterwards.

| Part | What you see |
| --- | --- |
| MAIN | A blank display and no lights. The app checks the radio is in this mode before it writes anything. |
| DSP | Only the left MEM light is on, in green, in the row above the main dial. |
| TFT | Only the right VFO-A light is on, in red, in the same row. |

If the DSP or TFT light blinks, the radio had a problem with the serial line. Turn it off and start again.

## Antenna sweep

**Antenna sweep** in the side panel plots SWR across a band with only the radio and its CAT cable, on a computer or an Android phone. Sweeps are saved in the browser, and each one is compared with the last one of the same band and name. It has been run on one real FTDX1200, where it agreed with the radio's own SWR meter.

**It transmits**, always at 5 watts, the lowest the radio can be set to, and asks first every time. At each point it listens, and moves over or skips if it hears a signal. Then it sends a carrier for about half a second in RTTY mode, with the radio's tuner off. It stays inside the US band segments for the license you choose, or limits you enter yourself. You are responsible for being allowed to transmit, and for sending your call sign. During a sweep, menu 045 TX TIME OUT TIMER is set to one minute, so the radio stops by itself if the cable or the page fails. Afterwards the settings are put back.

MAIN 01-14 works out SWR in steps of 0.1 and then scales it with the radio's own alignment. The app reads that alignment and reverses the scaling.

## Hidden settings

Yaesu's firmware has settings that its manual leaves out. Turn on **Show hidden settings** to see them. They need MAIN 01-14.

| Setting | What it does |
| --- | --- |
| Transmit range | Normal, wider bands, all of HF and 6 m, or 1.8 to 56 MHz. A full reset sets it back to normal. |
| Region | Selects one of eight sets of band limits. |
| Power version | 100, 50, or 10 watts, matching the versions Yaesu sold. |
| Clock on the display | Shows the time where the clarifier offset normally is. |
| Extra SSB transmit filter | Uses a filter named TTBF when menu 104 is 3000WB. Its width is not known. |
| Later squeeze on the keyer | With ELEKEY-B, ignores a squeezed dot paddle for the first dot-length of each dash. |
| Restart into | Version screen, display test, DSP or TFT update mode, full reset, or alignment mode. |
| Factory alignment | Compares the radio's alignment with a backup, and can put it back. |

## Changing the menus

**Radio settings** knows what every value means on Yaesu's MAIN 01-14. The definitions in `src/menus.json` came from running that firmware's own menu code in an emulator with every possible value, and were then compared with Yaesu's operating manual and CAT manual. Where they disagree, the firmware is followed:

| Menu | CAT manual | MAIN 01-14 |
| --- | --- | --- |
| 097 RTTY SHIFT | Counts from 1 | Counts from 0 |
| 098 RTTY MARK FREQ | Counts from 1 | Counts from 0 |
| 124 SCOPE MODE | 2 is FIX, 3 is FIX-WF | 2 is CENTER-WF2, 3 is FIX, 4 is FIX-WF, 5 is FIX-WF2 |
| 185 FFT DISPLAY MODE | 2 is SPECTRUM-WF | 2 is WATER FALL2, 3 is SPECTRUM-WF, 4 is SPECTRUM-WF2 |

On any other MAIN version, 124 and 185 are shown as raw values.

### Front panel controls

The same list has the controls that aren't menus: keyer, power, gains, filters, VFOs, mode, band, memory buttons, and so on. They are described in `src/panel.js` and were checked against MAIN 01-14's own command code. Some work only in certain modes, and the list says so. The keyer switch, for example, works only in CW, and the radio always reports it as off in other modes.

**Turn radio on** and **Turn radio off** at the side of the page switch the radio, as long as its power supply is on. With the radio off, the first byte on the cable wakes its processor for about three seconds. `PS;` is then answered with `PS0;`, and `PS1;` turns it on.

| Command | CAT manual | MAIN 01-14 |
| --- | --- | --- |
| PR, speech processor and mic equalizer | 1 is off, 2 is on | 0 is off, 1 is on |
| MS, meter | 2 is not listed | 2 is PO |

Whatever can transmit is marked. MOX, transmit by CAT, tuning, VOX, and sending messages are hidden, and blocked, until **Show controls that transmit** is turned on. It is off each time the app opens. MOX and transmit by CAT stop when you press Stop, leave the page, or after 30 seconds, and the app checks that the radio stopped. Break-in is hidden with them, because a key press transmits while it is on. A search that would find something hidden says so.

### Other firmware

A menu whose value doesn't fit its definition is shown as the plain value the radio sends, and can still be changed. Menus past 196 are found and shown the same way. The app only accepts a change once the radio reads back the new value.

To give other firmware proper names and values, choose **Open menu definitions** and open a file like `src/menus.json`. `main` lists the MAIN versions it is for; leave it empty to use it with any. Each menu has a `group`, a `name`, and one of these:

- `"list": {"0": "OFF", "1": "ON"}`, or the name of a list under `lists`
- `"range": [20, 4000, 20], "digits": 4`, for lowest, highest, and step, with optional `"signed": true` and `"unit"`
- `"text": 12`, for text of that length

`default`, `note`, and `find` (extra search words) are optional. This makes a file from a MAIN firmware image, and says what is different from Yaesu's:

```
python3 tools/menus.py firmware.SFL menus.json --compare src/menus.json
```

It finds the menu tables by the code around them, so they can move. If the firmware is built too differently it stops and says so, and the file has to be written by hand.

## If an update fails

- **MAIN:** write it again. The processor's built-in loader can't be erased, so update mode still works when the radio won't turn on.
- **DSP:** write it again. The part of the DSP that accepts updates is never written.
- **TFT:** write it again. The display's own loader could not be examined, so recovery can't be promised. If your TFT is already up to date, leave it alone.

## Building

`index.html` is one file built from `src/`. After a change, run:

```
python3 src/build.py
```

It needs Python 3 and nothing else.

| File | Contents |
| --- | --- |
| `src/core.js` | File checks, serial link, update protocols, backups, hidden settings |
| `src/usb.js` | FTDI and Silicon Labs adapters over WebUSB |
| `src/practice.js` | The practice radio |
| `src/menus.json` | What each menu's values mean on MAIN 01-14 |
| `src/panel.js` | The front panel controls, and what may be sent for them |
| `src/ui.js` | Screens and buttons |
| `src/page.html`, `src/style.css` | Page and styles |
| `src/sweep.js` | The antenna sweep |
| `sweep.html` | Sends the sweep's old address to the new screen |
| `tools/menus.py`, `tools/h8.py` | Make menu definitions from a firmware file |

The Barlow typeface in `src/fonts` is under the SIL Open Font License 1.1. See `src/fonts/OFL.txt`.
