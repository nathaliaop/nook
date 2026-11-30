import fs from "node:fs";
import { expect, test } from "@playwright/test";

test.describe("nook E2E smoke suite", () => {
  test("1. defaults to Brazilian Portuguese and persists PT <-> EN switch in Settings", async ({
    page,
  }) => {
    await page.goto("/settings");

    // Defaults to Portuguese (pt-BR)
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("heading", { name: "Ajustes" })).toBeVisible();

    // Switch to English inside Settings
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();

    // Persists across full page reload
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();

    // Switch back to Português (BR)
    await page.getByRole("button", { name: "BR", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("heading", { name: "Ajustes" })).toBeVisible();
  });

  test("2. exports and restores JSON backup including reading progress and custom stories", async ({
    page,
  }) => {
    // Seed a custom story + reading progress + active lesson before exporting
    await page.goto("/settings");
    await page.evaluate(() => {
      const existingState = JSON.parse(window.localStorage.getItem("nook_v1_state") || "{}");
      existingState.unitStates = { ...(existingState.unitStates || {}), "mnn-33": "sprint" };
      existingState.settings = { ...(existingState.settings || {}), uiLocale: "en", theme: "light" };
      window.localStorage.setItem("nook_v1_state", JSON.stringify(existingState));
      window.localStorage.setItem(
        "nook_reading_progress_v1",
        JSON.stringify({
          completedIds: ["jp-short-1"],
          chapterProgress: { "jp-classic-tebukuro": 1 },
          completedChapters: { "jp-classic-tebukuro": [0] },
          lastShortReadRewardDate: "2026-11-29",
          rewardedBookIds: [],
        })
      );
      window.localStorage.setItem(
        "nook_custom_readings_v1",
        JSON.stringify([
          {
            id: "custom-e2e-story-1",
            language: "FR",
            format: "short",
            origin: "custom",
            title: "Histoire E2E de Lyon",
            englishTitle: "E2E Story from Lyon",
            levelBadge: "Steady · B1",
            readTimeLabel: "2 min",
            blurb: "",
            chapters: [
              {
                title: "Histoire E2E de Lyon",
                paragraphs: [{ text: "Il pleut doucement sur la Saône.", english: "" }],
                glossary: [],
              },
            ],
          },
        ])
      );
    });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Download backup file
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Export|Exportar|Download backup|Baixar backup/i }).click();
    const download = await downloadPromise;
    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();

    const exportedJson = JSON.parse(fs.readFileSync(downloadPath!, "utf8"));
    expect(exportedJson.app).toBe("nook");
    expect(exportedJson.readingProgress?.completedIds).toContain("jp-short-1");
    expect(exportedJson.customReadings?.[0]?.id).toBe("custom-e2e-story-1");

    // Wipe localStorage and reload to verify clean slate
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    // Upload the downloaded backup file and confirm restore
    const fileInput = page.locator('input[type="file"][accept*="json"]');
    await fileInput.setInputFiles(downloadPath!);
    await page.getByRole("button", { name: /Restaurar backup|Restore backup|Confirm/i }).click();

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const restored = await page.evaluate(() => ({
      reading: JSON.parse(window.localStorage.getItem("nook_reading_progress_v1") || "{}"),
      custom: JSON.parse(window.localStorage.getItem("nook_custom_readings_v1") || "[]"),
    }));
    expect(restored.reading.completedIds).toContain("jp-short-1");
    expect(restored.reading.chapterProgress["jp-classic-tebukuro"]).toBe(1);
    expect(restored.custom[0]?.id).toBe("custom-e2e-story-1");
  });

  test("3. guards Japanese IME Enter key during composition in lesson Quick Drill", async ({
    page,
  }) => {
    await page.goto("/lessons/mnn-33");

    // Expand the first "Como formar" / "How to form" panel and open Quick Drill
    await page.getByRole("button", { name: /Como formar|How to form/i }).first().click();
    await page.getByRole("button", { name: /Treino rápido|Quick drill/i }).first().click();

    const drillInput = page.locator('input[type="text"]').first();
    await expect(drillInput).toBeVisible();
    await drillInput.click();
    await drillInput.fill("たべろ");

    // Dispatch Enter while IME is composing (keyCode 229 / isComposing: true) -> must NOT submit
    await drillInput.evaluate((el) => {
      const ev = new KeyboardEvent("keydown", {
        key: "Enter",
        code: "Enter",
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(ev, "isComposing", { value: true });
      Object.defineProperty(ev, "keyCode", { value: 229 });
      el.dispatchEvent(ev);
    });

    // Input should still be editable (not disabled/submitted)
    await expect(drillInput).toBeEnabled();
    await expect(page.getByRole("button", { name: /Verificar|Check/i }).first()).toBeVisible();

    // Now press real Enter after composition ends -> submits the drill cleanly
    await drillInput.press("Enter");
    await expect(
      page.getByRole("button", { name: /Próximo|Next|Tentar|Try/i }).first()
    ).toBeVisible();
  });

  test("4. lazy-loads Desk -> Read, opens a story, and falls back to browser TTS on MP3 404", async ({
    page,
  }) => {
    // Intercept any cached MP3 requests with 404 to test seamless browser TTS fallback
    await page.route("**/storage/v1/object/public/nook-audio/**", (route) =>
      route.fulfill({ status: 404, body: "Not found" })
    );

    // Spy directly on SpeechSynthesis.prototype.speak so real Chrome's non-configurable getter still works
    await page.addInitScript(() => {
      (window as unknown as { __ttsCalls: string[] }).__ttsCalls = [];
      const proto = Object.getPrototypeOf(window.speechSynthesis);
      proto.speak = function (utt: SpeechSynthesisUtterance) {
        (window as unknown as { __ttsCalls: string[] }).__ttsCalls.push(utt.text);
        setTimeout(() => {
          utt.onstart?.(new Event("start") as SpeechSynthesisEvent);
          utt.onend?.(new Event("end") as SpeechSynthesisEvent);
        }, 20);
      };
      proto.cancel = function () {};
    });

    await page.goto("/desk");

    // Wait for lazy-loaded readings shelf to appear and open the first story card
    const firstReadingCard = page
      .locator("button")
      .filter({ hasText: /min|cap\.|ch\./i })
      .first();
    await expect(firstReadingCard).toBeVisible();
    await firstReadingCard.click();

    // Trigger chapter audio playback -> should gracefully fall back to Web Speech API TTS
    const playBtn = page
      .getByRole("button", { name: /Tocar áudio|Play audio|Ouvir|Listen/i })
      .first();
    await expect(playBtn).toBeVisible();
    await playBtn.click();

    await expect
      .poll(async () =>
        page.evaluate(() => (window as unknown as { __ttsCalls: string[] }).__ttsCalls.length)
      )
      .toBeGreaterThan(0);

    // Browser Back (mobile swipe-back) should close the open story and return to the Read shelf
    expect(page.url()).toContain("story=");
    await page.goBack();
    await expect.poll(() => page.url()).not.toContain("story=");
    await expect(firstReadingCard).toBeVisible();
  });

  test("5. activates production Service Worker and reopens app shell cleanly offline", async ({
    page,
    context,
  }) => {
    await page.goto("/");

    // Wait until /sw.js is registered and controlling the page
    await page.waitForFunction(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active);
    });

    // Visit /lessons once while online so its shell is warm, then go offline
    await page.goto("/lessons");
    await expect(page.getByRole("heading").first()).toBeVisible();

    await context.setOffline(true);

    // Reloading offline should still render the nook app shell (not browser offline error)
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("header, nav").first()).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/ERR_INTERNET_DISCONNECTED|No internet/i);

    await context.setOffline(false);
  });
});
