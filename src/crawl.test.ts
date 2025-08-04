import { expect, test } from "vitest";
import { getURLsFromHTML, normalizeURL } from "./crawl";

test("normalizeURL removes protocol from url", () => {
  expect(normalizeURL("https://blog.boot.dev/path")).toBe("blog.boot.dev/path");
  expect(normalizeURL("http://blog.boot.dev/path")).toBe("blog.boot.dev/path");
});

test("normalizeURL removes leading slash", () => {
  expect(normalizeURL("http://blog.boot.dev/path/")).toBe("blog.boot.dev/path");
  expect(normalizeURL("https://blog.boot.dev/my/cool/site/")).toBe(
    "blog.boot.dev/my/cool/site"
  );
});

test("normalizeURL stress test", () => {
  expect(normalizeURL("http://blog.boot.dev/path/")).toBe("blog.boot.dev/path");
  expect(normalizeURL("https://blog.boot.dev/my/cool/site/")).toBe(
    "blog.boot.dev/my/cool/site"
  );
  expect(
    normalizeURL("https://a.b.c.d.e.my.subdomains.are.cool.boot.dev/path/")
  ).toBe("a.b.c.d.e.my.subdomains.are.cool.boot.dev/path");
  expect(normalizeURL("http://googledybunkers.com/")).toBe(
    "googledybunkers.com"
  );
  expect(
    normalizeURL("https://i.like.bd/its/really/cool/and/i/really/like/it/")
  ).toBe("i.like.bd/its/really/cool/and/i/really/like/it");
});

test("getURLsFromHTML finds all anchor elements", () => {
  expect(
    getURLsFromHTML(
      `
    <html>
        <head>
        </head>
        <body>
            <distraction><distraction></distraction></distraction>
            <a href="https://blog.boot.dev"><span>Hi</span></a>
            <distraction><distraction></distraction></distraction>
            <a href="/fernando"><span>Hi</span></a>
            <distraction><distraction></distraction></distraction>
            <a href="https://blog.boot.dev/debunker"><span>Hi</span></a>
            <distraction><distraction></distraction><a href="https://blog.boot.dev"><span>Hi</span></a></distraction>
            <distraction><distraction></distraction><a href="https://blog.boot.dev"><span>Hi</span></a></distraction>
            <a href="https://blog.boot.dev"><span>Hi</span></a>
            <a href="https://blog.boot.dev"><span>Hi</span></a>
            <nest>
            <nest>
            <nest>
            <nest>
            <a href="/imnested"><span>Hi</span></a>
            <a href="https://blog.boot.dev"><span>Hi</span></a>
            </nest>
            </nest>
            </nest>
            </nest>
        </body>
    </html>
    `,
      "https://blog.boot.dev"
    )
  ).toHaveLength(9);
});

test("getURLsFromHTML relative URLs to absolute URLs", () => {
  expect(
    getURLsFromHTML(
      `
    <html>
        <head>
        </head>
        <body>
            <distraction><distraction></distraction></distraction>
            <a href="/yougoogledybunker"><span>Hi</span></a>
            <distraction><distraction></distraction></distraction>
            <a href="http://googledybunkers.com/googledybunker"><span>Hi</span></a>
            <distraction><distraction></distraction></distraction>
            <a href="/yougoogledybunker/spunker/munker"><span>Hi</span></a>
            <distraction><distraction></distraction><a href="http://googledybunkers.com/imsotired/"><span>Hi</span></a></distraction>
            <distraction><distraction></distraction><a href="http://googledybunkers.com/tiredsoami"><span>Hi</span></a></distraction>
            <a href="http://googledybunkers.com/debunker"><span>Hi</span></a>
            <a href="/imlikerelativeorsomethingteehee/aaaaa"><span>Hi</span></a>
            <nest>
            <nest>
            <nest>
            <nest>
            <a href="/dawgimwaytoolazytocodethisngl/aijsdhajklsdhflkadshjf/"><span>Hi</span></a>
            <a href="http://googledybunkers.com/"><span>Hi</span></a>
            </nest>
            </nest>
            </nest>
            </nest>
        </body>
    </html>
    `,
      "http://googledybunkers.com"
    )
  ).toStrictEqual([
    "http://googledybunkers.com/yougoogledybunker",
    "http://googledybunkers.com/googledybunker",
    "http://googledybunkers.com/yougoogledybunker/spunker/munker",
    "http://googledybunkers.com/imsotired/",
    "http://googledybunkers.com/tiredsoami",
    "http://googledybunkers.com/debunker",
    "http://googledybunkers.com/imlikerelativeorsomethingteehee/aaaaa",
    "http://googledybunkers.com/dawgimwaytoolazytocodethisngl/aijsdhajklsdhflkadshjf/",
    "http://googledybunkers.com/",
  ]);
});
