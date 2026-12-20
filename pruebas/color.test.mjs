import { test } from "node:test";
import assert from "node:assert/strict";
import { leerHex, contraste, aArgb } from "../fuente/color.mjs";

test("leerHex acepta #rrggbb en mayúsculas o minúsculas", () => {
  assert.deepEqual(leerHex("#1F2A5C"), { r: 0x1f, g: 0x2a, b: 0x5c });
  assert.deepEqual(leerHex("#fbf8f6"), { r: 0xfb, g: 0xf8, b: 0xf6 });
});

test("leerHex rechaza lo que no es #rrggbb", () => {
  for (const malo of ["1f2a5c", "#1f2a5", "#1f2a5cff", "#zz2a5c", "red", "", null]) {
    assert.throws(() => leerHex(malo), /color/i, String(malo));
  }
});

test("contraste: negro sobre blanco es 21 y es simétrico", () => {
  assert.equal(contraste("#000000", "#ffffff"), 21);
  assert.equal(contraste("#ffffff", "#000000"), 21);
  assert.equal(contraste("#777777", "#777777"), 1);
});

test("contraste coincide con WCAG en pares conocidos de la marca", () => {
  assert.equal(contraste("#1f2a5c", "#f4a582").toFixed(2), "6.83");
  assert.equal(contraste("#ffffff", "#1f2a5c").toFixed(2), "13.60");
});

test("contraste usa el tramo lineal para canales muy oscuros", () => {
  // #0a0a0a cae bajo el umbral 0,03928 de sRGB
  assert.equal(contraste("#0a0a0a", "#ffffff").toFixed(2), "19.80");
});

test("aArgb da el entero ARGB opaco en mayúsculas", () => {
  assert.equal(aArgb("#fbf8f6"), "FFFBF8F6");
});

test("leerHex no acepta texto antes del # ni objetos que parecen color", () => {
  assert.throws(() => leerHex("x#1f2a5c"), /color/i);
  assert.throws(() => leerHex({ toString: () => "#ffffff" }), /color/i);
});
