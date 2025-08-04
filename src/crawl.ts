import { JSDOM } from "jsdom";
import pLimit from "p-limit";

export function normalizeURL(url: string) {
  const urlObj = new URL(url);
  const simplifiedUrl = `${urlObj.host}${urlObj.pathname}`;
  if (simplifiedUrl.endsWith("/")) {
    return simplifiedUrl.slice(0, -1);
  }
  return simplifiedUrl;
}

function relativeToAbsolute(url: string, baseURL: string) {
  if (!url.startsWith("/")) {
    return url;
  }
  return `${baseURL}${url}`;
}

export function getURLsFromHTML(htmlBody: string, baseURL: string) {
  const dom = new JSDOM(htmlBody);
  const anchorElements = Array.from(dom.window.document.querySelectorAll("a"));

  const urls = anchorElements.map((ele) =>
    relativeToAbsolute(ele.href, baseURL)
  );

  return urls;
}

class ConcurrentCrawler {
  baseURL: string;
  pages: Record<string, number>;
  limit: (fn: () => any, ...args: any[]) => any;

  constructor(
    baseURL: string,
    pages: Record<string, number>,
    limit: (fn: () => any, ...args: any[]) => any
  ) {
    this.baseURL = baseURL;
    this.pages = pages;
    this.limit = limit;
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (normalizedURL in this.pages) {
      this.pages[normalizedURL]++;
      return false;
    }
    this.pages[normalizedURL] = 1;
    return true;
  }

  private async getHTML(currentURL: string): Promise<string> {
    return await this.limit(async () => {
      try {
        const response = await fetch(currentURL);
        if (response.status >= 400) {
          console.log(`Error: received error status code ${response.status}`);
          return;
        }
        if (!response.headers.get("content-type")?.includes("text/html")) {
          console.log("Error: content-type header is not text/html");
          return;
        }
        return await response.text();
      } catch {
        console.log("Error: URL processing resulted in error");
      }
    });
  }

  private async crawlPage(currentURL: string): Promise<void> {
    if (new URL(currentURL).hostname !== new URL(this.baseURL).hostname) return;

    const isNewPage = this.addPageVisit(normalizeURL(currentURL));
    if (!isNewPage) return;

    const currentHTML = await this.getHTML(currentURL);
    if (!currentHTML) return;
    console.log(`Retrieved HTML from ${currentURL}`);
    const urlsInCurrentHTML = getURLsFromHTML(currentHTML, this.baseURL);

    const crawlPromises = urlsInCurrentHTML.map((nextURL) =>
      this.crawlPage(nextURL)
    );

    await Promise.all(crawlPromises);
  }

  async crawl() {
    await this.crawlPage(this.baseURL);
    return this.pages;
  }
}

export async function crawlSiteAsync(url: string) {
  const crawler = new ConcurrentCrawler(url, {}, pLimit(5));
  return await crawler.crawl();
}
