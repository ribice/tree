import type { Locale } from "../i18n/ui";

type Localized<T> = Record<Locale, T>;

export interface ChangelogEntry {
  date: string;
  kind: "data";
  title: Localized<string>;
  summary: Localized<string>;
  changes: Localized<string[]>;
}

export const changelog: ChangelogEntry[] = [
  {
    date: "2026-12-29",
    kind: "data",
    title: { bs: "Dopunjen profil Hidajeta Ribića", en: "Hidajet Ribić's profile expanded" },
    summary: {
      bs: "Dodani su podaci koje je dostavio Filmski centar Sarajevo.",
      en: "Details provided by Film Centre Sarajevo were added.",
    },
    changes: {
      bs: [
        "Dodani su godina rođenja, period rada, saradnici i popis dokumentarnih filmova Hidajeta Ribića.",
        "Kod Hidajeta i Šemse ispravljen je podatak o »Šolaji«: Hidajet je bio direktor filma.",
      ],
      en: [
        "Hidajet Ribić's birth year, working years, collaborators and list of documentary films were added.",
        "The note on »Šolaja« was corrected for Hidajet and Šemso: Hidajet was its production manager.",
      ],
    },
  },
  {
    date: "2026-12-25",
    kind: "data",
    title: { bs: "Biografije dopunjene javnim izvorima", en: "Biographies expanded from public sources" },
    summary: {
      bs: "Porodični zapisi upoređeni su s objavljenim izvorima; izvori su navedeni u biografijama.",
      en: "Family records were compared with published sources, which are cited in the biographies.",
    },
    changes: {
      bs: [
        "Dopunjena je biografija dr. Enesa Ribića.",
        "Dodane su napomene kod Avdikadije, Šemse, Fahre i Mehage Hasića.",
        "Usklađeno je ime Hanumicinog oca: Salih-beg Ganibegović.",
        "Ispravljen je bračni status Mersida i Selme.",
        "Pronađen je Jukićev izvorni zapis o batinanju jezerskog kadije iz 1851.",
        "Kod Avde Kifina dodan je opis njegovog hana iz Kreševljakovićeve knjige.",
        "Dodani su podaci o dr. Safetu Šuškiću.",
        "Uklonjen je dvostruki unos za dr. Amera Šuškića.",
        "Kod Jakuba, sina Himzinog, i Rešida, sina Malićevog, dodani su podaci iz spiskova gubitaka u Prvom svjetskom ratu.",
        "Dopunjena je biografija Esada Ribića.",
        "Dodan je profil Hidajeta Ribića, filmskog reditelja.",
        "Dodana su zanimanja i biografije Mersida, Emine, Zerine, Džane i Denina.",
        "Dodana su zanimanja i biografije ljekara Nihada Ribića i Amera Šuškića, a dodana je i Amerova supruga Sanela.",
        "Kod Avdikadije, Hanumice i Salih-bega dodani su podaci iz knjiga o Omer-paši Latasu i Šipovu.",
      ],
      en: [
        "The biography of Dr. Enes Ribić was expanded.",
        "Notes were added for Avdikadija, Šemso, Fahra and Mehaga Hasić.",
        "The name of Hanumica's father was made consistent: Salih-beg Ganibegović.",
        "The marital status of Mersid and Selma was corrected.",
        "Jukić's original account of the 1851 beating of the kadi of Jezero was found.",
        "A description of Avdo Kifin's inn from Kreševljaković's book was added.",
        "Details were added for Dr. Safet Šuškić.",
        "A duplicate entry for Dr. Amer Šuškić was removed.",
        "First World War casualty list records were added for Jakub, son of Himzo, and Rešid, son of Malić.",
        "Esad Ribić's biography was expanded.",
        "A profile was added for Hidajet Ribić, film director.",
        "Occupations and biographies were added for Mersid, Emina, Zerina, Džana and Denin.",
        "Occupations and biographies were added for the physicians Nihad Ribić and Amer Šuškić, and Amer's wife Sanela was added.",
        "Details from books on Omer-pasha Latas and Šipovo were added for Avdikadija, Hanumica and Salih-beg.",
      ],
    },
  },
  {
    date: "2026-12-25",
    kind: "data",
    title: {
      bs: "Fotografije Rasima, Fahre i Halima",
      en: "Photographs of Rasim, Fahra and Halim",
    },
    summary: {
      bs: "Dodana je kolorizirana porodična fotografija iz vremena kad je Halim krenuo u vojsku.",
      en: "Added a colorized family photograph from when Halim left for the army.",
    },
    changes: {
      bs: ["Rasim, Fahra i Halim dobili su profilne slike.", "Fotografija je u novoj galeriji, s označenim osobama."],
      en: ["Rasim, Fahra and Halim now have profile photos.", "The photograph is in the new gallery, with the people tagged."],
    },
  },
  {
    date: "2026-06-22",
    kind: "data",
    title: {
      bs: "Uvezeni GEDCOM podaci",
      en: "GEDCOM data imported",
    },
    summary: {
      bs: "Ribic Family Tree.ged je iskorišten kao izvor istine za veći unos i usklađivanje porodičnih podataka.",
      en: "Ribic Family Tree.ged was used as the source of truth for a larger family-data import and reconciliation.",
    },
    changes: {
      bs: [
        "Imenik je proširen novim osobama iz GEDCOM fajla i povezanim prevodima.",
        "Dopunjene su grane Lunja, Dizdar, Bašić, Gradečak, Hasić, Šuškić i druge povezane porodice.",
        "Kod neslaganja su prednost dobili datumi, roditeljske veze i bračne veze iz GEDCOM izvora.",
        "GEDCOM fajl je nakon uvoza uklonjen iz repozitorija.",
      ],
      en: [
        "The directory was expanded with new people from the GEDCOM file and matching translations.",
        "The Lunja, Dizdar, Bašić, Gradečak, Hasić, Šuškić, and other connected branches were filled out.",
        "Where records disagreed, dates, parent links, and marriage links from the GEDCOM source were preferred.",
        "The GEDCOM file was removed from the repository after import.",
      ],
    },
  },
];
