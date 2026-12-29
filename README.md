# rfBurner

rfBurner updates the firmware of a Yaesu FTDX1200 from a web page. It runs in Chrome on a Mac, Linux or Windows computer, or on an Android phone, and there is nothing to install.

**Open it: https://evanboyar.github.io/rfBurner/**

> **This can destroy your radio.** rfBurner is provided as is, with absolutely no warranty of any kind. Using it could permanently damage your radio. Depending on your jurisdiction, it could also remove your ability to file a warranty claim.

rfBurner has not been tried on a real radio yet. It has only been run against simulated ones. It is not made or endorsed by Yaesu.

## What it does

- **Updates MAIN, DSP and TFT.** Drop in Yaesu's zip. The app checks each part, reads which versions the radio has, and ticks what is out of date.
- **Saves and restores settings.** A MAIN update resets the radio, so the app saves the menus, memories and keyer messages first and puts them back afterwards. You can also make and compare backups at any time.
- **Picks up after an interruption.** If an update is cut off, reopen the page and carry on.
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

## Hidden settings

Yaesu's firmware has settings that its manual leaves out. Turn on **Show hidden settings** to see them. They need MAIN 01-14.

| Setting | What it does |
| --- | --- |
| Transmit range | Normal, wider bands, all of HF and 6 m, or 1.8 to 56 MHz. A full reset sets it back to normal. |
| Region | Selects one of eight sets of band limits. |
| Power version | 100, 50 or 10 watts, matching the versions Yaesu sold. |
| Clock on the display | Shows the time where the clarifier offset normally is. |
| Extra SSB transmit filter | Uses a filter named TTBF when menu 104 is 3000WB. Its width is not known. |
| Later squeeze on the keyer | With ELEKEY-B, ignores a squeezed dot paddle for the first dot-length of each dash. |
| Restart into | Version screen, display test, DSP or TFT update mode, full reset, or alignment mode. |
| Factory alignment | Compares the radio's alignment with a backup, and can put it back. |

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
| `src/ui.js` | Screens and buttons |
| `src/page.html`, `src/style.css` | Page and styles |

The Barlow typeface in `src/fonts` is under the SIL Open Font License 1.1. See `src/fonts/OFL.txt`.
