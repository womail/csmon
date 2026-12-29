import assert from "node:assert/strict";
import { test } from "node:test";
import { articleImageUrls } from "../article-images";

test("article images keep og photo and skip trackers", () => {
  const html = `
    <html>
      <meta property="og:image" content="/hero.jpg" />
      <article>
        <img src="https://cdn.example/photo.png" width="640" height="360" />
        <img src="https://cdn.example/pixel.gif" width="1" height="1" />
        <img src="https://cdn.example/logo.svg" />
      </article>
    </html>
  `;
  const urls = articleImageUrls(html, "https://news.example/story");
  assert.deepEqual(urls, ["https://news.example/hero.jpg", "https://cdn.example/photo.png"]);
});

test("resized copies of the same photo collapse", () => {
  const html = `
    <html>
      <meta property="og:image" content="https://cdn.example/hero.jpg?width=1200" />
      <article>
        <img src="https://cdn.example/hero.jpg?width=445" />
        <img src="https://cdn.example/thumb.jpg?width=100" />
      </article>
    </html>
  `;
  const urls = articleImageUrls(html, "https://news.example/story");
  assert.deepEqual(urls, ["https://cdn.example/hero.jpg?width=1200"]);
});
