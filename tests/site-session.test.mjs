import assert from "node:assert/strict";
import test from "node:test";
import { safeReturnPath } from "../app/lib/session.ts";

test("logowanie zachowuje wewnętrzny adres podstrony i jej parametry", () => {
    assert.equal(safeReturnPath("/kalendarz/?day=2026-11-22#plan"), "/kalendarz/?day=2026-11-22#plan");
    assert.equal(safeReturnPath("/wspomnienia/"), "/wspomnienia/");
    assert.equal(safeReturnPath(null), "/");
});

test("powrót po logowaniu nie prowadzi do obcej strony ani ponownie do logowania", () => {
    for (const value of ["https://example.invalid/", "//example.invalid/", "/\\example.invalid/", "/%2f%2fexample.invalid/", "/%5cexample.invalid/", "/%0d%0aLocation:example", "/logowanie/", "/logowanie?return=/", "/%6cogowanie/", "/%invalid"]) {
        assert.equal(safeReturnPath(value), "/", value);
    }
});
