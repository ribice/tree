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
        "Dodani su podaci o dr. Safetu Šuškiću i Mustafi Paldumu.",
        "Uklonjen je dvostruki unos za dr. Amera Šuškića.",
        "Kod Jakuba, sina Himzinog, i Rešida, sina Malićevog, dodani su podaci iz spiskova gubitaka u Prvom svjetskom ratu.",
        "Dopunjena je biografija Esada Ribića, a dodana je Saima, druga žena Mustafe Palduma.",
        "Dodan je profil Hidajeta Ribića, filmskog reditelja.",
        "Mustafa Paldum povezan je s roditeljima, braćom i sestrama, među kojima je pjevačica Hanka Paldum; dodan je i brat Avdo.",
        "Ispravljena su imena Hanke Paldum i Pembe Džihanić.",
        "Dodane su biografije Hanke Paldum, Muradifa Brkića i Kasima, Eldina i Rijada Pekmeza.",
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
        "Details were added for Dr. Safet Šuškić and Mustafa Paldum.",
        "A duplicate entry for Dr. Amer Šuškić was removed.",
        "First World War casualty list records were added for Jakub, son of Himzo, and Rešid, son of Malić.",
        "Esad Ribić's biography was expanded, and Saima, Mustafa Paldum's second wife, was added.",
        "A profile was added for Hidajet Ribić, film director.",
        "Mustafa Paldum was linked to his parents and siblings, among them the singer Hanka Paldum; his brother Avdo was added.",
        "The names of Hanka Paldum and Pemba Džihanić were corrected.",
        "Biographies were added for Hanka Paldum, Muradif Brkić, and Kasim, Eldin and Rijad Pekmez.",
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
        "Dopunjene su grane Lunja, Paldum, Pekmez, Dizdar, Bašić, Gradečak, Šuman, Hasić, Šuškić, Krpo i druge povezane porodice.",
        "Kod neslaganja su prednost dobili datumi, roditeljske veze i bračne veze iz GEDCOM izvora.",
        "GEDCOM fajl je nakon uvoza uklonjen iz repozitorija.",
      ],
      en: [
        "The directory was expanded with new people from the GEDCOM file and matching translations.",
        "The Lunja, Paldum, Pekmez, Dizdar, Bašić, Gradečak, Šuman, Hasić, Šuškić, Krpo, and other connected branches were filled out.",
        "Where records disagreed, dates, parent links, and marriage links from the GEDCOM source were preferred.",
        "The GEDCOM file was removed from the repository after import.",
      ],
    },
  },
];
