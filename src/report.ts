function sortPages(pages: Record<string, number>) {
  return Object.entries(pages).sort((a, b) => b[1] - a[1]);
}

export function printReport(baseURL: string, pages: Record<string, number>) {
  console.log("=".repeat(29));
  console.log(`REPORT for ${baseURL}`);
  console.log("=".repeat(29));

  const sortedPages = sortPages(pages);
  for (const [url, links] of sortedPages) {
    console.log(`Found ${links} internal links to ${url}`);
  }
}
