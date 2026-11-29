import type { CoTraveler } from "@/types/api";

export const emptyTraveler = (): CoTraveler => ({ name: "", age: NaN, gender: "" as CoTraveler["gender"], phone: "", idNumber: "" });

const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

/** Problems per traveler (index → message), empty when every row is valid. */
export function checkCoTravelers(list: CoTraveler[], minAge?: number) {
  const errors: Record<number, string> = {};
  list.forEach((t, i) => {
    if (t.name.trim().length < 2) errors[i] = "Full name is needed";
    else if (!Number.isFinite(t.age) || t.age < 0 || t.age > 110) errors[i] = "Enter a valid age";
    else if (minAge && t.age < minAge) errors[i] = `This tour is for ages ${minAge}+`;
    else if (!t.gender) errors[i] = "Choose a gender";
    else if (t.phone && !BD_PHONE.test(t.phone.trim())) errors[i] = "Phone must be a Bangladeshi mobile number";
  });
  return errors;
}
