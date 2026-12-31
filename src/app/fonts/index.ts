// Fonts ship with the app, so a build never depends on reaching Google Fonts.
// Licences (SIL Open Font License) are in this folder.
// Each family has a second "Ext" face for names such as Łukasz; it only downloads when needed.
import localFont from "next/font/local";

export const dmSans = localFont({
  src: "./dm-sans-latin.woff2",
  weight: "300 600",
  variable: "--font-dm-sans",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const dmSansExt = localFont({
  src: "./dm-sans-latin-ext.woff2",
  weight: "300 600",
  variable: "--font-dm-sans-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+100-107, U+10A-11B, U+11E-123, U+126-130, U+132-133, U+136-137, U+139-148, U+14A-151, U+154-15B, U+15E-165, U+168-17E, U+18F, U+192, U+1FC-1FD, U+218-21B, U+237, U+259, U+2C7, U+2DD, U+300-304, U+306-308, U+30A-30C, U+326-328, U+1E80-1E85, U+1E9E, U+1EF2-1EF3, U+1EF8-1EF9, U+2020, U+20A8, U+20B9-20BA, U+20BD, U+2113" }],
});

export const fraunces = localFont({
  src: "./fraunces-latin.woff2",
  weight: "400 700",
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const frauncesExt = localFont({
  src: "./fraunces-latin-ext.woff2",
  weight: "400 700",
  variable: "--font-fraunces-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+100-130, U+132-148, U+14A-151, U+154-17E, U+18F, U+192, U+1A0-1A1, U+1AF-1B0, U+1C4-1CC, U+1D9-1DA, U+1E6-1E7, U+1EA-1EB, U+1FA-21B, U+22A-22D, U+230-233, U+237, U+259, U+2B9-2BA, U+2BC, U+2C7, U+2DD, U+300-301, U+303-304, U+306-308, U+30B-30C, U+30F, U+311, U+31B, U+326, U+328, U+32E, U+331, U+1E08-1E09, U+1E0C-1E0F, U+1E14-1E17, U+1E1C-1E1D, U+1E20-1E21, U+1E24-1E25, U+1E2A-1E2B, U+1E2E-1E2F, U+1E36-1E37, U+1E3A-1E3B, U+1E42-1E43, U+1E46-1E49, U+1E4C-1E53, U+1E5A-1E5B, U+1E5E-1E5F, U+1E62-1E65, U+1E6C-1E6F, U+1E78-1E7B, U+1E80-1E85, U+1E92-1E93, U+1E97, U+1E9E, U+1EF2-1EF9, U+2020, U+20A1, U+20A3-20A4, U+20A6-20A7, U+20A9, U+20AB, U+20AD, U+20B1-20B2, U+20B5, U+20B9-20BA, U+20BC-20BD" }],
});

export const jetbrainsMono = localFont({
  src: "./jetbrains-mono-latin.woff2",
  weight: "400 600",
  variable: "--font-jetbrains-mono",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const jetbrainsMonoExt = localFont({
  src: "./jetbrains-mono-latin-ext.woff2",
  weight: "400 600",
  variable: "--font-jetbrains-mono-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+100-130, U+134-151, U+154-17F, U+18F, U+192, U+1A0-1A1, U+1AF-1B0, U+1CD-1CE, U+1E6-1E7, U+1EA-1EB, U+1F4-1F5, U+1FC-1FF, U+218-21B, U+232-233, U+237, U+259, U+2B9-2BA, U+2BC, U+2C7, U+2C9, U+2DD, U+2F3, U+2F7, U+300-301, U+303-304, U+306-30C, U+31B, U+323, U+326-328, U+1E80-1E85, U+1E9E, U+1EF2-1EF9, U+2020, U+20AB, U+20AE, U+20BD, U+20BF, U+2113" }],
});
