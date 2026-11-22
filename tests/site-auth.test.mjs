import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

// Runs against a separate Apache/PHP container, with synthetic files and sessions.
// No application account, calendar data or database is used by this test.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const docker = (...args) => execFileSync("docker", args, { encoding: "utf8", windowsHide: true });

test("PHP protects every document and React payload with the shared server session", { timeout: 180_000 }, async () => {
    const folder = mkdtempSync(join(tmpdir(), "razem-site-auth-"));
    const publicDir = join(folder, "html");
    const image = "razem-site-auth-test:local";
    let container;
    function fixture(path, body) {
        const file = join(publicDir, path);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, body);
    }
    try {
        fixture("index.html", "PRIVATE HOME");
        fixture("index.txt", "PRIVATE ROOT RSC");
        fixture("kalendarz/index.html", "PRIVATE CALENDAR");
        fixture("kalendarz/index.txt", "PRIVATE CALENDAR RSC");
        fixture("kalendarz/__next.kalendarz/__PAGE__.txt", "PRIVATE SEGMENT RSC");
        fixture("wspomnienia/index.html", "PRIVATE MEMORIES");
        fixture("logowanie/index.html", "PUBLIC LOGIN");
        fixture("logowanie/index.txt", "PUBLIC LOGIN RSC");
        fixture("_next/static/login.js", "PUBLIC UI CODE");
        fixture("secret.php", "<?php echo 'MUST NOT EXECUTE OR DISCLOSE';");
        cpSync(join(root, "public", ".htaccess"), join(publicDir, ".htaccess"));
        cpSync(join(root, "public", "api"), join(publicDir, "api"), { recursive: true });

        docker("build", "--quiet", "--tag", image, join(root, "backend"));
        container = docker("run", "--detach", "--rm", "--env", "CALENDAR_LOCAL=1",
            "--publish", "127.0.0.1::80", "--volume", publicDir + ":/var/www/html:ro",
            "--volume", join(root, "backend") + ":/var/www/razem:ro", image).trim();
        const port = docker("port", container, "80/tcp").trim().split(":").at(-1);
        const base = "http://127.0.0.1:" + port;
        const get = (path, options = {}) => fetch(base + path, { redirect: "manual", ...options });
        for (let attempt = 0; ; attempt++) {
            try { await get("/logowanie/"); break; }
            catch (error) { if (attempt >= 50) throw error; await new Promise(resolve => setTimeout(resolve, 100)); }
        }

        for (const path of ["/", "/kalendarz/", "/wspomnienia/index.html", "/kalendarz/?day=2026-11-22"]) {
            const response = await get(path);
            assert.equal(response.status, 303, path);
            assert.equal(response.headers.get("location"), "/logowanie/?return=" + encodeURIComponent(path), path);
            assert.match(response.headers.get("cache-control"), /no-store/);
            assert.doesNotMatch(await response.text(), /PRIVATE/);
        }
        for (const path of ["/index.txt", "/kalendarz/index.txt", "/kalendarz/__next.kalendarz/__PAGE__.txt"]) {
            const response = await get(path);
            assert.equal(response.status, 401, path);
            assert.doesNotMatch(await response.text(), /PRIVATE/);
        }
        assert.equal((await get("/kalendarz/?_rsc=synthetic")).status, 401);
        for (const headers of [{ RSC: "1" }, { "Next-Router-Prefetch": "1" }, { "Next-Router-Segment-Prefetch": "/kalendarz" }]) {
            const response = await get("/kalendarz/", { headers });
            assert.equal(response.status, 401);
            assert.doesNotMatch(await response.text(), /PRIVATE/);
        }
        for (const path of ["/logowanie/", "/logowanie/index.txt", "/_next/static/login.js"]) {
            const response = await get(path);
            assert.equal(response.status, 200, path);
            assert.match(await response.text(), /PUBLIC/);
        }
        const forged = await get("/kalendarz/", { headers: { Cookie: "razem_calendar=not-a-real-session" } });
        assert.equal(forged.status, 303);
        const adversarialReturn = await get("/kalendarz/?return=https%3A%2F%2Fevil.invalid%2F");
        assert.equal(adversarialReturn.status, 303);
        assert.match(adversarialReturn.headers.get("location"), /^\/logowanie\/\?return=%2Fkalendarz/);

        for (const user of [1, 2]) {
            const id = "synthetic-site-auth-user-" + user;
            docker("exec", "--user", "www-data", container, "php", "-r",
                `session_name('razem_calendar'); session_id('${id}'); session_start(); $_SESSION=['user'=>${user},'csrf'=>'synthetic-csrf']; session_write_close();`);
            const headers = { Cookie: "razem_calendar=" + id };
            for (const [path, body] of [["/", "PRIVATE HOME"], ["/kalendarz/", "PRIVATE CALENDAR"], ["/kalendarz/index.txt", "PRIVATE CALENDAR RSC"], ["/kalendarz/__next.kalendarz/__PAGE__.txt", "PRIVATE SEGMENT RSC"]]) {
                const response = await get(path, { headers });
                assert.equal(response.status, 200, path);
                assert.equal(await response.text(), body);
                assert.match(response.headers.get("cache-control"), /no-store/);
            }
            const head = await get("/kalendarz/", { method: "HEAD", headers });
            assert.equal(head.status, 200);
            assert.equal(await head.text(), "");
            assert.equal((await get("/secret.php", { headers })).status, 404);
            for (const path of ["/%2e%2e%2frazem%2fcalendar.php", "/%5c..%5csecret.php", "/%00index.html", "/.htaccess", "/api/site.php"]) {
                const blocked = await get(path, { headers });
                assert.ok([400, 401, 403, 404].includes(blocked.status), path + ": " + blocked.status);
                assert.doesNotMatch(await blocked.text(), /PRIVATE|MUST NOT EXECUTE|RewriteRule/);
            }

            const state = await (await get("/api/calendar.php")).json();
            assert.equal(state.user, null);
            assert.equal(state.calendar, null);
            const logout = await get("/api/calendar.php", {
                method: "POST", headers: { ...headers, "Content-Type": "application/json", "X-Calendar-CSRF": "wrong" },
                body: JSON.stringify({ action: "logout" }),
            });
            assert.equal(logout.status, 403);
            const confirmedLogout = await get("/api/calendar.php", {
                method: "POST", headers: { ...headers, "Content-Type": "application/json", "X-Calendar-CSRF": "synthetic-csrf" },
                body: JSON.stringify({ action: "logout" }),
            });
            assert.equal(confirmedLogout.status, 200);
            assert.equal((await confirmedLogout.json()).user, null);
            assert.equal((await get("/kalendarz/", { headers })).status, 303);
        }
        const invalidId = "synthetic-site-auth-invalid-user";
        docker("exec", "--user", "www-data", container, "php", "-r",
            `session_name('razem_calendar'); session_id('${invalidId}'); session_start(); $_SESSION['user']=3; session_write_close();`);
        assert.equal((await get("/kalendarz/", { headers: { Cookie: "razem_calendar=" + invalidId } })).status, 303);
        assert.equal((await get("/kalendarz/", { method: "POST" })).status, 405);
    } finally {
        if (container) docker("stop", container);
        assert.ok(resolve(folder).startsWith(join(resolve(tmpdir()), "razem-site-auth-")));
        rmSync(folder, { recursive: true, force: true });
    }
});
